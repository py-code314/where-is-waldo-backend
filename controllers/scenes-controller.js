/* --------------------------- Express ----------------------------- */
import { matchedData } from 'express-validator'
/* --------------------------- Prisma ----------------------------- */
import { prisma } from '../lib/prisma.js'
/* --------------------------- Errors ----------------------------- */
import RecordNotFoundError from '../errors/resource-error.js'

/* Get all scenes along with data for scene previews on homepage */
async function getAllScenes(req, res, next) {
  try {
    const scenes = await prisma.scene.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        previewUrl: true,
        previewAlt: true,
        characters: {
          select: {
            character: {
              select: {
                id: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    })

    return res.json({
      success: true,
      scenes,
    })
  } catch (err) {
    console.error('Failed to fetch scenes', err)
    return next(err)
  }
}

/* Get a single scene data for the game play */
async function getScene(req, res, next) {
  try {
    const { sceneId } = matchedData(req)

    const scene = await prisma.scene.findUnique({
      where: {
        id: sceneId,
      },
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        imageUrl: true,
        imageAlt: true,
        characters: {
          select: {
            character: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    })

    if (!scene) {
      const invalidScene = new RecordNotFoundError(
        'The scene you are looking for can not be found.'
      )
      return next(invalidScene)
    }

    return res.json({
      success: true,
      scene,
    })
  } catch (err) {
    console.error('Failed to fetch scene', err)
    return next(err)
  }
}

/* Display top 10 sores in leaderboard table */
async function getLeaderboard(req, res, next) {
  try {
    const { sceneId } = matchedData(req)

    // Make sure scene exists
    const scene = await prisma.scene.findUnique({
      where: {
        id: sceneId,
      },
    })

    // Throw error if scene is not found
    if (!scene) {
      const invalidScene = new RecordNotFoundError(
        'This game can not be found any more.'
      )
      return next(invalidScene)
    }

    // Get only top 10 scores in ascending order
    const topScores = await prisma.score.findMany({
      where: {
        sceneId,
      },
      select: {
        id: true,
        duration: true,
        createdAt: true,
        player: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        duration: 'asc',
      },
      take: 10,
    })

    // Add ranks to scores
    const rankedTopScores = topScores.map((score, i) => ({
      ...score,
      rank: i + 1,
    }))

    return res.json({
      success: true,
      message: 'Scores successfully retrieved',
      rankedTopScores,
    })
  } catch (err) {
    console.error('Failed to fetch scores', err)
    return next(err)
  }
}

export { getAllScenes, getScene, getLeaderboard }
