# EcoVolt — AI-Powered Energy Management Platform for Pakistan

A full-stack MERN application that helps households in Pakistan track, understand,
predict, and reduce their electricity consumption — with OCR bill digitization,
an AI energy advisor grounded in the user's own data, a transparent bill
predictor, a solar suitability calculator, and a load-shedding impact estimator.

Built for: **Task 5 — The Full-Stack Capstone** (LLM Web Mastery course).
See `Project_Proposal_EcoVolt.pdf` for the original project proposal and
X-Factor architecture justification.

---

## 1. Project Overview

Pakistani electricity bills are confusing, provider-specific, and give no
sense of trend. EcoVolt gives users:

- A personal dashboard with real consumption/billing charts (no hardcoded numbers)
- OCR-based bill upload with editable, user-verified extraction
- A transparent, explainable next-bill predictor
- A solar suitability calculator with system sizing and ROI
- A load-shedding financial/environmental impact calculator
- An AI Energy Advisor grounded in the user's own bills/appliances, with a
  rule-based fallback if no AI provider is configured
- Three backend-enforced roles: User, Auditor, Admin

## 2. Problem Statement

See Section 2 of `Project_Proposal_EcoVolt.pdf` for the full problem statement.
In short: inconsistent bills across 10 different DISCOs, no appliance-level
visibility, no way to anticipate next month's bill, and no clear answer on
whether solar is worth it for a given household.

## 3. Features

| Area | What it does |
|---|---|
| Auth | JWT + bcrypt, register/login/logout/me/profile/password |
| RBAC | User / Auditor / Admin, enforced in Express middleware, never trusted from the frontend |
| Energy records | Full CRUD, auto-computed units & estimated cost from meter readings |
| Bills | Full CRUD, search/filter, OCR upload, manual entry fallback |
| Smart Bill Reader | Tesseract.js OCR → editable extracted fields → user-confirmed save |
| Bill Predictor | Recency-weighted moving average + trend, explainable, confidence range |
| Solar Calculator | System size, panel count, cost, monthly/annual savings, ROI, documented assumptions |
| Load-Shedding Calculator | Energy loss, financial loss (backup-cost assumption), CO₂ estimate |
| AI Energy Advisor | Hybrid retrieval (keyword + lightweight vector ranking) over the user's own bills/energy/appliances, sent to OpenRouter/Gemini; deterministic rule-based fallback if unavailable |
| Appliance Analyzer | Per-appliance monthly kWh/cost/percentage-of-total ranking |
| Auditor workspace | Verification queue for bills/energy records, audit-logged actions |
| Admin console | User management, role assignment, system-wide analytics, audit log viewer |
| Theme engine | Dark/light, persisted to localStorage and synced to profile |

## 4. Technology Stack

**Frontend:** React 19, Vite, Tailwind CSS 4, React Router, Axios, ApexCharts,
Tesseract.js, Lucide React icons, Context API.

**Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Helmet, CORS,
express-rate-limit, express-mongo-sanitize, Morgan.

**Database:** MongoDB Atlas.

**AI:** OpenRouter and/or Google Gemini, called only from the backend.

## 5. Architecture

```
Browser (React SPA)
   │  Axios (Bearer JWT)
   ▼
Express API  ──►  authenticateUser  ──►  requireRole/requireAdmin/requireAuditorOrAdmin
   │
   ├─ controllers/ (thin, HTTP-facing)
   ├─ services/    (AI, prediction, solar, load-shedding — pure/testable logic)
   ├─ models/      (Mongoose schemas, validation, derived fields)
   └─ middleware/  (auth, error handling)
   │
   ▼
MongoDB Atlas
```

Authorization is enforced **only** in Express middleware. The React UI hides
unauthorized nav items for UX, but every protected route independently
re-checks the user's role from the database on every request — a user
cannot gain access by editing the frontend or calling the API directly.

## 6. Folder Structure

