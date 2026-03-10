// Request scope manager — creates and disposes a DI scope per HTTP request
// Ensures scoped services (e.g. DbContext) get a fresh instance per request and are cleaned up after
// TODO: implement RequestScope class wrapping DIContainer.createScope() / disposeScope()
