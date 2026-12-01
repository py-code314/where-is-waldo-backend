/* Throw custom error if a duplicate is found */
class DuplicateError extends Error {
  constructor(message) {
    super(message)
    this.statusCode = 400
    this.title = 'Bad Request'
    this.errorCode = 'DUPLICATE_ENTRY'
  }
}

export default DuplicateError
