# CliffJS

**A Bun-native web framework built by [Clifftech Solutions](https://github.com/clifftech) — Accra, Ghana.**

> This project is actively under development. Nothing is published to npm yet. We are building in the open. Watch the repo to follow progress.

---

## What Is CliffJS?

CliffJS is a TypeScript-first web framework that runs exclusively on [Bun](https://bun.sh). It is designed to grow with your project — start with three lines of code for a simple API, and scale up to a fully structured application with controllers, dependency injection, validation, and auto-generated documentation, all without switching frameworks or rewriting anything.

The goal is to fill a gap in the Bun ecosystem: fast frameworks already exist (Elysia, Hono), but none of them give you the structure and tooling that teams need when a project grows past a handful of routes. CliffJS borrows the best ideas from ASP.NET Core (DI container, guards, controller conventions, CLI scaffolding) and combines them with the simplicity of Express, built entirely on Bun's native APIs.

---

## Current Status

**We are in active development. The framework does not work yet.**

Here is where things stand right now:

| Area | Status |
|---|---|
| Monorepo structure | Done |
| Package scaffolding (`core`, `cli`, plugins) | Done |
| Router (radix trie) | In progress |
| Context object | In progress |
| Middleware pipeline | Not started |
| DI container | Not started |
| Validation (TypeBox) | Not started |
| Guards | Not started |
| OpenAPI generator | Not started |
| CLI tool | Not started |
| Plugins (jwt, rate-limit, static, ws) | Not started |
| npm publish | Blocked until core is stable |

If you want to follow along, star the repo and check the [roadmap](#roadmap) below.

---

## What We Are Building

### The core idea

Most Bun frameworks make you choose between fast-and-minimal or structured-and-slow. CliffJS refuses that trade-off.

You can write this:

```typescript
import { cliff } from '@cliffjs/core';

const app = cliff();
app.get('/', () => 'Hello World');
app.listen(3000);
```

And when your project grows, you can write this — in the same framework, with the same patterns:

```typescript
// Drop this file in src/controllers/ — it is auto-discovered on startup
import { Controller, Get, Post, Body, UseGuard } from '@cliffjs/core';
import { t } from '@cliffjs/core/validation';
import { AuthGuard } from '../guards/auth';
import { UserService } from '../services/UserService';

const CreateUserSchema = t.Object({
  name:  t.String({ minLength: 1 }),
  email: t.String({ format: 'email' }),
});

@Controller('/api/users')
export class UserController {
  constructor(private users: UserService) {}

  @Get('/')
  async list(ctx: Context) {
    return ctx.json(await this.users.findAll());
  }

  @Post('/')
  @Body(CreateUserSchema)        // invalid body → automatic 422 response
  @UseGuard(AuthGuard)           // unauthenticated → automatic 401 response
  async create(ctx: Context) {
    const user = await this.users.create(await ctx.body());
    return ctx.json(user, 201);
  }
}
```

No manual route registration. No wiring. Drop the file, run the server, it works — and Swagger docs appear at `/docs` automatically.

### What makes this different from Elysia or Hono?

| | Elysia | Hono | **CliffJS** |
|---|---|---|---|
| Project structure conventions | None | None | Built-in |
| CLI scaffolding | None | Minimal | Full (`generate controller`, `generate service`, etc.) |
| Dependency injection | None | None | Built-in, 3 lifetimes |
| Controller pattern | Not native | Not native | First-class with auto-discovery |
| Guards / auth decorators | Plugin | Middleware only | Native `@UseGuard()` |
| OpenAPI docs | Plugin | Plugin | Auto-generated from code, zero config |
| Bun built-ins used | Partial | Minimal | Maximum — ~43 npm packages replaced |

### Bun-native by design

CliffJS does not wrap Node.js APIs or add compatibility layers. It uses Bun's built-in APIs directly for everything:

| Instead of installing... | CliffJS uses |
|---|---|
| `express`, `fastify`, `koa` | `Bun.serve()` |
| `pg`, `mysql2`, `sequelize` | `Bun.sql` |
| `ioredis`, `redis` | `Bun.redis` |
| `@aws-sdk/client-s3`, `multer` | `Bun.s3` |
| `bcrypt`, `argon2` | `Bun.password` |
| `ws`, `socket.io` | Bun WebSocket (via `Bun.serve()`) |
| `jest`, `vitest` | `bun:test` |
| `glob`, `fast-glob` | `Bun.Glob` |

The framework's job is to give structure to those APIs — not to abstract them away.

---

## Planned API Preview

> These examples show how CliffJS will work once built. None of this is functional yet.

### Dependency injection

```typescript
// Register services at startup
app.register('UserService', UserService, 'scoped');    // new instance per request
app.register('DbPool',      DbPool,       'singleton'); // one instance for the whole app
app.register('Mailer',      MailerService,'transient'); // new instance every time

// Inside a controller — injection is automatic via the constructor
@Controller('/users')
class UserController {
  constructor(private users: UserService, private mail: MailerService) {}
}
```

### Guards

```typescript
import { createGuard } from '@cliffjs/core';

// A guard returns true (allow) or false (reject with 401/403)
const AuthGuard = createGuard(async (ctx) => {
  const token = ctx.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return false;
  ctx.user = await verifyJwt(token);
  return !!ctx.user;
});

// Apply to an entire controller or a single method
@Controller('/admin')
@UseGuard(AuthGuard)
class AdminController { ... }
```

### Validation

```typescript
// Invalid request body → automatic 422 with field-level error messages
app.post('/users', { body: CreateUserSchema }, async (ctx) => {
  const body = await ctx.body(); // already validated, fully typed
  return ctx.json(await createUser(body), 201);
});
```

### CLI (coming in Phase 6)

```bash
# Scaffold a new project
bunx cliffjs new my-api
bunx cliffjs new my-api --template minimal

# Generate individual files
bunx cliffjs generate controller User
bunx cliffjs generate service Auth
bunx cliffjs generate guard ApiKey
bunx cliffjs generate model Product

# Start dev server with hot reload
bunx cliffjs dev
```

---

## Repo Structure

```
cliffjs/
├── packages/
│   ├── core/          ← @cliffjs/core — router, DI, middleware, guards, validation, OpenAPI
│   ├── cli/           ← @cliffjs/cli  — project scaffolding and code generation
│   ├── jwt/           ← @cliffjs/jwt  — JWT sign/verify + AuthGuard
│   ├── rate-limit/    ← @cliffjs/rate-limit — per-IP rate limiting
│   ├── static/        ← @cliffjs/static — static file serving via Bun.file()
│   └── ws/            ← @cliffjs/ws   — WebSocket rooms and typed messages
├── examples/
│   ├── hello-world/        ← minimal 3-route server
│   ├── rest-api/           ← full CRUD with DI and validation
│   ├── auth-example/       ← JWT login + protected routes
│   └── websocket-chat/     ← real-time chat with @cliffjs/ws
├── docs/
├── benchmarks/
├── package.json       ← Bun workspace root
└── tsconfig.json
```

---

## Roadmap

### Phase 1 — Core engine
- [ ] Radix trie router with `:params` and `*` wildcard
- [ ] `Context` object (request parsing, response helpers)
- [ ] Middleware pipeline with `next()` pattern
- [ ] Built-in middleware: logger, CORS, body parser
- [ ] Global error handler with typed `CliffError` classes
- [ ] `app.test()` for zero-setup unit testing

### Phase 2 — Validation + guards
- [ ] TypeBox schema validation on routes (body, query, params)
- [ ] Automatic 422 responses with field-level error messages
- [ ] `createGuard()` factory
- [ ] `@UseGuard()` decorator (class and method level)

### Phase 3 — Dependency injection
- [ ] DI container with singleton, transient, and scoped lifetimes
- [ ] Constructor injection via TypeScript metadata
- [ ] Circular dependency detection at startup
- [ ] Per-request scope with automatic cleanup

### Phase 4 — Controllers + auto-discovery
- [ ] `@Controller`, `@Get`, `@Post`, `@Put`, `@Delete`, `@Patch` decorators
- [ ] `Bun.Glob` scanner — auto-registers any `*Controller.ts` file at startup
- [ ] `@Body`, `@Query`, `@Params` decorators on handler methods

### Phase 5 — OpenAPI
- [ ] Auto-generate OpenAPI 3.1 spec from all registered routes
- [ ] Swagger UI served at `/docs`, raw JSON at `/docs/json`
- [ ] `@Description`, `@Tags`, `@Returns` decorators for richer docs

### Phase 6 — CLI
- [ ] `cliffjs new <name>` with `minimal` and `full` templates
- [ ] `cliffjs generate <type> <name>` for controllers, services, guards, middleware, models
- [ ] `cliffjs dev` — hot reload dev server
- [ ] Publish `@cliffjs/cli` to npm

### Phase 7 — Plugins + release
- [ ] `@cliffjs/jwt` — JWT auth with Bun Web Crypto
- [ ] `@cliffjs/rate-limit` — in-memory + Redis rate limiting
- [ ] `@cliffjs/static` — static file serving
- [ ] `@cliffjs/ws` — WebSocket with rooms and pub/sub
- [ ] Performance benchmarks vs Elysia, Hono, Express
- [ ] Publish all packages to npm

---

## Contributing

The project is in early development. The best way to contribute right now is to:

1. Pick a module from Phase 1 and implement it
2. Write tests in `packages/core/test/` using `bun:test`
3. Open a pull request with a clear description of what you built

Every source file already has a comment explaining exactly what it should do and what to implement. Start there.

**Requirements:** Bun 1.3+, TypeScript 5.4+

```bash
git clone https://github.com/clifftech/cliffjs
cd cliffjs
bun install
bun test
```

---

## License

MIT — Built by Clifftech Solutions, Accra, Ghana, 2026.

> *"Build frameworks, not just apps. That's how you become a better developer."*
