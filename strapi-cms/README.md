# Contest CMS

Strapi headless CMS for the Contest Participation System.

This project manages contest content only. It is responsible for:

- contests
- questions
- options
- prizes

The NestJS backend consumes this CMS through the Strapi REST API. It does not read Strapi tables directly.

## Tech Stack

- Strapi 5
- PostgreSQL
- Node.js 20+

## Project Structure

- `src/api/contest`
- `src/api/question`
- `src/api/option`
- `src/api/prize`
- `src/index.ts` for bootstrap logic
- `scripts/seed.js` for sample data and public permissions

## Content Model

### Contest

Fields:

- `title` - required text
- `description` - rich text
- `contestType` - enum: `NORMAL`, `VIP`
- `startDate` - datetime
- `endDate` - datetime
- `instructions` - rich text
- `contestStatus` - enum: `DRAFT`, `ACTIVE`, `ENDED`

Relations:

- one contest has many questions
- one contest has many prizes

### Question

Fields:

- `title` - required text
- `questionType` - enum: `SINGLE_SELECT`, `MULTI_SELECT`, `TRUE_FALSE`
- `points` - integer, default `1`

Relations:

- many questions belong to one contest
- one question has many options

### Option

Fields:

- `text` - required text
- `isCorrect` - boolean

Relations:

- many options belong to one question

### Prize

Fields:

- `title` - required text
- `description` - rich text
- `amount` - decimal
- `position` - integer

Relations:

- many prizes belong to one contest

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the `strapi-cms` folder:

```env
HOST=0.0.0.0
PORT=1337

DATABASE_CLIENT=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5435
DATABASE_NAME=contest_system_strapi
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=Rehan123567
DATABASE_SSL=false

APP_KEYS=change-me
API_TOKEN_SALT=change-me
ADMIN_JWT_SECRET=change-me
TRANSFER_TOKEN_SALT=change-me
ENCRYPTION_KEY=change-me

STRAPI_URL=http://localhost:1337
```

### 3. Start PostgreSQL

Make sure the PostgreSQL container is running and the database in `.env` exists.

### 4. Run Strapi

```bash
npm run develop
```

### 5. Build for production

```bash
npm run build
npm run start
```

## Seed Data

The project includes a sample seed script:

```bash
node scripts/seed.js
```

Seeded data includes:

- a sample contest
- one or more sample questions
- options with correct answers
- prizes

The bootstrap logic also ensures public read permissions are enabled for the CMS APIs on startup.

## Default Public API Permissions

The following public actions are enabled automatically:

- `contest.find`
- `contest.findOne`
- `question.find`
- `question.findOne`
- `option.find`
- `option.findOne`
- `prize.find`
- `prize.findOne`

## REST API Usage

### Get all contests

```http
GET /api/contests
```

### Get a single contest

```http
GET /api/contests/:id
```

### Get contest with nested questions, options, and prizes

```http
GET /api/contests?populate=*
```

### Notes on response data

- The contest response exposes `contestStatus` with values `DRAFT`, `ACTIVE`, and `ENDED`.
- Questions and options are managed in Strapi and should be populated from the CMS when needed.
- `isCorrect` exists in the CMS for scoring, but the NestJS API must hide it from frontend responses.

## Admin Panel

Open the admin panel at:

```text
http://localhost:1337/admin
```

From there you can create and edit contests, attach questions, set options, and assign prizes.

## Operational Notes

- If you change any content type schema, restart Strapi so the admin UI and generated metadata refresh.
- The bootstrap file updates public permissions on startup and renames the legacy `status` column to `contest_status` when needed.
- The CMS is the source of truth for contest content. NestJS should only consume Strapi APIs.

## Troubleshooting

### Invalid status value

If you see validation errors when saving a contest status, make sure the value is one of:

- `DRAFT`
- `ACTIVE`
- `ENDED`

### Public API returns 403

If the public API is blocked, verify that the Strapi bootstrap ran successfully and that public permissions are enabled.

### Strapi database migration issues

If Strapi fails after changing schemas, clear any stale generated artifacts and restart the app after confirming the PostgreSQL schema is consistent.

### NestJS cannot fetch Strapi content

Check:

- `STRAPI_URL`
- Strapi is running on the expected port
- the public API permissions above are enabled

