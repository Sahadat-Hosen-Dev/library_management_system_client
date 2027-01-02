# Library Management System (Client)

The React frontend of a library management system for a village public library. Readers browse books and request to borrow them; admins manage books, requests and users.

## Features

**Visitors**
- Home page with photo slider, gallery and "how it works" section
- Browse, search and filter books
- View book details and reviews
- Register and log in

**Members**
- Request a book (to be returned within 30 days of receiving it)
- See their own book requests and borrowed books
- Write and manage reviews
- Update their profile

**Admins**
- User management
- Add, edit and delete books
- Manage book requests: Pending, Own hand, Overdue, Returned, Cancelled

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, Material UI, styled-components |
| Build | Vite 6 (SWC) |
| Routing | React Router 7 |
| Server data | TanStack Query, axios |
| Forms | react-hook-form |
| Testing | Vitest, React Testing Library |
| Deployment | Docker, Nginx, GitHub Actions |

## Getting started

### Requirements
- Node.js 22.12 or newer
- A running instance of the backend API

### Setup

```bash
git clone https://github.com/Sahadat-Hosen-Dev/library_management_system_client.git
cd library_management_system_client
npm install
cp .env.example .env
npm run dev
```

Set the API address in `.env`:

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API |

The app runs at http://localhost:5173 by default.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the tests (watch mode) |
| `npm test -- --run` | Run the tests once |

## Project structure

```
src/
  api/            axios instance and API calls
  app/            root component and top-level routes
  components/     shared and ui components
  features/       auth, book, bookIssue, home, profile, review, user
  hooks/          shared hooks
  layouts/        main and admin layouts
  privateRoutes/  route guards (guest only, role, no admin)
  routers/        auth, user and admin routes
  test/           test setup and helpers
```

Tests live in `__tests__` folders next to the code they cover.

## Run with Docker

The image builds the app and serves it with Nginx. Set `VITE_API_URL` in `.env`, then:

```bash
docker compose up -d --build
```

The app is available at http://127.0.0.1:5174. The port is bound to localhost only, so public access needs a reverse proxy on the server.

`VITE_API_URL` is added at build time, so rebuild after changing it.

## Deployment

Every push to `main` runs the GitHub Actions workflow (`.github/workflows/deploy.yml`). It connects to the server over SSH, pulls the latest code and rebuilds the container. The workflow does not run tests, so run them before pushing.

Repository secrets required:

| Secret | Description |
| --- | --- |
| `SSH_HOST` | Server address |
| `SSH_USER` | SSH user |
| `SSH_KEY` | Private SSH key |
