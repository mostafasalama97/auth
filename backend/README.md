# Auth API (NestJS + MongoDB)

Backend API for user authentication with sign up, sign in, and protected endpoints.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env: MONGODB_URI, JWT_SECRET
```

## Run

```bash
# Development (watch mode)
npm run start:dev

# Production
npm run build
npm run start:prod
```

## Environment

| Variable      | Description              | Default                    |
|---------------|--------------------------|----------------------------|
| PORT          | Server port              | 3000                       |
| MONGODB_URI   | MongoDB connection       | mongodb://localhost:27017/auth |
| JWT_SECRET    | JWT signing secret       | (change in production)     |
| JWT_EXPIRES_IN| Token expiry (seconds)   | 604800 (7 days)            |

## API Documentation

Swagger UI: http://localhost:3000/api

## Endpoints

- `POST /auth/signup` - Register
- `POST /auth/signin` - Sign in
- `GET /auth/me` - Current user (Bearer token required)
