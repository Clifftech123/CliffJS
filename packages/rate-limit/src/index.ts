// @cliffjs/rate-limit — rate limiting plugin for CliffJS
// Per-IP (or custom key) request counting with configurable window and max
// Adds X-RateLimit-* headers to responses; returns 429 when limit exceeded
// TODO: implement rateLimit({ max, window, keyFn?, message? }) using in-memory Map
// TODO: optional Redis backend via Bun.redis for multi-instance support
