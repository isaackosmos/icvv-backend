# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# dev (local, requires Postgres reachable via DATABASE_URL)
npm run start:dev          # nest start --watch

# dev (Docker, runs api + Postgres with healthcheck-gated dependency)
docker compose up

# build / prod
npm run build               # nest build -> dist/
npm run start:prod          # node dist/main

# lint / format
npm run lint                 # eslint --fix
npm run format               # prettier --write src/**/*.ts test/**/*.ts

# tests
npm run test                 # jest, unit/spec files colocated under src/**/*.spec.ts
npm run test -- users.service        # run a single spec by filename pattern
npm run test:watch
npm run test:cov
npm run test:e2e             # jest --config ./test/jest-e2e.json (test/**/*.e2e-spec.ts)

# prisma
npx prisma migrate dev --name <name>   # create + apply a migration (dev)
npx prisma generate                    # regenerate the client after schema changes
npx prisma studio
```

Node is expected inside a Docker Alpine image (see `Dockerfile`); Prisma client generation runs at build time via `npx prisma generate`, and migrations live in `prisma/migrations/`.

## Project overview

ICVV backend is a NestJS + TypeScript API serving the ICVV church app. The client is the Expo/React Native app at `../ICVV-RN-APP` (Expo Router, TypeScript, all UI copy in pt-BR). This repo implements the REST API that the RN app's `src/services/*.ts` layer already calls — the endpoint paths and payload shapes in those files are the contract this backend must satisfy. When in doubt about a field name or shape, check the corresponding service file in the RN app rather than guessing.

## Tech stack

- **NestJS + TypeScript** — application framework
- **Prisma ORM + PostgreSQL** — data layer
- **JWT auth via Passport** (`@nestjs/passport`, `passport-jwt`, `passport-local`) — the RN app expects `{ user, token }` from login/register and has no token-refresh flow yet, so a single long-lived access token is enough for now
- **Docker / Docker Compose** — local dev and deployment (`docker-compose.yml` already runs `api` + Postgres `db` with a healthcheck-gated dependency)
- **class-validator / class-transformer** — DTO validation, enforced via a global `ValidationPipe({ whitelist: true })`
- **@nestjs/config** — centralized env config, backed by `.env` / `.env.example`

## Coding principles

- **Simplicity first.** Prefer the straightforward NestJS-idiomatic solution over a clever one. This is a small church app, not a platform — do not build for scale or flexibility it doesn't need.
- **No unnecessary abstraction.** No repository-pattern wrappers around Prisma, no generic CRUD base classes, no premature interfaces with a single implementation. Call `PrismaService` directly from services.
- **One responsibility per module.** Each domain module owns its own controller/service/DTOs and does not reach into another module's internals — if two modules need to share logic, extract a small shared provider rather than importing across domains.
- **Small, boring services.** A service method should be readable top to bottom without jumping through several layers of indirection.

## Folder structure

Standard Nest-per-module layout, one folder per domain (mirrors the feature areas in the RN app):

```
src/
  main.ts                     # bootstrap: global ValidationPipe, global exception filter
  app.module.ts

  common/
    filters/                  # global HttpExceptionFilter -> standardized error shape
    decorators/                # e.g. @CurrentUser()
    guards/                    # e.g. JwtAuthGuard

  config/
    env.validation.ts          # class-validator schema for process.env, used by ConfigModule

  prisma/
    prisma.service.ts          # PrismaClient wrapper, onModuleInit/onModuleDestroy
    prisma.module.ts

  auth/
    auth.module.ts
    auth.controller.ts         # POST /auth/login, /auth/register, /auth/reset-password
    auth.service.ts
    dto/
    strategies/                 # jwt.strategy.ts, local.strategy.ts

  users/                        # account identity (id, name, email, password hash)
    users.module.ts
    users.controller.ts
    users.service.ts
    dto/

  members/                      # GET/PUT /members/me — church-member profile fields
    members.module.ts
    members.controller.ts
    members.service.ts
    dto/

  events/                       # GET /events, GET /events/:id
  news/                         # GET /news, GET /news/:id
  prayer/                       # POST /prayer
  testimonials/                 # GET/POST /testimonials, POST /:id/like, POST /:id/amen
  kids/                         # /kids/children, /kids/rooms, checkin/checkout
  club/                         # /coupons
  live/                         # /live/chat (polling now, WS-ready later)
```

Each domain module follows the standard Nest shape: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/*.dto.ts`. No `interfaces/`, `types/`, or `entities/` subfolder unless a module actually needs one beyond its DTOs and Prisma model.

## DTO & validation conventions

- Every controller input is a `class`-based DTO in that module's `dto/` folder, validated with `class-validator` decorators (`@IsEmail()`, `@IsString()`, `@IsOptional()`, etc).
- Global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` in `main.ts` — unknown fields are stripped/rejected, no per-controller pipe wiring needed.
- Response shapes are plain typed objects returned from services — no separate "response DTO" ceremony unless a field genuinely needs to be excluded (e.g. password hash), in which case exclude it explicitly in the service rather than relying on a serializer.
- Partial updates (e.g. `PUT /members/me`) use a `PartialType(CreateXDto)` from `@nestjs/mapped-types` rather than a hand-duplicated "update DTO".

## Config

- All env access goes through `@nestjs/config`'s `ConfigService` — never read `process.env` directly in app code (mirrors the RN app's own rule against raw `process.env` access).
- `.env.example` is the source of truth for required vars; `.env` (gitignored) is the local copy. Minimum set: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (the last three are already referenced by `docker-compose.yml`).
- Validate env at startup with a `class-validator` schema (`config/env.validation.ts`) passed to `ConfigModule.forRoot({ validate })` — fail fast on missing/malformed config instead of failing later at first use.

## Error responses

A single global `HttpExceptionFilter` (in `common/filters/`) normalizes every error — both thrown `HttpException`s and validation failures — into one shape:

```json
{
  "statusCode": 400,
  "message": "Email já cadastrado",
  "error": "Bad Request",
  "path": "/auth/register",
  "timestamp": "2026-08-07T12:00:00.000Z"
}
```

`message` can be a string or string array (validation errors return the array of constraint messages). Don't hand-roll error shapes per controller.

## What the RN app actually needs (from `../ICVV-RN-APP/src/services/*.ts`)

This is the contract to match — endpoint, method, and payload shape must line up with these service files:

- **auth.ts** — `POST /auth/login` `{email,password}`, `POST /auth/register` `{name,email,password}`, `POST /auth/reset-password` `{email}`; login/register return `{ user: {id,name,email}, token }`
- **members.ts** — `GET /members/me`, `PUT /members/me`; profile has `name, email, phone?, address?, birthDate?, baptismDate?, ministry?, smallGroup?, role?, photo?, memberSince?`
- **events.ts** — `GET /events`, `GET /events/:id`; fields `title, description?, date, time, location, address, category, image?, price?`
- **news.ts** — `GET /news?page=`, `GET /news/:id`; fields `title, excerpt?, content?, image?, date`
- **prayer.ts** — `POST /prayer` `{name?, request, anonymous}`, no response body needed
- **testimonial.ts** — `GET /testimonials`, `POST /testimonials` `{name,content,category}`, `POST /:id/like`, `POST /:id/amen`; fields include `likes, amens, date, avatar?`
- **kids.ts** — `GET /kids/children`, `GET /kids/rooms`, `POST /kids/children`, `POST /:id/checkin` `{room}`, `POST /:id/checkout`, `DELETE /:id`; child has `status: "checkin"|"checkout"`, `allergies?`
- **club.ts** — `GET /coupons`, `POST /coupons`; coupon has `companyName, category, discount, description, expiryDate, logo?, terms?`
- **chat.ts** — `GET /live/chat`, `POST /live/chat` `{userId,userName,text}`; currently polled every 5s by the client, no WebSocket required yet but keep `live/` isolated so it can grow into one

Note: the RN app's `AuthContext` is currently mock-only (no real token storage, no auth guard on protected routes) — that's client-side work out of scope here, but it means this backend is the first real implementation of the contract, not a replacement for an existing one.

## First modules to build

Given the above, build in this order:

1. **`prisma` + `users` + `auth`** — Postgres connection, `User` model (id, name, email, password hash, timestamps), register/login/JWT issuance. Everything else depends on being able to authenticate.
2. **`members`** — profile read/update, 1:1 with `User` (or fields folded directly into `User` — decide when modeling, keep it simple).

Everything else (`events`, `news`, `prayer`, `testimonials`, `kids`, `club`, `live`) follows once auth is solid, in whatever order matches product priority.

## Current implementation status

The sections above describe the target shape of the whole backend; only part of it exists yet. As of now:

- **Built**: `prisma` (schema has just `User`; `PrismaService` uses the `@prisma/adapter-pg` driver adapter, pulling `DATABASE_URL` from `ConfigService`), `users` (service only — create/findById/findByEmail/update, password hashing via `bcryptjs`, no controller yet since profile endpoints belong to the not-yet-built `members` module), `auth` (controller + service + `JwtStrategy` + `JwtAuthGuard`, wired for `POST /auth/register`, `/login`, `/reset-password`).
- **Not built yet**: `common/` (no `HttpExceptionFilter`, no `@CurrentUser()` decorator — `main.ts` only wires the global `ValidationPipe`, so errors currently fall back to Nest's default shape, not the standardized one documented above), `config/env.validation.ts` (env is not yet validated at startup), `members` and every module after it in the folder structure above, `LocalStrategy`/`passport-local` (login goes straight through `AuthService.login`, not a Passport local strategy).
- `auth.service.ts#resetPassword` currently just looks up the user by email and does nothing else (no email dispatch) — treat it as a stub, not a reference implementation.
- When adding a module from the "not built yet" list, follow the folder structure and conventions above rather than the current partial state.
