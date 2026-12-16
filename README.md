# LearnHub

A MERN learning platform where students discover and enroll in courses and instructors manage their own course catalog.

## Requirements

- Node.js 20 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a private `JWT_SECRET`.
2. From the project root, run `npm install` and then `npm run install:all`.
3. Run `npm run dev`. The Vite frontend is at `http://localhost:5173` and the API is at `http://localhost:5000`.

Register as an instructor to create, edit, or delete courses. Student accounts can enroll in courses. The first registered user is not automatically granted elevated access; choose the appropriate role during registration.

## API

- `GET /api/courses` and `GET /api/courses/:id` are public.
- `POST /api/courses`, `PUT /api/courses/:id`, `DELETE /api/courses/:id` require instructor authentication; instructors can manage only their own courses.
- `POST /api/courses/:id/enroll` requires student authentication.
- `POST /api/enrollments/enroll` accepts `{ "courseId": "..." }` for a signed-in student.
- `GET /api/enrollments/my-courses` returns enrolled courses and progress for the signed-in student.
- `PATCH /api/enrollments/:id/progress` updates a student's progress from 0 to 100.
- `GET /api/courses/mine` returns the signed-in user's teaching or learning dashboard courses.
- `/api/admin/analytics`, `/api/admin/users`, and `/api/admin/courses` require an admin account.
- `POST /api/auth/register` and `POST /api/auth/login` provide JWT-based authentication.
- `GET /api/health` reports API and database readiness.

The frontend reads the API origin from `VITE_API_URL` (defaults to `http://localhost:5000/api`).

## Roles and deployment

- Public registration creates a `student` or `instructor` account. Admin access is seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD` at server startup (and can also be seeded manually using `npm run seed:admin`).
- Admins manage users and courses and view platform analytics.
- Instructors create, edit, delete courses and add lesson titles/URLs.
- Students browse, enroll, view all enrolled courses and update their progress.
- Run `npm run build` to generate `frontend/dist`, then `npm run start:production` to serve the built React app and API together.
- Set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` as environment variables on the deployment host. Render generates `JWT_SECRET`; the single-service deployment serves frontend and API on the same origin, so it does not need `CLIENT_ORIGIN`. Set `CLIENT_ORIGIN` only when hosting the frontend separately. Never commit real secrets or production database credentials.
- The Render Blueprint uses its Free web-service plan to avoid a recurring service charge. Free services can spin down when idle, take about a minute to wake, and have ephemeral local storage; use MongoDB Atlas for persistent application data.