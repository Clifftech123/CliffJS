// Global error handler — catches all thrown errors and returns consistent JSON responses
// In development: includes stack trace. In production: hides internals.
// Handles CliffError subclasses, ValidationError, and unknown errors
// TODO: implement defaultErrorHandler(error, ctx): Response
