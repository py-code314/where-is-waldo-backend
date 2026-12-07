/* -------------------- Prisma -------------------- */
import { prisma } from '../lib/prisma.js'
/* -------------------- Errors -------------------- */
import BadRequestError from '../errors/request-error.js'
import RecordNotFoundError from '../errors/resource-error.js'
import { matchedData } from 'express-validator'

/* Get all scenes */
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
    // console.log('🚀 ~ getAllScenes ~ scenes:', scenes)

    return res.json({
      success: true,
      scenes,
    })
  } catch (err) {
    console.error('Failed to fetch scenes', err)
    return next(err)
  }
}

// Get a single scene data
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
    // console.log('🚀 ~ getScene ~ scene:', scene)

    // Throw error if scene is not found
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

async function getLeaderboard(req, res, next) {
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
        'This game can not be found any more.'
      )
      return next(invalidScene)
    }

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
    // console.log("🚀 ~ getLeaderboard ~ topScores:", topScores)

    const rankedTopScores = topScores.map((score, i) => ({
      ...score,
      rank: i + 1
    }))
    // console.log("🚀 ~ getLeaderboard ~ rankedTopScores:", rankedTopScores)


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
