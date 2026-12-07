/* -------------------------- Express ----------------------------- */
import { body, validationResult } from 'express-validator'

/* -------------------------------------------

NOTE TO SELF:
This function is similar to 'validateScene' except I am using 'param' 
to get 'sceneId' here. If I want to use 'param' and delete this 
function, I suppose I can nest session route inside scene route.
That's something to consider for later if needed.

-------------------------------------------- */

/* Error messages */
const emptyErr = 'is required.'
const intErr = 'must be a positive integer.'

/* Validate and sanitize scene id */
const validateCreateSession = [
  body('sceneId')
    .notEmpty()
    .withMessage(`Scene ID ${emptyErr}`)
    .bail()
    .isInt({ gt: 0 })
    .withMessage(`Each scene ID ${intErr}`)
    .toInt(),

  async (req, res, next) => {
    const errors = validationResult(req)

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

export { validateCreateSession }
