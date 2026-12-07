import { Router } from 'express'
import { validateScene } from '../middleware/index.js'
import * as controllers from '../controllers/index-controller.js'

const scenesRouter = Router()

// Get all scenes for scene previews
scenesRouter.get('/', controllers.getAllScenes)

// Get a single scene data based on id for game page
scenesRouter.get('/:sceneId', validateScene, controllers.getScene)

// Get top scores for a scene to display on game page
scenesRouter.get('/:sceneId/leaderboard', validateScene, controllers.getLeaderboard)

export default scenesRouter
