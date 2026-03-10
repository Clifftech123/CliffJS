// Typed HTTP error classes — throw these anywhere in your app for consistent error responses
// Hierarchy: CliffError → HttpError → NotFoundError (404), UnauthorizedError (401),
//   ForbiddenError (403), BadRequestError (400), ConflictError (409), InternalError (500)
// Also: ValidationError (422) with a details[] array of field errors
// TODO: implement all error classes extending CliffError with correct status codes
