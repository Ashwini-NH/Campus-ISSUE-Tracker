# Campus Issue Tracker

A full-stack MERN application designed to help campuses and organisations report, manage, and track maintenance issues through a centralised platform.

Campus Issue Tracker allows users to submit issues, monitor their progress, manage priorities, and view issue statistics through an interactive dashboard.

## Features

### Authentication and User Management
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- Role-based permissions for users and administrators.

### Issue Management
- Create, view, update, and delete issues.
- Report campus maintenance problems.
- Manage issue categories and priorities.
- Update issue details and status.
- Users can manage their own reported issues; administrators can manage all issues.

### Issue Tracking
- Issue status workflow: Open → In Progress → Resolved → Closed.
- Support for reopening issues through permitted transitions.
- Search issues by title and description.
- Filter by status, priority, and category.
- Server-side pagination.

### Dashboard
- Total issues.
- Unresolved issues.
- Resolved issues.
- Critical issues.
- Interactive issue management interface.

### Additional Features
- Demo workspace with sample data.
- Form validation using Zod.
- Centralised error handling.
- Loading, empty, and error states.
- API security middleware.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Input validation |
| Vite | Frontend development and build |
| Vitest | Backend testing |
| Supertest | API testing |
| Helmet | Security headers |

## Application Architecture

The application follows a client-server architecture.

```text
Campus-ISSUE-Tracker/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   └── package.json
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

### How the Application Works

1. Users interact with the React frontend.
2. The frontend sends API requests to the Express backend.
3. JWT middleware verifies authenticated requests.
4. Zod validates incoming request data.
5. Controllers process business logic.
6. Mongoose communicates with MongoDB.
7. The backend returns JSON responses to the frontend.
8. React updates the interface based on the API response.

## Installation and Setup

### Prerequisites

- Node.js 18.12.0 or later.
- npm.
- MongoDB installed locally or a MongoDB Atlas account.
- Visual Studio Code.

### 1. Clone the Repository

```bash
git clone https://github.com/Ashwini-NH/Campus-ISSUE-Tracker.git
cd Campus-ISSUE-Tracker
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file in the server directory using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/issue_tracker
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
```

Use your own secure JWT secret and database connection string.

Never commit your actual `.env` file to GitHub.

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd client
npm install
```

Create a `.env` file in the client directory using `.env.example` as a reference.

Configure the frontend API URL:

```env
VITE_API_BASE_URL=/api
```

The Vite development proxy forwards API requests to the backend at `http://127.0.0.1:5000`.

## Running the Application

### Start the Backend

From the server directory:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### Start the Frontend

From the client directory, open another terminal:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

Open the frontend URL in your browser.

You can register a new account or use the demo workspace.

## API Documentation

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/demo` | Access demo workspace |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/issues` | Retrieve issues |
| GET | `/api/issues/stats` | Get dashboard statistics |
| POST | `/api/issues` | Create an issue |
| GET | `/api/issues/:id` | Get issue details |
| PATCH | `/api/issues/:id` | Update an issue |
| DELETE | `/api/issues/:id` | Delete an issue |
| GET | `/api/health` | Check API health |

Protected endpoints require a valid JWT bearer token.

## Screenshots

### Login Page

![Login](docs/screenshots/01-login.png)

### Registration Page

![Register](docs/screenshots/02-register.png)

### Dashboard

![Dashboard](docs/screenshots/03-dashboard.png)

### Create Issue

![Create Issue](docs/screenshots/04-create-issue.png)

### Issue Management

![Issue Management](docs/screenshots/05-issue-management.png)

## Testing

Backend tests are implemented using Vitest and Supertest.

### Run Backend Tests

```bash
cd server
npm test
```

**Result:** Passed.

### Run Frontend Production Build

```bash
cd client
npm run build
```

**Result:** Passed.

## AI Development Experience – Code0

The following activities are planned to review and improve the Campus Issue Tracker using the Code0 VS Code extension. Each activity should be completed and independently verified before submission.

### Activity 1: Backend Input Validation Review

- **Task:** Review backend input validation for authentication and issue management.
- **How Code0 Helps:** Identify missing validation rules, incorrect inputs, and edge cases.
- **Independent Verification:** Run backend API tests and verify validation responses.
- **Expected Outcome:** Improved input validation and data integrity.

### Activity 2: API Error Handling Improvement

- **Task:** Review backend API error handling.
- **How Code0 Helps:** Identify inconsistencies and suggest improvements to error responses.
- **Independent Verification:** Test invalid requests and check API responses.
- **Expected Outcome:** More consistent and understandable API error handling.

### Activity 3: Frontend Form Validation Review

- **Task:** Review registration, login, and issue creation forms.
- **How Code0 Helps:** Identify missing validation and improve user feedback.
- **Independent Verification:** Test forms using valid and invalid inputs.
- **Expected Outcome:** Better form usability and validation feedback.

## Demo Video

**Application demonstration:** [Add your demo video link here]

The demonstration should cover:

1. User registration and login.
2. Dashboard overview.
3. Issue creation.
4. Searching and filtering issues.
5. Updating issue status.
6. Issue deletion.

## Known Limitations

- Authentication endpoints do not currently have rate limiting.
- JWT tokens are stored in localStorage.
- Email verification and password reset are not implemented.
- The shared demo workspace uses common demo data.
- Search currently uses regular expressions.
- Real-time updates are not implemented.
- Attachments, comments, and issue assignments are not currently supported.
- Automated frontend tests are not currently included.

## Future Improvements

- Add email verification and password recovery.
- Implement real-time issue notifications.
- Add file attachments and comments.
- Introduce advanced role and permission management.
- Add frontend automated testing.
- Improve search performance for larger datasets.

## Author

**Ashwini Ningappa Hittalamani**

GitHub: [Ashwini-NH](https://github.com/Ashwini-NH)

Project Repository: [Campus Issue Tracker](https://github.com/Ashwini-NH/Campus-ISSUE-Tracker)

---

*Developed as a full-stack MERN stack project.*