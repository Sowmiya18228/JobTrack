# JobTrack 2.0 — Multi-user Job Application Tracker

JobTrack helps job seekers organize applications, interview schedules and career progress. This upgraded version adds account registration, sign-in and private per-user application records while retaining the existing dashboard and pages.

## Features

- Account registration, sign-in and sign-out
- Passwords hashed with Node.js `scrypt`
- JWT session in an HttpOnly cookie (not exposed to frontend JavaScript)
- Per-account application ownership enforced by the backend
- Add, view, update and delete job applications
- Dashboard, interviews, analytics, search/filter and settings
- Responsive interface with animated sign-in experience and existing theme support

## Stack

- Frontend: React, Vite, JavaScript, CSS, Lucide React
- Backend: Node.js, Express, REST API
- Database: MongoDB Atlas, Mongoose
- Authentication: JWT (HMAC-SHA256), HttpOnly cookie, Node.js scrypt password hashing

## Project setup

Requirements: Node.js 20.19+ or 22.12+, npm, and a MongoDB Atlas database.

1. Open a terminal in the project root.
2. Install packages:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Edit `.env` and set your MongoDB connection string and a long random `JWT_SECRET` (at least 32 characters).
5. Start the backend in terminal 1:

   ```bash
   npm run server
   ```

6. Start the frontend in terminal 2:

   ```bash
   npm run dev
   ```

7. Open the Vite URL (normally `http://localhost:5173`) and create your account.

Health check: `http://localhost:5000/api/health`.

## Existing MongoDB data migration

The old single-user API did not attach an owner to application records. The upgraded API deliberately does not expose ownerless records to any account. If your old MongoDB database already contains your applications, first create/sign in to your own JobTrack account, then run this one-time migration from the project root:

```bash
# Windows PowerShell
$env:TARGET_EMAIL="your-account-email@example.com"
npm run migrate:legacy
```

This assigns only records that do not yet have a `userId` to the account matching `TARGET_EMAIL`. Do not run this if the legacy records should belong to different people. Take a MongoDB backup first.

## Environment variables

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: random secret, at least 32 characters
- `PORT`: backend port (default 5000)
- `FRONTEND_URL`: allowed frontend origin; multiple comma-separated origins are supported
- `NODE_ENV`: set to `production` on the deployed backend
- `VITE_API_URL`: frontend build-time API base URL; leave unset locally

## Deployment notes

- Deploy the backend and frontend separately (for example Render and Vercel).
- Set `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` and `NODE_ENV=production` in the backend host.
- Set `VITE_API_URL` to the deployed backend base URL when building the frontend.
- `FRONTEND_URL` must exactly match the deployed frontend origin, including `https://` and any custom domain.
- Production authentication cookies require HTTPS. Since frontend and backend are typically on different origins, the app uses credentialed CORS and `SameSite=None; Secure` cookies in production.
- Redeploy the frontend after changing `VITE_API_URL`.

## Security notes

Application endpoints require a valid signed-in account. Every read/update/delete query is scoped by the authenticated `userId`; the server ignores any `userId` sent by the browser. Never commit `.env`, database credentials or JWT secrets. Use HTTPS in production and keep dependencies updated.

## Original project preservation

The original dashboard components and application fields have been retained. The existing MongoDB application records are not deleted by this upgrade; ownerless records require the explicit migration described above before they appear in an account.
