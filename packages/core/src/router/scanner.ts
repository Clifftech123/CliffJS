// Controller scanner — auto-discovers and registers controllers at startup
// Uses Bun.Glob to find **/*Controller.ts files, reads @Controller/@Get decorators via Reflect.metadata
// TODO: implement ControllerScanner.scan(dir) — imports files, reads metadata, registers routes
