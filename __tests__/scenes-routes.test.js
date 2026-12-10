import * as routes from '../routes/index-routes.js'

import request from 'supertest'
import express from 'express'
const app = express()

// app.use(express.urlencoded({ extended: false }))
app.use('/api/v1/scenes', routes.scenesRouter)


