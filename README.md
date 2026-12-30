# CareerHub: Job Portal & Recruitment Management System

CareerHub connects job seekers with recruiters. Candidates search and apply for jobs and track applications; recruiters post jobs, review applicants and update statuses; admins approve listings and verify companies.

**Problem statement:** hiring is scattered across emails and spreadsheets. CareerHub gives each role one place to manage the process. 

## Features
- **Public:** home page, job search (title, company, location, type, experience) with pagination, job details, login/register, about, 404
- **Job seeker:** profile and resume upload, apply (resume + optional cover letter), duplicate-application prevention, saved jobs, application status tracking, notifications
- **Recruiter:** company profile, create/edit/delete own jobs, view applicants, download resumes, update statuses, schedule interviews, job/applicant counts
- **Admin:** platform stats, manage users, approve/reject jobs, verify companies, remove listings
- **Security:** bcrypt password hashing, JWT auth, role-based authorization, ownership checks, input validation, upload type/size limits, CORS, rate limiting, no stack traces in production

## Technology stack
MongoDB + Mongoose, Express, React 18 (Vite), Node.js, Tailwind CSS 4, React Router, Axios, Context API, React Hot Toast, Lucide React, JWT, bcryptjs, express-validator, Multer (local disk storage), Jest + Supertest + mongodb-memory-server.

## Architecture
React SPA → Axios (`services/api.js`, adds JWT) → Express REST API (`/api`) → routes → middleware (auth, validation) → controllers → Mongoose models → MongoDB. Uploaded resumes are stored in `backend/uploads` and served at `/uploads`. All API responses use `{ success, message, data }`.

## Folder structure
```
careerhub/
├── backend/  config/ models/ controllers/ routes/ middleware/ services/ utils/(seed, helpers) tests/ app.js server.js
├── frontend/src/  components/ pages/{public,candidate,recruiter,admin}/ layouts/ context/ hooks/ services/ utils/ App.jsx main.jsx
├── README.md
└── .gitignore
```

## Database models
User, Company, Job, Application, SavedJob, Notification, Interview (see `backend/models/index.js`). Unique compound indexes on `Application(candidateId, jobId)` and `SavedJob(candidateId, jobId)`; Job indexes on `(approvalStatus, status, createdAt)` and `recruiterId`.

## API documentation
| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` |
| Users | `GET/PUT /api/users/profile`, `POST /api/users/resume` (multipart `resume`) |
| Jobs | `GET /api/jobs?q&company&location&employmentType&experience&page&limit`, `GET /api/jobs/mine` (recruiter), `GET /api/jobs/:id`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id` |
| Applications | `POST /api/applications/:jobId` (multipart), `GET /api/applications/my`, `GET /api/applications/job/:jobId`, `PATCH /api/applications/:id/status` |
| Saved jobs | `POST/DELETE /api/saved-jobs/:jobId`, `GET /api/saved-jobs` |
| Companies | `POST /api/companies`, `GET /api/companies/mine`, `GET/PUT /api/companies/:id` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read` |
| Interviews | `POST/GET /api/interviews`, `PUT /api/interviews/:id` |
| Admin | `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/jobs`, `PATCH /api/admin/jobs/:id/approval`, `PATCH /api/admin/companies/:id/verification`, `DELETE /api/admin/users/:id` |

Protected routes need `Authorization: Bearer <token>`. New jobs start as `pending` and are public only after admin approval.

## Prerequisites
Node.js 18+, npm, MongoDB (local or Atlas).

## Installation
```bash
git clone https://github.com/sagar-hegde/CareerHub.git && cd careerhub
cd backend && npm install && cp .env.example .env     # set JWT_SECRET and MONGO_URI
cd ../frontend && npm install && cp .env.example .env
```

## Running
```bash
cd backend && npm run seed && npm run dev    # API: http://localhost:5000
cd frontend && npm run dev                   # App: http://localhost:5173
```

## Screenshots

### CareerHub Home Page

The home page welcomes users to CareerHub and provides quick access to the latest job opportunities.

![CareerHub Home Page](frontend/home.png)

CareerHub Candidate Page: 

![CareerHub Candidate Page](frontend/candidate.png)

CareerHub Recruiter Page: 

![CareerHub Recruiter Page](frontend/recruiter.png)

CareerHub Admin Page: 

![CareerHub Admin Page](frontend/admin.png)

## Demo credentials (development only)
Password for all seeded users is the `SEED_PASSWORD` in `backend/.env`.  <!--seed password to be set -->  
- Admin: `admin@careerhub.dev`
- Recruiters: `recruiter1@careerhub.dev`, `recruiter2@careerhub.dev`
- Candidates: `candidate1@careerhub.dev`, `candidate2@careerhub.dev`

## Testing
`cd backend && npm test` runs Jest + Supertest against an in-memory MongoDB. Covered: registration (validation, duplicate email), login, 401/403 authorization, recruiter job creation, admin approval, public search, candidate application, duplicate prevention, invalid upload, recruiter status update.
**Test results:** _not recorded yet. Run `npm test` and paste the output here._

## Known limitations
- Resumes are stored on local disk only (no Cloudinary integration)
- No charts yet (Recharts not integrated); recruiter and admin stats are cards
- Profile UI covers name, phone, skills and resume; education/experience are supported by the API but have no editor in the UI
- Interview scheduling uses browser prompts; there is no interview list view in the UI
- Confirmations use `window.confirm`
- No email notifications, password reset or refresh tokens; logout only clears the client token
- Frontend has no automated tests; the full app has not been verified end to end

## Future enhancements
Cloudinary storage, Recharts analytics, interview calendar, education/experience editors, email notifications, password reset, frontend tests, deployment pipeline.

## Suggested commit messages
1. `chore: scaffold careerhub backend and frontend structure`
2. `feat(api): add models, auth, jobs and applications endpoints`
3. `feat(api): add admin, interviews, notifications and seed script`
4. `test(api): add jest/supertest workflow tests`
5. `feat(ui): add public pages and role dashboards`
6. `docs: add README with setup and API documentation`
