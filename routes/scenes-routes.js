import { Router } from 'express'
import { validateScene } from '../middleware/index.js'
import * as controllers from '../controllers/index-controller.js'

const scenesRouter = Router()

// Get all scenes
scenesRouter.get('/', controllers.getAllScenes)

// Get a single scene based on id
scenesRouter.get('/:sceneId', validateScene, controllers.getScene)

// Get top scores for a scene
scenesRouter.get('/:sceneId/leaderboard', validateScene, controllers.getLeaderboard)

export default scenesRouter
