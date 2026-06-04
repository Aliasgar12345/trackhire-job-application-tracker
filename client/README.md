# TrackHire Client

React frontend for **TrackHire - Job Application Tracker**.

## Stack

- React with Vite
- Tailwind CSS
- React Router DOM
- Axios
- Recharts
- React Hot Toast
- Lucide React icons

## Features

- Register, login, logout, and protected routes
- Cookie-based JWT session flow with Axios `withCredentials`
- SaaS dashboard with application stats, recent applications, quick actions, and reminders
- Job application CRUD with search, filtering, sorting, pagination, details, and CSV export
- Analytics charts for applications by month and status distribution
- Profile settings, dark mode, reminder window, and resume PDF upload
- Responsive sidebar layout for desktop and mobile
- Loading and error states with toast notifications

## Getting Started

```bash
cd "E:\TrackHire – Job Application Tracker\client"
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_URL` in `.env`:

```txt
VITE_API_URL=http://127.0.0.1:5000/api
```

Run the backend from `E:\TrackHire – Job Application Tracker\server` on port `5000` before registering or logging in.

## Deployment on Vercel

1. Push the project to GitHub.
2. Import the `client` folder as the Vercel project root.
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Add `VITE_API_URL` with your Render backend URL, for example:

```txt
VITE_API_URL=https://trackhire-api.onrender.com/api
```

6. In the backend Render environment, set `CLIENT_URL` to your Vercel frontend URL.
