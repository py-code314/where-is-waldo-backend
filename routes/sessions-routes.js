import { Router } from 'express'
// Middleware to validate request data
import {
  validateCreateSession,
  validateCharacterClick,
  validateSubmitData
} from '../middleware/index.js'
import * as controllers from '../controllers/index-controller.js'

const sessionsRouter = Router()

// Create a game session on game page load
sessionsRouter.post('/', validateCreateSession, controllers.createGameSession)

// Verify character click coordinates on each round
sessionsRouter.post('/verify', validateCharacterClick, controllers.verifyCoordinates)

// Save score for each game session if player submits it
sessionsRouter.post(
  '/:sessionId/score',
  validateSubmitData,
  controllers.createScore
)

export default sessionsRouter
