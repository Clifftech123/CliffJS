// @cliffjs/jwt — JWT plugin for CliffJS
// Provides: jwt plugin (registers JwtService in DI), AuthGuard, signJwt(), verifyJwt()
// Uses Bun's built-in Web Crypto API (no jsonwebtoken package needed)
// TODO: implement HMAC-SHA256 sign/verify, AuthGuard that sets ctx.user, createPlugin wrapper
