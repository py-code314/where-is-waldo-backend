/* -------------------- Import packages --------------------------- */
import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import * as routes from './routes/index-routes.js'
import {errorHandler} from './middleware/index.js'


/**
 * ------------------------ GENERAL SETUP ----------------------------
 */

const app = express()
// TODO: Change this later to use corsOptions
app.use(cors()); 

// Express middleware
app.use(express.json()) // To read JSON data from client
app.use(express.urlencoded({ extended: true })) // To parse URL encoded form data


/**
 * ---------------------------- ROUTES -------------------------------
 */
app.use('/api/v1/scenes', routes.scenesRouter)
app.use('/api/v1/sessions', routes.sessionsRouter)

/**
 * -------------------- ERROR HANDLER MIDDLEWARE ---------------------
 */

app.use(errorHandler)

/**
 * ----------------------------- SERVER ------------------------------
 */

// Port to listen on
const PORT = process.env.PORT || 3000
app.listen(PORT, (error) => {
  if (error) {
    throw error
  }
  console.log(`Where's Waldo app - listening on port ${PORT}!`)
})
