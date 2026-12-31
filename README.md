# Campus Issue Tracker (MERN STACK)

A small, production-structured issue and maintenance tracker for campuses or teams. Users report problems (electrical, plumbing, IT, furniture, cleaning), set a priority, move each issue through a status workflow, search and filter the list, and see summary counts on a dashboard.

## Features and Functionality

- **Authentication**: register and log in with email and password. Passwords are hashed with bcrypt. Sessions use a JWT sent in the `Authorization: Bearer <token>` header.
- **Demo workspace**: the "Try the demo workspace" button logs in a shared demo account and seeds sample issues, so reviewers can test without registering.
- **Full CRUD**: create, list, view, update (details or status), and delete issues. Users can change only issues they reported; admins can change any issue.
- **Status workflow**: `open → in_progress → resolved → closed`, with reopen paths. Invalid moves are rejected by the server (HTTP 422) and hidden in the UI.
- **Search and filtering**: free-text search over title and description, plus filters for status, priority, and category. Search is debounced on the client.
- **Pagination**: server-side, with page and limit parameters.
- **Dashboard metrics**: total, unresolved, resolved, and critical counts, computed with MongoDB aggregation.
- **Validation**: Zod schemas on every request body, query, and auth input. Field-level errors are returned to the UI.
- **UI states**: loading, empty, and error states (with retry) on every data view.

## Technologies Used

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose ODM |
| Backend | Node.js, Express 4 |
| Auth | JSON Web Tokens (`jsonwebtoken`), bcrypt (`bcryptjs`) |
| Validation | Zod |
| Security | Helmet (secure headers), CORS allow-list, JSON body size limit |
| Frontend | React 18, Vite, React Router |
| Testing | Vitest, Supertest, mongodb-memory-server |

## Application Architecture

### Folder layout

```
issue-tracker/
├── README.md
├── .gitignore
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── server.js            # Entry point: connects to MongoDB, starts HTTP server
│   │   ├── app.js               # Express app: middleware and route mounting (no listen)
│   │   ├── config/
│   │   │   ├── env.js           # Reads and validates environment variables
│   │   │   └── db.js            # MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js          # User schema (password hash hidden by default)
│   │   │   └── Issue.js         # Issue schema, enums, and status workflow table
│   │   ├── validators/
│   │   │   ├── authValidator.js # Zod schemas for register and login
│   │   │   └── issueValidator.js# Zod schemas for create, update, and list query
│   │   ├── middleware/
│   │   │   ├── auth.js          # requireAuth: verifies the JWT and loads req.user
│   │   │   ├── validate.js      # Runs a Zod schema on body, query, or params
│   │   │   └── errorHandler.js  # notFound + centralized JSON error responses
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── issueController.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── issueRoutes.js
│   │   └── utils/
│   │       ├── AppError.js      # Error class carrying an HTTP status
│   │       ├── asyncHandler.js  # Forwards async errors to the error handler
│   │       └── demoSeed.js      # Sample data for the demo workspace
│   └── tests/
│       └── issues.test.js       # API tests against an in-memory MongoDB
└── client/
    ├── .env.example
    ├── package.json
    ├── vite.config.js           # Dev server and /api proxy
    ├── index.html
    └── src/
        ├── main.jsx             # React root: router + auth provider
        ├── App.jsx              # Route table and auth guard
        ├── index.css
        ├── api/client.js        # fetch wrapper and typed API helpers
        ├── context/AuthContext.jsx  # Session state (token, user, login, logout)
        ├── components/          # Navbar, StatsBar, IssueFilters, IssueTable,
        │                        # IssueForm, StatusBadge, StateMessage
        ├── pages/               # AuthPage (login/register), DashboardPage
        └── utils/               # constants (labels, workflow), validation
```

### Data flow

1. The user acts in a React component (for example, submits the issue form).
2. The component calls a helper in `api/client.js`, which sends JSON with the bearer token to `/api/...`. In development, the Vite proxy forwards `/api` to Express.
3. Express runs `helmet`, CORS, and the JSON parser, then the route.
4. `requireAuth` verifies the token and loads the user.
5. `validate(schema)` checks and normalizes the input. Invalid input stops here with HTTP 400 and field details.
6. The controller applies business rules (ownership, status workflow) and calls Mongoose.
7. The response is JSON. Any thrown error goes to `errorHandler`, which returns `{ success: false, error: { message, details } }`.
8. The component updates state, and the UI shows the loading, empty, or error state accordingly.

