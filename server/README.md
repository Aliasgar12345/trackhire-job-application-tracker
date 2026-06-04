# TrackHire API

Backend API for **TrackHire - Job Application Tracker**, a MERN SaaS portfolio project.

## Features

- JWT authentication with httpOnly cookie support and bearer token fallback
- Password hashing with bcrypt
- Protected user-specific job application data
- Job CRUD with pagination, search, sorting, filtering, and CSV export
- Analytics for dashboard cards, monthly application trends, status distribution, interview rate, and offer rate
- Resume PDF upload
- Profile and account settings, including dark mode preference and interview reminder window
- Centralized validation and error handling
- Production middleware: Helmet, CORS, rate limiting, Mongo sanitization

## Folder Structure

```txt
server/
├── config
├── controllers
├── middleware
├── models
├── routes
├── uploads
├── utils
└── server.js
```

## Getting Started

```bash
cd "E:\TrackHire – Job Application Tracker\server"
npm install
copy .env.example .env
npm run dev
```

Update `.env` with your MongoDB Atlas connection string and a strong `JWT_SECRET`. For local frontend development, keep `CLIENT_URL` as `http://localhost:5173,http://127.0.0.1:5173`.

## Environment Variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | `development` or `production` |
| `PORT` | API port, defaults to `5000` |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random JWT signing secret |
| `JWT_EXPIRES_IN` | JWT lifetime, for example `7d` |
| `JWT_COOKIE_EXPIRES_DAYS` | Cookie lifetime in days |
| `CLIENT_URL` | Frontend origin. Use comma-separated origins when needed |
| `MAX_FILE_SIZE_MB` | Resume upload limit, defaults to `5` |

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Jobs

- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs`
- `PUT /api/jobs/:id`
- `DELETE /api/jobs/:id`
- `GET /api/jobs/export/csv`
- `GET /api/jobs/reminders/interviews`

Query options for `GET /api/jobs`:

- `search`: searches company and role
- `status`: `Applied`, `OA`, `Interview`, `Rejected`, `Offer`
- `sort`: `latest`, `oldest`, `appliedLatest`, `appliedOldest`
- `page`: positive number
- `limit`: `1` to `100`

### Analytics

- `GET /api/analytics`

### Profile

- `PUT /api/profile`
- `POST /api/profile/resume` with multipart field `resume`

## Deployment on Render

1. Push this backend to GitHub.
2. Create a Render Web Service.
3. Set build command to `npm install`.
4. Set start command to `npm start`.
5. Add environment variables from `.env.example`.
6. Set `CLIENT_URL` to your Vercel frontend URL.

## Notes for Frontend Integration

Use Axios with `withCredentials: true` if relying on the httpOnly cookie. The API also returns the token in the JSON response so a frontend can use an authorization header when appropriate.
