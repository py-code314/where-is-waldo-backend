/* -------------------- Express -------------------- */
import { param, body, validationResult } from 'express-validator'

/* Error messages */
const emptyErr = 'is required.'
const intErr = 'must be a positive integer.'

/* Validate and sanitize click data */
const validateSubmitData = [
  param('sessionId')
    .notEmpty()
    .withMessage(`Session ID ${emptyErr}`)
    .bail()
    .isInt({ gt: 0 })
    .withMessage(`Each session ID ${intErr}`)
    .toInt(),
  body('name').trim().notEmpty().withMessage(`Name ${emptyErr}`),

  async (req, res, next) => {
    // Validate request
    const errors = validationResult(req)
    // console.log('🚀 ~ errors:', errors)

    // Show errors if validation fails
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      })
    }

    next()
  },
]

export { validateSubmitData }
