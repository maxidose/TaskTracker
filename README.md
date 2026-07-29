# TaskTracker

TaskTracker is a full-stack task management app with per-user accounts, categories, tasks, JWT authentication, and a polished React dashboard.

## Features

- Sign up, sign in, and sign out
- JWT-protected routes for auth, tasks, and categories
- Tasks scoped to the authenticated user
- Task filtering by category and status
- Title-based task search with pagination support
- Category creation and task create/edit/delete workflows

## Tech Stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, Sequelize, MySQL
- Authentication: JSON Web Tokens and bcrypt password hashing

## Local Setup

1. Create a MySQL database named `tasktracker_db`.
2. Copy the environment examples and adjust them for your local machine:
   - `apps/api/.env` from `apps/api/.env.example`
   - `apps/web/.env` from `apps/web/.env.example`
3. Install dependencies from the repository root:
   ```bash
   npm install
   ```
4. Start both apps:
   ```bash
   npm run dev
   ```
5. Open the frontend at `http://localhost:5173` and the API at `http://localhost:5000`.

## Deployment Guide

### 1. Prepare the repository

1. Create a GitHub repository and push the current project to it.
2. Make sure both apps are committed:
   - Backend: `apps/api`
   - Frontend: `apps/web`
3. Keep the existing `.env.example` files as the templates for production configuration.

### 2. Deploy the backend to Railway

1. Open Railway and create a new project.
2. Add a MySQL service to the project.
3. Create a new service for the backend and connect it to your GitHub repository.
4. Set the service root directory to `apps/api`.
5. Set the start command to:
   ```bash
   npm start
   ```
6. Add these environment variables in Railway:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `API_PREFIX=/api/v1`
   - `DB_HOST=<railway-mysql-host>`
   - `DB_PORT=3306`
   - `DB_NAME=<railway-db-name>`
   - `DB_USER=<railway-db-user>`
   - `DB_PASSWORD=<railway-db-password>`
   - `JWT_SECRET=<a-long-random-string>`
   - `JWT_EXPIRES_IN=1d`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app`
   - `CORS_ORIGIN=https://<your-vercel-app>.vercel.app`
7. Deploy the service. Railway will start the app and the Sequelize sync should run on startup.
8. Verify the deployment with:
   ```bash
   https://<your-railway-app>.up.railway.app/health
   https://<your-railway-app>.up.railway.app/api/health
   ```

### 3. Deploy the frontend to Vercel

1. Open Vercel and create a new project from the same GitHub repository.
2. Set the root directory to `apps/web`.
3. Set the build command to:
   ```bash
   npm run build
   ```
4. Set the output directory to:
   ```bash
   dist
   ```
5. Add this environment variable in Vercel:
   - `VITE_API_BASE_URL=https://<your-railway-app>.up.railway.app/api/v1`
6. Deploy the project.
7. Confirm the frontend URL works and can reach the backend.

### 4. Smoke test the live app

1. Open the deployed frontend URL.
2. Register a new account or use the demo account note below.
3. Create a few tasks and categories.
4. Confirm the API health endpoints respond successfully.
5. Confirm the app can sign in, load tasks, and create a task end-to-end.

### 5. Reviewer account note

If you do not want to seed a user in the database, simply tell the reviewer to register their own account on the live app. The app will create the user automatically.

### 6. Submission email template

Send an email with:

- Subject: TaskTracker submission
- Include the GitHub repo URL
- Include the Vercel frontend URL
- Include the Railway backend URL
- Include the health endpoint links
- Mention whether a test account is available or whether the reviewer should register their own

## Environment Variables

### Backend

- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `PORT`
- `API_PREFIX`
- `CLIENT_URL`
- `CORS_ORIGIN`

### Frontend

- `VITE_API_BASE_URL`
- `VITE_APP_NAME`

## API Endpoints

### Auth

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/signin`
- `GET /api/v1/auth/me`

### Tasks

- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`

### Categories

- `GET /api/v1/categories`
- `POST /api/v1/categories`
- `PUT /api/v1/categories/:id`
- `DELETE /api/v1/categories/:id`

### Health

- `GET /health`

## Notes and Trade-offs

- The API uses Sequelize with MySQL and syncs models on startup for local development convenience.
- The current pagination and filtering are implemented in the controller layer for a simple, predictable workflow.
- Environment files are intentionally excluded from version control and should be created locally from the provided examples.
