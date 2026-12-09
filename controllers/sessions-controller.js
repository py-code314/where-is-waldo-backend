/* ------------------------- Express ------------------------------ */
import { matchedData } from 'express-validator'
/* ------------------------- Prisma ------------------------------- */
import { prisma } from '../lib/prisma.js'
/* ------------------------- Errors ------------------------------- */
import RecordNotFoundError from '../errors/resource-error.js'
import DuplicateError from '../errors/duplicate-error.js'
import BadRequestError from '../errors/request-error.js'

/* Create a game session on every game page load for tracking game steps */
async function createGameSession(req, res, next) {
  try {
    const { sceneId } = matchedData(req)

    const scene = await prisma.scene.findUnique({
      where: {
        id: sceneId,
      },
    })

    // Throw error if scene is not found
    if (!scene) {
      const invalidScene = new RecordNotFoundError(
        'The scene you are looking for can not be found.'
      )
      return next(invalidScene)
    }

    /* Change existing sessions status to ABANDONED if player reloads
     the game page */
    await prisma.gameSession.updateMany({
      where: {
        sceneId,
        status: 'ACTIVE',
      },
      data: {
        status: 'ABANDONED',
      },
    })

    const session = await prisma.gameSession.create({
      data: {
        sceneId,
      },
      select: {
        id: true,
        status: true,
      },
    })

    return res.status(201).json({
      success: true,
      sessionData: session,
    })
  } catch (err) {
    console.error(err)

    return next(err)
  }
}

/* Validate character coordinates on backend to prevent cheating */
async function verifyCoordinates(req, res, next) {
  const { sceneId, characterId, clickX, clickY, sessionId } = matchedData(req)
  try {
    const result = await prisma.sceneCharacter.findUnique({
      where: {
        sceneId_characterId: {
          sceneId,
          characterId,
        },
      },
      select: {
        minX: true,
        maxX: true,
        minY: true,
        maxY: true,
        character: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    /* Throw error (don't return) if the combo doesn't exist
    so that 'catch' block catches the error and changes game 
    session status to 'ABANDONED' */
    if (!result) {
      const invalidCombo = new RecordNotFoundError(
        'The specified character was not found in this scene.'
      )
      throw invalidCombo
    }

    const { character } = result

    // Validate click coordinates
    let isMatch = false
    if (
      clickX >= result.minX &&
      clickX <= result.maxX &&
      clickY >= result.minY &&
      clickY <= result.maxY
    ) {
      isMatch = true
    }

    /* Save character id in session table so that on frontend by
    looping through 'foundCharacters' array a check mark can be shown
    next to the matched character */
    let matchedCharacters = null
    let isGameOver = false
    let duration = 0

    if (isMatch) {
      // Get already found characters in the session
      const session = await prisma.gameSession.findUnique({
        where: {
          id: sessionId,
        },
        select: {
          foundCharacters: true,
        },
      })

      if (!session) {
        const invalidSession = new RecordNotFoundError('Game session not found')
        throw invalidSession
      }

      // Add character id only if it's not already in the array
      if (!session.foundCharacters.includes(character.id)) {
        // Update 'foundCharacters' array and return it
        matchedCharacters = await prisma.gameSession.update({
          where: {
            id: sessionId,
          },
          data: {
            foundCharacters: {
              push: character.id,
            },
          },
          select: {
            startTime: true,
            foundCharacters: true,
            scene: {
              include: {
                characters: true,
              },
            },
          },
        })

        // Update 'isGameOver' on backend for accuracy
        const sceneCharactersLength = matchedCharacters.scene.characters.length
        const foundCharactersLength = matchedCharacters.foundCharacters.length
        isGameOver = foundCharactersLength >= sceneCharactersLength

        if (isGameOver) {
          /* Calculating duration before saving finishTime is faster than
         saving and getting it back from db. The result will be the 
         same either way */
          const startTime = new Date(matchedCharacters.startTime)
          const finishTime = new Date()
          duration = finishTime - startTime

          // Update game status to COMPLETED when the game is over
          await prisma.gameSession.update({
            where: {
              id: sessionId,
            },
            data: {
              finishTime,
              status: 'COMPLETED',
              duration,
            },
          })
        }
      }
    } else {
      /* Get the array even if it's not a match for looping through
      and show check marks for already matched characters on frontend */
      matchedCharacters = await prisma.gameSession.findUnique({
        where: {
          id: sessionId,
        },
        select: {
          foundCharacters: true,
        },
      })
    }

    return res.json({
      success: true,
      isMatch,
      characterData: character,
      foundCharacters: matchedCharacters.foundCharacters,
      isGameOver,
      duration,
    })
  } catch (err) {
    console.error('Verify Error:', err)

    /* Change game session status to 'ABANDONED' if there is
    any critical backend error during the play */
    try {
      await prisma.gameSession.update({
        where: {
          id: sessionId,
        },
        data: {
          status: 'ABANDONED',
        },
      })
    } catch (error) {
      console.error('Update Error:', error)

      return next(error)
    }

    return next(err)
  }
}

/* Add score to the table if player chooses to save it */
async function createScore(req, res, next) {
  try {
    const { sessionId, name } = matchedData(req)

    /* Use transaction in case of one query failure everything will 
    be reversed */
    const result = await prisma.$transaction(async (tx) => {
      const session = await tx.gameSession.findUnique({
        where: {
          id: sessionId,
        },
        select: {
          sceneId: true,
          duration: true,
          status: true,
        },
      })

      if (!session) {
        const invalidSession = new RecordNotFoundError('Game session not found')
        throw invalidSession
      }

      // Make sure all characters are found
      if (session.status !== 'COMPLETED') {
        const badRequest = new BadRequestError(
          'Please find all characters before submitting your score.'
        )
        throw badRequest
      }

      // Prevent resubmission of score for the same game session
      const existingScore = await tx.score.findUnique({
        where: {
          sessionId,
        },
      })

      if (existingScore) {
        const duplicateSession = new DuplicateError(
          'Score has been already submitted for this session.'
        )
        throw duplicateSession
      }

      // Create player row
      const player = await tx.player.create({
        data: {
          name,
        },
        select: {
          id: true,
        },
      })

      const score = await tx.score.create({
        data: {
          duration: session.duration,
          playerId: player.id,
          sceneId: session.sceneId,
          sessionId,
        },
      })

      /* Get all scores in the table to find current session's score
      rank value */
      const allScores = await tx.score.findMany({
        where: {
          sceneId: session.sceneId,
        },
        orderBy: {
          duration: 'asc',
        },
        select: {
          id: true,
          sessionId: true,
        },
      })

      const rankedScores = allScores.map((score, i) => ({
        ...score,
        rank: i + 1,
      }))

      const currentScore = rankedScores.find(
        (score) => score.sessionId === sessionId
      )
      const currentRank = currentScore.rank

      return currentRank
    })

    return res.status(201).json({
      success: true,
      message: 'Score saved successfully',
      currentRank: result,
    })
  } catch (err) {
    console.error(err)

    return next(err)
  }
}

export { createGameSession, verifyCoordinates, createScore }
