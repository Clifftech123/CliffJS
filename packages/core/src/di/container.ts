// DI container — manages service registration, resolution, and lifetimes
// Lifetimes: singleton (one instance app-wide), transient (new every resolve), scoped (new per request)
// TODO: implement DIContainer with register(), resolve(), resolveClass(), createScope(), disposeScope()
// TODO: detect circular dependencies at startup and throw a clear error
