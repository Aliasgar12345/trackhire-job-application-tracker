# TrackHire - Job Application Tracker

TrackHire is a full-stack MERN SaaS-style job application tracker built for managing applications, interviews, outcomes, resumes, and analytics from one dashboard.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Recharts
- Backend: Node.js, Express.js, MongoDB Atlas, Mongoose
- Auth: JWT, bcrypt, protected user-specific data
- Deployment Targets: Vercel frontend, Render backend

## Features

- Register, login, logout, protected routes
- Job application CRUD
- Search by company or role
- Filter by status
- Sort by latest, oldest, applied latest, applied oldest
- Pagination
- CSV export
- Resume PDF upload
- Profile and account settings
- Dark and light mode
- Interview reminder endpoint
- Dashboard statistics
- Analytics charts for monthly applications, status distribution, conversion rates, pipeline funnel, and top companies

## Project Structure

```txt
track-hire/
├── client/   # React frontend
└── server/   # Express/MongoDB backend
```

## Local Setup

### Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Set `MONGO_URI` and `JWT_SECRET` in `server/.env`.

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Default local URLs:

- Frontend: `http://127.0.0.1:5173`
- Backend: `http://127.0.0.1:5000`

## Environment Variables

See:

- `client/.env.example`
- `server/.env.example`

Never commit real `.env` files.

## Validation

```bash
cd server
npm run lint

cd ../client
npm run lint
npm run build
```

## Deployment

- Deploy `client/` to Vercel.
- Deploy `server/` to Render.
- Add production environment variables in both platforms.
- Set backend `CLIENT_URL` to the deployed Vercel URL.
- Set frontend `VITE_API_URL` to the deployed Render API URL.
