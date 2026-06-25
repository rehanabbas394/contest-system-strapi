# Contest API

NestJS backend for the Contest Participation System.

## What this service does

- Handles authentication and JWT refresh
- Manages users, participation, answers, and winners
- Fetches contest content from Strapi REST APIs only
- Does not manage Strapi CMS tables directly

## Tech Stack

- NestJS
- TypeORM
- PostgreSQL
- JWT
- Swagger
- Strapi REST API integration

## Prerequisites

- Node.js 20+
- PostgreSQL running locally or in Docker
- Strapi CMS running and reachable from `STRAPI_URL`

## Environment Variables

Create a `.env` file in `contest-api`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=contest
JWT_SECRET=change-me
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d
STRAPI_URL=http://localhost:1337
```

## Install

```bash
npm install
```

## Database Migration

Run Nest-only migrations:

```bash
npm run migration:run
```

## Start the API

```bash
npm run start:dev
```

## API Documentation

Swagger is available at:

```bash
http://localhost:3000/api-docs
```

## Main Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`

### Contests

- `GET /api/contests`
- `GET /api/contests/:id`
- `GET /api/contests/:id/questions`
- `POST /api/contests/:id/join`
- `POST /api/contests/:id/submit`
- `GET /api/contests/:id/leaderboard`

### User

- `GET /api/me`
- `GET /api/me/history`
- `GET /api/me/prizes`

## Notes

- Contest, question, option, and prize data come from Strapi only.
- NestJS stores user and participation state only.
- If Strapi is unreachable, contest reads will return `503 Service Unavailable`.

## Troubleshooting

- If contest reads fail, verify `STRAPI_URL` and that Strapi is running.
- If migrations fail, confirm PostgreSQL credentials and database name.
- If validation fails, check the request DTOs in `src/auth/dto` and `src/contests/dto`.