## Setup and Installation

**Prerequisites:** Node.js 20.19+ and npm. For the database, use either a local MongoDB 6+ install or Docker (`docker run -d -p 27017:27017 mongo:7`). Alternatively, use a MongoDB Atlas connection string.

```bash
# 1. Backend
cd issue-tracker/server
cp .env.example .env          # then edit JWT_SECRET to a long random value
npm install

# 2. Frontend
cd ../client
cp .env.example .env
npm install
```

## Running the Application

Open two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev          # or: npm start
```

```bash
# Terminal 2: UI on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173. Either register an account, or click **Try the demo workspace**.

**Run the automated tests** (from `server/`):

```bash
npm test
```

The first run downloads a MongoDB binary for `mongodb-memory-server`, so it may take a minute. Later runs are fast and do not need a running MongoDB.

**Production build of the client:** `npm run build` in `client/` creates `client/dist/`. Set `VITE_API_BASE_URL` to the deployed API URL before building, and set `CLIENT_ORIGIN` on the server to the deployed UI origin.

### API reference

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account, returns token and user |
| POST | `/api/auth/login` | No | Log in, returns token and user |
| POST | `/api/auth/demo` | No | Log in to the demo workspace (seeds data on first use) |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/issues` | Yes | List with `status`, `priority`, `category`, `q`, `page`, `limit` |
| GET | `/api/issues/stats` | Yes | Summary counts |
| POST | `/api/issues` | Yes | Create an issue |
| GET | `/api/issues/:id` | Yes | Get one issue |
| PATCH | `/api/issues/:id` | Yes (owner or admin) | Update fields or status |
| DELETE | `/api/issues/:id` | Yes (owner or admin) | Delete an issue |
| GET | `/api/health` | No | Liveness check |

## Screenshots and Demo

- **Screenshot placeholders** (replace with real images before submission):
  - `docs/screenshots/01-login.png`: login screen
  - `docs/screenshots/02-dashboard.png`: dashboard with stats, filters, and table
  - `docs/screenshots/03-workflow.png`: status dropdown showing allowed transitions
  - `docs/screenshots/04-validation.png`: form with field-level errors
- **Demo recording placeholder:** `[Add link to 60–90 second screen recording here]`. Suggested flow: demo login → create an issue → filter by priority → move it through the workflow → show the rejected invalid transition → delete it.

## AI Development Experience (Code0)

Complete one entry per activity. Keep each entry short and specific.

### Activity 1: [Activity name, e.g. "Designing the status workflow"]
- **Activity:** [What you asked the AI to do]
- **How Code0 Helped:** [What it produced or suggested]
- **Independent Verification:** [How you checked it: tests run, manual steps, docs read]
- **Final Outcome:** [What you kept, changed, or rejected, and why]

### Activity 2: [Activity name, e.g. "Writing the API tests"]
- **Activity:** [ ]
- **How Code0 Helped:** [ ]
- **Independent Verification:** [ ]
- **Final Outcome:** [ ]

### Activity 3: [Activity name, e.g. "Zod validation schemas"]
- **Activity:** [ ]
- **How Code0 Helped:** [ ]
- **Independent Verification:** [ ]
- **Final Outcome:** [ ]

### Activity 4: [Activity name, e.g. "Auth context and protected routes"]
- **Activity:** [ ]
- **How Code0 Helped:** [ ]
- **Independent Verification:** [ ]
- **Final Outcome:** [ ]

## Known Limitations

- **No rate limiting on auth endpoints.** Brute-force attacks on login are not throttled. Add `express-rate-limit` before production use.
- **JWT stored in `localStorage`.** This is simple but exposed to XSS. An httpOnly cookie is safer for production.
- **No email verification or password reset.**
- **Roles are minimal.** Only `user` and `admin` exist, and there is no UI to assign roles. Admins must be set in the database.
- **Shared demo account.** Anyone who clicks the demo button sees and can edit the same demo data.
- **Search uses regex, not a text index.** This is fine for small datasets but does not scale. Switch to a `$text` index or Atlas Search for larger collections.
- **No real-time updates.** Other users' changes appear only after a refresh or a new action.
- **No attachments, comments, or assignees.** These are natural next features.
- **Login does not add a constant-time dummy comparison** for unknown emails, so response timing can reveal whether an email is registered.
- **Tests cover the core API only.** The React UI has no automated tests yet.
"# Campus-ISSUE-Tracker" 
