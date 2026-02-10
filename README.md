# Auth Application

Full-stack user authentication module with sign up, sign in, refresh token rotation, dark/light mode, and i18n (Arabic/English).

## Tech Stack

| Layer    | Technologies                                                                 |
|----------|-------------------------------------------------------------------------------|
| Frontend | React 19, TypeScript, Vite, React Router                                     |
| Backend  | NestJS 11, MongoDB (Mongoose), JWT, Passport, Joi validation                  |
| Security | Refresh token rotation, HTTP-only cookies, bcrypt, SHA-256 token hashing      |
| Docs     | Swagger/OpenAPI at `/api`                                                    |
| Logging  | Pino                                                                         |

## Prerequisites

- Node.js 18+
- MongoDB (local or cloud)
- npm or yarn

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: MONGODB_URI, JWT_ACCESS_SECRET
npm install
npm run start:dev
```

Backend runs at `http://localhost:3000`. Swagger docs at `http://localhost:3000/api`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. Proxies `/auth` to the backend in dev.

### 3. Production

**Backend**
```bash
cd backend
npm run build
npm run start:prod
```

**Frontend**
```bash
cd frontend
# Set VITE_API_URL to your API URL
npm run build
# Serve dist/ with any static server
```

## Features

### Authentication

- Sign up and sign in
- Short-lived access tokens (15 min)
- Long-lived refresh tokens (7 days) in HTTP-only, Secure, SameSite=Strict cookies
- Token rotation on refresh
- Full logout (revoke token + clear cookie)
- Protected `/auth/me` endpoint

### Security

- Password hashing with bcrypt (12 rounds)
- Refresh token hashing (SHA-256) – raw tokens never stored
- Token theft detection – reuse revokes all user tokens
- IP and User-Agent tracking per refresh token
- Separate secrets for access tokens
- CSRF/XSS protection via cookie flags

### Validation (Joi)

- **Email**: Valid email format
- **Name**: Minimum 3 characters
- **Password**: Min 8 chars, at least 1 letter, 1 number, 1 special character (`!@#$%^&*(),.?":{}|<>`)

Validation is applied on both backend (Joi) and frontend.

### UI/UX

- Dark mode and light mode (theme toggle)
- Arabic and English (i18n) with RTL support for Arabic
- Sidebar with tabs: Dashboard, Profile, Users, Analytics, Reports, Settings
- Profile dropdown in header (avatar, name, email, profile link, logout)
- Profile page with user details

### API Documentation

- Swagger UI at `http://localhost:3000/api`
- Endpoints documented with examples and response schemas
- Bearer auth for protected routes

## Environment Variables

### Backend (`.env`)

| Variable           | Description                        | Default               |
|--------------------|------------------------------------|-----------------------|
| PORT               | Server port                        | 3000                  |
| MONGODB_URI        | MongoDB connection string          | mongodb://localhost:27017/auth |
| JWT_ACCESS_SECRET  | Access token signing secret        | (required in prod)    |
| JWT_REFRESH_SECRET | (Reserved)                         | -                     |
| JWT_SECRET         | Fallback if JWT_ACCESS_SECRET unset| -                     |

### Frontend

| Variable     | Description                                      |
|-------------|---------------------------------------------------|
| VITE_API_URL| API base URL (empty in dev = use proxy)           |

## API Endpoints

| Method | Path          | Auth | Description                       |
|--------|---------------|------|-----------------------------------|
| POST   | /auth/signup  | No   | Register new user                 |
| POST   | /auth/signin  | No   | Sign in                           |
| POST   | /auth/refresh | No   | Refresh access token (via cookie) |
| POST   | /auth/logout  | No   | Logout (revoke + clear cookie)    |
| GET    | /auth/me      | Yes  | Get current user profile          |

Full API documentation: `http://localhost:3000/api` (Swagger UI).

## Project Structure

```
auth/
├── backend/
│   ├── src/
│   │   ├── auth/              # Auth module
│   │   │   ├── dto/           # DTOs (Swagger)
│   │   │   ├── schemas/       # Joi schemas, refresh token schema
│   │   │   ├── strategies/    # JWT strategy
│   │   │   ├── guards/        # JWT auth guard
│   │   │   └── auth-tokens.service.ts
│   │   ├── user/              # User schema
│   │   ├── common/            # Pipes, filters
│   │   └── main.ts
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/               # API client, auth
│   │   ├── context/           # Auth, Theme, I18n
│   │   ├── components/        # Layout, Header, Sidebar
│   │   ├── pages/             # SignUp, SignIn, tabs
│   │   ├── i18n/              # Translations (en, ar)
│   │   └── utils/             # Validation helpers
│   └── vite.config.ts
└── README.md
```

## License

UNLICENSED