```
ecovolt/
├── backend/
│   └── src/
│       ├── config/       # db connection, shared constants
│       ├── controllers/  # request handlers
│       ├── middleware/   # auth/RBAC, centralized error handling
│       ├── models/       # 8 Mongoose models
│       ├── routes/       # Express routers
│       ├── services/     # AI, prediction, solar, load-shedding logic
│       ├── utils/        # AppError, JWT helper, CRUD factory, tariff calc
│       ├── seed/         # database seed script
│       ├── app.js        # Express app (no DB connect / listen — importable standalone)
│       └── server.js     # connects DB + starts the HTTP server
├── frontend/
│   └── src/
│       ├── components/   # shared UI (Card, Badge, ChartCard, Sidebar, ...)
│       ├── context/      # AuthContext, ThemeContext
│       ├── layouts/      # Public/Auth/Dashboard/Auditor/Admin layouts
│       ├── pages/        # one file per route
│       ├── routes/       # ProtectedRoute, RoleRoute guards
│       ├── services/     # one Axios wrapper per API resource
│       └── utils/        # formatting helpers, constants
├── README.md
└── Project_Proposal_EcoVolt.pdf
```

## 7. Environment Variables

**backend/.env** (copy from `backend/.env.example`):

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/ecovolt
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
OPENROUTER_API_KEY=            # optional — falls back to rule-based advice if empty
OPENROUTER_MODEL=openai/gpt-4o-mini
GEMINI_API_KEY=                # optional, tried if OpenRouter is empty/fails
GEMINI_MODEL=gemini-1.5-flash
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
```

**frontend/.env** (copy from `frontend/.env.example`):

```
VITE_API_URL=http://localhost:5000/api
```

No secret ever needs to live in the frontend env — the AI keys stay
backend-only.

## 8. Local Installation

Requires Node.js 18+ and a MongoDB Atlas connection string (a free
M0 cluster works fine).

```bash
# Backend
cd backend
cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET at minimum
npm install
npm run seed               # creates one User/Auditor/Admin account with sample data
npm run dev                 # http://localhost:5000

# Frontend (in a second terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## 9. Test / Seed Credentials

Created by `npm run seed` (backend). **Change these immediately outside of
a local dev environment** — they are documented here only because they are
explicitly local seed credentials.

| Role | Email | Password |
|---|---|---|
| Admin | admin@ecovolt.local | `Passw0rd!23` |
| Auditor | auditor@ecovolt.local | `Passw0rd!23` |
| User | user@ecovolt.local | `Passw0rd!23` |

Run `npm run seed:destroy` to remove the seeded accounts and sample data.

## 10. API Documentation (summary)

All routes are prefixed with `/api`. Protected routes require
`Authorization: Bearer <token>`.

```
GET    /health

POST   /auth/register
POST   /auth/login
POST   /auth/logout          (auth)
GET    /auth/me              (auth)
PUT    /auth/profile         (auth)
PUT    /auth/password        (auth)

GET    /energy               (auth, own records only unless admin)
POST   /energy
GET    /energy/:id
PUT    /energy/:id
DELETE /energy/:id

GET    /bills                (auth, ?search=&provider=)
POST   /bills
GET    /bills/:id
PUT    /bills/:id
DELETE /bills/:id

GET    /appliances/reference (auth — Pakistan appliance wattage library)
GET    /appliances
POST   /appliances
GET    /appliances/:id
PUT    /appliances/:id
DELETE /appliances/:id

POST   /solar/calculate      (auth)
GET    /solar

POST   /load-shedding/calculate (auth)
GET    /load-shedding

POST   /ai/advisor           (auth)
GET    /predictions/bill     (auth)

GET    /auditor/verifications              (auditor/admin)
PATCH  /auditor/verifications/:type/:id    (auditor/admin — type: bill|energy)
POST   /auditor/recommendations            (auditor/admin)

GET    /admin/users          (admin)
POST   /admin/users          (admin)
PATCH  /admin/users/:id      (admin)
DELETE /admin/users/:id      (admin)
GET    /admin/analytics      (admin)
GET    /admin/audit-logs     (admin)
```

## 11. RBAC Explanation

Enforced via Express middleware (`authenticateUser`, `requireRole`,
`requireAdmin`, `requireAuditorOrAdmin`) — never in the React frontend alone.

