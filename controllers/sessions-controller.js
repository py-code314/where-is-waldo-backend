/* -------------------- Express -------------------- */
import { matchedData } from 'express-validator'
/* -------------------- Prisma -------------------- */
import { prisma } from '../lib/prisma.js'
/* -------------------- Errors -------------------- */
import RecordNotFoundError from '../errors/resource-error.js'
import DuplicateError from '../errors/duplicate-error.js'
import BadRequestError from '../errors/request-error.js'

// TODO: Change session status if player refreshes the page
/* Create a game session */
async function createGameSession(req, res, next) {
  try {
    const { sceneId } = matchedData(req)
    // console.log('🚀 ~ sceneId:', sceneId)

    const scene = await prisma.scene.findUnique({
      where: {
        id: sceneId,
      },
    })
    // console.log('🚀 ~ createGameSession ~ scene:', scene)

    // Throw error if scene is not found
    if (!scene) {
      const invalidScene = new RecordNotFoundError(
        'The scene you are looking for can not be found.'
      )
      return next(invalidScene)
    }

    // Change already existing sessions status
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
    // console.log('🚀 ~ createGameSession ~ session:', session)

    return res.status(201).json({
      success: true,
      sessionData: session,
    })
  } catch (err) {
    console.error(err)

    return next(err)
  }
}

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
    // console.log('🚀 ~ verifyCoordinates ~ result:', result)
    // const error =  new Error(
    //   'Requested game does not exist. Please choose a different game.'
    // )
    // error.errorCode = 'NETWORK_TIMEOUT'
    // throw error

    /* Throw error (don't return) if the combo doesn't exist
    so that 'catch' block catches the error and changes game 
    session status to 'ABANDONED' */
    if (!result) {
      const invalidCombo = new RecordNotFoundError(
        'The specified character was not found in this scene.'
      )
      // return next(invalidCombo)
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

    // Save character id in session table
    /* Gonna loop through 'foundCharacters' array show a check mark
    next to the matched characters on frontend */
    let matchedCharacters = null
    let isGameOver = false
    let duration = 0

    if (isMatch) {
      // If it's a match update foundCharacters array and return it in a single query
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

      // Update 'isGameOver' on backend for security
      const sceneCharactersLength = matchedCharacters.scene.characters.length
      const updatedCharactersLength = matchedCharacters.foundCharacters.length
      isGameOver = updatedCharactersLength >= sceneCharactersLength

      if (isGameOver) {
        /* Calculating duration before saving finishTime is faster than saving and getting it back from db */
        const startTime = new Date(matchedCharacters.startTime)
        const finishTime = new Date()
        duration = finishTime - startTime
        // console.log("🚀 ~ verifyCoordinates ~ duration:", duration)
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
    } else {
      // Just get the array if it's not a match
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

async function createScore(req, res, next) {
  try {
    const { sessionId, name } = matchedData(req)
    // console.log("🚀 ~ createScore ~ name:", name)
    // console.log("🚀 ~ createScore ~ sessionId:", sessionId)

    // Use transaction
    const result = await prisma.$transaction(async (tx) => {
      // Get session data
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
      // console.log('🚀 ~ createScore ~ session:', session)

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
      // console.log('🚀 ~ createScore ~ player:', player)

      const score = await tx.score.create({
        data: {
          duration: session.duration,
          playerId: player.id,
          sceneId: session.sceneId,
          sessionId,
        },
        // select: {
        //   player: {
        //     select: {
        //       name: true,
        //     },
        //   },
        //   duration: true,
        //   createdAt: true,
        // },
      })
      console.log('🚀 ~ createScore ~ score:', score)

      
      const allScores = await tx.score.findMany({
        where: {
          sceneId: session.sceneId,
        },
        orderBy: {
          duration: 'asc',
        },
        select: {
          id: true,
          sessionId: true
        }
      })
      console.log("🚀 ~ createScore ~ allScores:", allScores)

      const rankedScores = allScores.map((score, i) => ({
        ...score,
        rank: i + 1,
      }))
      console.log("🚀 ~ createScore ~ rankedScores:", rankedScores)

      const currentScore = rankedScores.find(score => score.sessionId === sessionId)
      console.log("🚀 ~ createScore ~ currentScore:", currentScore)

      const currentRank = currentScore.rank
      console.log("🚀 ~ createScore ~ currentRank:", currentRank)

      // return {score, currentRank}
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
