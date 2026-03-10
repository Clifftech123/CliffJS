<div align="center">

# CliffJS

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/runtime-Bun-f9f1e1?logo=bun)](https://bun.sh)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4+-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Status](https://img.shields.io/badge/status-in%20development-orange)]()

**A TypeScript-first web framework for Bun.**

Express simplicity. ASP.NET Core structure. Bun speed.

</div>

---

> **Note:** CliffJS is under active development and not yet published to npm. The API shown below reflects the planned design. Follow the [roadmap](#roadmap) for progress updates.

---

## Overview

CliffJS is a Bun-native web framework that scales with your project. Write a three-line server for a quick prototype, or a fully structured application with controllers, dependency injection, validation, and auto-generated API docs — all in the same framework, with the same patterns.

It is built entirely on Bun's built-in APIs (`Bun.serve`, `Bun.sql`, `Bun.redis`, `Bun.password`, etc.), which means it has no runtime dependencies beyond a single schema validation library.

---

## Features

- **Progressive** — start minimal, add structure only when you need it
- **Controller-based routing** — drop a `*Controller.ts` file in `src/controllers/` and it is auto-discovered
- **Built-in DI container** — singleton, transient, and scoped service lifetimes
- **Schema validation** — TypeBox schemas on routes, automatic `422` on invalid input
- **Guards** — declarative access control with `@UseGuard()`, works like `[Authorize]` in ASP.NET
- **Auto-generated docs** — Swagger UI at `/docs`, zero configuration required
- **CLI** — scaffold projects and generate files with `cliffjs new` and `cliffjs generate`
- **Bun-native** — uses `Bun.serve`, `Bun.sql`, `Bun.redis`, `Bun.s3`, `Bun.password` directly

---

## Usage

### Minimal

```typescript
import { cliff } from '@cliffjs/core';

const app = cliff();

app.get('/', () => 'Hello World');
app.get('/health', (ctx) => ctx.json({ status: 'ok' }));

app.listen(3000);
```

### Structured

```typescript
// src/controllers/UserController.ts
// Auto-discovered on startup — no manual registration needed

import { Controller, Get, Post, Body, UseGuard } from '@cliffjs/core';
import { t } from '@cliffjs/core/validation';
import type { Context } from '@cliffjs/core';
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
  @Body(CreateUserSchema)
  @UseGuard(AuthGuard)
  async create(ctx: Context) {
    const user = await this.users.create(await ctx.body());
    return ctx.json(user, 201);
  }
}
```

```typescript
// src/app.ts
import { cliff } from '@cliffjs/core';
import { logger, cors } from '@cliffjs/core/middleware';

const app = cliff({
  controllers: './src/controllers',  // auto-scan
  docs: true,                        // Swagger UI at /docs
});

app.use(logger());
app.use(cors());

app.register('UserService', UserService, 'scoped');

app.listen(3000);
```

---

## CLI

```bash
# Create a new project
bunx cliffjs new my-api
bunx cliffjs new my-api --template minimal

# Generate files
bunx cliffjs generate controller User
bunx cliffjs generate service Auth
bunx cliffjs generate guard ApiKey
bunx cliffjs generate middleware RateLimit
bunx cliffjs generate model Product

# Aliases
bunx cliffjs g c User
bunx cliffjs g s Auth

# Development
bunx cliffjs dev
```

---

## Dependency Injection

```typescript
// Three service lifetimes
app.register('UserService', UserService, 'scoped');     // new instance per request
app.register('Config',      AppConfig,   'singleton');  // one instance, app-wide
app.register('Mailer',      MailService, 'transient');  // new instance on every resolve

// Resolved automatically via constructor injection
@Controller('/users')
class UserController {
  constructor(
    private users: UserService,
    private mail: MailService,
  ) {}
}
```

---

## Guards

```typescript
import { createGuard } from '@cliffjs/core';

const AuthGuard = createGuard(async (ctx) => {
  const token = ctx.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) return false;
  ctx.user = await verifyJwt(token);
  return !!ctx.user;
});

const RoleGuard = (role: string) => createGuard(async (ctx) => {
  return ctx.user?.role === role;
});

// Class-level guard — applies to all methods
@Controller('/admin')
@UseGuard(AuthGuard)
class AdminController {

  // Method-level guard — stacked on top of class guard
  @Get('/stats')
  @UseGuard(RoleGuard('admin'))
  getStats(ctx: Context) { ... }
}
```

---

## Validation

```typescript
import { t } from '@cliffjs/core/validation';

const CreatePostSchema = t.Object({
  title:   t.String({ minLength: 3, maxLength: 120 }),
  body:    t.String({ minLength: 1 }),
  tags:    t.Optional(t.Array(t.String())),
});

// Invalid request → automatic 422 with field-level error messages
// Valid request   → ctx.body() is typed and guaranteed correct
app.post('/posts', { body: CreatePostSchema }, async (ctx) => {
  const post = await createPost(await ctx.body());
  return ctx.json(post, 201);
});
```

---

## Packages

| Package | Description |
|---|---|
| `@cliffjs/core` | Framework core — router, context, middleware, DI, validation, guards, OpenAPI |
| `@cliffjs/cli` | CLI — project scaffolding and file generation |
| `@cliffjs/jwt` | JWT plugin — sign/verify via Web Crypto API, `AuthGuard` included |
| `@cliffjs/rate-limit` | Rate limiting middleware — per-IP with configurable window and max |
| `@cliffjs/static` | Static file serving using `Bun.file()` |
| `@cliffjs/ws` | WebSocket support — rooms, pub/sub, typed messages |

---

## Bun Built-in API Usage

CliffJS uses Bun's native APIs directly rather than third-party npm packages.

| Bun API | Used for |
|---|---|
| `Bun.serve()` | HTTP server and WebSocket |
| `Bun.sql` | PostgreSQL, MySQL, SQLite |
| `Bun.redis` | Caching, sessions, rate limiting |
| `Bun.s3` | File uploads and object storage |
| `Bun.password` | Argon2id hashing |
| `Bun.file()` / `Bun.write()` | File serving and uploads |
| `Bun.Glob` | Controller auto-discovery |
| `Bun.$` | CLI shell commands |
| `bun:test` | Test runner |
| `bun:sqlite` | In-memory database for tests |

---

## Repository Structure

```
cliffjs/
├── packages/
│   ├── core/          @cliffjs/core
│   ├── cli/           @cliffjs/cli
│   ├── jwt/           @cliffjs/jwt
│   ├── rate-limit/    @cliffjs/rate-limit
│   ├── static/        @cliffjs/static
│   └── ws/            @cliffjs/ws
├── examples/
│   ├── hello-world/
│   ├── rest-api/
│   ├── auth-example/
│   └── websocket-chat/
├── docs/
├── benchmarks/
├── package.json
└── tsconfig.json
```

---

## Roadmap

#### Phase 1 — Core engine
- [ ] Radix trie router with `:param` and `*` wildcard support
- [ ] `Context` class — request parsing, response helpers
- [ ] Middleware pipeline with `next()` pattern
- [ ] Built-in middleware: `logger()`, `cors()`, `bodyParser()`
- [ ] Typed HTTP error classes (`NotFoundError`, `UnauthorizedError`, etc.)
- [ ] `app.test()` helper for in-process testing

#### Phase 2 — Validation and guards
- [ ] TypeBox integration — body, query, and params validation
- [ ] Automatic `422` responses with field-level error detail
- [ ] `createGuard()` factory
- [ ] `@UseGuard()` decorator for classes and methods

#### Phase 3 — Dependency injection
- [ ] DI container with singleton, transient, and scoped lifetimes
- [ ] Constructor-based injection via TypeScript metadata
- [ ] Circular dependency detection at startup
- [ ] Per-request scope with automatic disposal

#### Phase 4 — Controllers
- [ ] `@Controller`, `@Get`, `@Post`, `@Put`, `@Delete`, `@Patch` decorators
- [ ] `Bun.Glob` controller scanner — auto-registers `*Controller.ts` files
- [ ] `@Body`, `@Query`, `@Params` parameter decorators

#### Phase 5 — OpenAPI
- [ ] OpenAPI 3.1 spec generated from routes and TypeBox schemas
- [ ] Swagger UI at `/docs`, JSON spec at `/docs/json`
- [ ] `@Description`, `@Tags`, `@Returns` decorators

#### Phase 6 — CLI
- [ ] `cliffjs new` with `minimal` and `full` templates
- [ ] `cliffjs generate` for all file types
- [ ] `cliffjs dev` with hot reload

#### Phase 7 — Plugins and release
- [ ] `@cliffjs/jwt`, `@cliffjs/rate-limit`, `@cliffjs/static`, `@cliffjs/ws`
- [ ] Benchmarks against Elysia, Hono, and Express
- [ ] npm publish

---

## Contributing

Requirements: **Bun 1.3+**, **TypeScript 5.4+**

```bash
git clone https://github.com/clifftech/cliffjs
cd cliffjs
bun install
bun test
```

Every source file in `packages/core/src/` contains a comment describing exactly what it needs to implement. Pick a module, build it, and open a pull request with tests.

---

## License

MIT © [Clifftech Solutions](https://github.com/clifftech)