- **User** — full CRUD on their own energy records, bills, and appliances.
  Cannot see or modify another user's data (server-side ownership check on
  every mutating request, so changing an `:id` in the URL doesn't work).
- **Auditor** — can view all bills/energy records and change their
  `verificationStatus` (pending/verified/needs_correction) via the dedicated
  `/auditor/verifications` endpoints, and can create recommendations. Cannot
  delete any record and cannot touch user accounts or roles. Every
  verification writes an `AuditLog` entry.
- **Admin** — full system control: user CRUD, role assignment, and the only
  role permitted to `DELETE` anything.

The JWT payload contains only the user id; the current role is re-read from
MongoDB on every request, so a stale or manually-edited token cannot grant
elevated access.

## 12. Deployment Instructions

**Database:** create a free MongoDB Atlas cluster, allow network access from
your hosting provider (or `0.0.0.0/0` for simplicity during grading), and
copy the connection string into `MONGODB_URI`.

**Backend (Render or Railway):**
1. New Web Service → point at `backend/`
2. Build command: `npm install` · Start command: `npm start`
3. Add all variables from `backend/.env.example` in the dashboard
4. Set `FRONTEND_URL` to your deployed Vercel URL (for CORS)
5. Confirm `GET /api/health` returns `{ "success": true, "message": "EcoVolt API is running" }`

**Frontend (Vercel):**
1. New Project → point at `frontend/`
2. Framework preset: Vite
3. Add `VITE_API_URL` = your deployed backend URL + `/api`
4. Add a rewrite so client-side routing works on refresh — `vercel.json`:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```

This project has **not** been deployed by the assistant that generated it —
there is no live URL to share yet. The steps above are what deployment
requires; running them is the next step for whoever runs this project.

## 13. Security Considerations

- Passwords hashed with bcrypt (10 rounds), never stored or returned in plaintext
- JWT with expiration; role re-verified from the DB on every request
- Helmet, CORS restricted to `FRONTEND_URL`, rate limiting on `/api`
- `express-mongo-sanitize` strips `$`/`.` operators from user input
- Centralized error handler never leaks stack traces or internals in production
- `.env` is git-ignored in both `backend/` and `frontend/`; only `.env.example` is committed

## 14. Fallback Behavior

- **AI unavailable** (no key / request fails) → deterministic rule-based
  recommendations, clearly labeled `"source": "rule_based"` in the response.
- **OCR fails or is low-confidence** → manual bill entry is always available;
  OCR is never required.
- **Insufficient bill history** → the predictor still returns a best-effort
  estimate from what's available and says so (`hasSufficientData: false`).
- **Database unreachable** → the server logs a clear connection error and
  exits at boot rather than serving with a broken DB layer.

## 15. What Has and Hasn't Been Verified

Built in a sandboxed environment with **no outbound network access** — so
while every file was written as real, working code (no stubs, no fake data),
the following is what was actually verified vs. not:

**Verified:**
- Every backend file passes `node --check` (syntax) and loads cleanly with
  its real dependency graph (all `require()` paths resolve)
- Every frontend file passes a JSX/TS syntax check
- All pure calculation logic (tariff estimator, bill predictor, solar
  calculator, load-shedding calculator) was unit-tested with real inputs
  and produces sane, internally-consistent output
- Every backend response shape was matched field-for-field against what the
  frontend's Axios service layer actually reads

**Not verified (requires network access this environment doesn't have):**
- `npm install` was not run against the real npm registry
- No live MongoDB Atlas connection was tested
- No live OpenRouter/Gemini API call was tested
- The app has not been started end-to-end (`npm run dev` / `npm start`) or opened in a browser
- Nothing has been deployed

Before submitting, run the app locally end-to-end once (Section 8) to catch
anything only a live run would surface, and add a couple of screenshots.

## 16. Future Improvements

- Real vector database (e.g. FAISS/pgvector) if the retrieval corpus grows
  beyond a single user's history (e.g. a shared Pakistani tariff/appliance
  knowledge base)
- Push/email notifications when a new bill is due
- CSV export for energy records and bills
- Automated tests (Jest/Supertest) run in CI
