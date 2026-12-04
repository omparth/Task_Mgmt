# TaskFlow — MERN Stack Task Management System

A practical, role-based Task Management System built with MongoDB, Express.js, React.js (Vite + Tailwind CSS), and Node.js. Admins can create, assign, edit, and delete tasks while tracking organization-wide progress. Employees can view their assigned tasks and update task statuses.

---

## Features

- **Authentication & Security**: User registration (Employee role), login, JWT authentication, and `bcryptjs` password hashing.
- **Role-Based Access Control (Admin & Employee)**:
  - **Admin**: Create, view, edit, delete, and assign tasks to employees; set priorities (`LOW`, `MEDIUM`, `HIGH`), statuses (`PENDING`, `IN_PROGRESS`, `COMPLETED`), and due dates; filter tasks by employee.
  - **Employee**: View assigned tasks only, view task details, and update task status (`PENDING`, `IN_PROGRESS`, `COMPLETED`).
- **Database-Backed Dashboards**: Real-time statistics (Total, Pending, In Progress, Completed) queried directly from MongoDB.
- **Search, Filtering & Pagination**: Backend-driven search by task title, filters by status, priority, and assigned employee (Admin only), plus pagination.
- **Responsive UI**: Clean dashboard layout with collapsible mobile sidebar, white cards, and responsive tables.
- **API Collection**: Ready-to-import Postman collection and environment in `postman/`.

---

## Technology Stack

### Frontend
- React.js (JavaScript)
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Context API

### Backend
- Node.js
- Express.js (JavaScript)
- MongoDB & Mongoose
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- `express-validator`
- `dotenv` & `cors`

---

## Folder Structure

```text
task_Mgmt/
├── client/
│   ├── src/
│   │   ├── components/     # Reusable UI components & route guards
│   │   ├── context/        # AuthContext for session state
│   │   ├── layouts/        # Responsive sidebar + navbar layout
│   │   ├── pages/          # Login, Register, Dashboards, Task CRUD & List
│   │   ├── services/       # Centralized Axios instance & API modules
│   │   ├── utils/          # Formatting and error helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Route handlers
│   ├── middleware/         # JWT auth, RBAC, validation, error handling
│   ├── models/             # User and Task Mongoose schemas
│   ├── routes/             # Express API routers
│   ├── scripts/            # Initial Admin seed script
│   ├── validators/         # express-validator rules
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
├── postman/
│   ├── Task_Management_System.postman_collection.json
│   └── Task_Management_System.postman_environment.json
├── DEVELOPMENT_PLAN.md
├── README.md
├── render.yaml
└── .gitignore
```

---

## Installation Steps

### Prerequisites
- Node.js (v18+ recommended)
- npm
- MongoDB Atlas account (or local MongoDB server for development)

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd task_Mgmt
```

### 2. Install Backend Dependencies
```bash
cd server
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../client
npm install
```

---

## Environment Variables

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/task_management?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=System Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=AdminPassword123!
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## MongoDB Atlas Configuration

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` when deploying to Render).
4. Click **Connect → Drivers** to copy your connection string and set it as `MONGODB_URI` in `server/.env` (never commit `.env` or credentials to Git).

---

## Admin Account Setup

Public registration (`POST /api/auth/register`) always creates `EMPLOYEE` accounts. To create the initial `ADMIN` account, configure `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env` and run:

```bash
cd server
npm run seed:admin
```

---

## Running the Application Locally

### Run Backend
```bash
cd server
npm run dev
```
The API server starts on `http://localhost:5000`.

### Run Frontend
```bash
cd client
npm run dev
```
The React app starts on `http://localhost:5173`.

---

## API Endpoint Overview

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new Employee account |
| `POST` | `/api/auth/login` | Public | Login and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Get current authenticated user |

### Dashboard
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/stats` | Authenticated | Task counts (`total`, `pending`, `inProgress`, `completed`) |

### Tasks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/tasks` | Admin | Create and assign a task |
| `GET` | `/api/tasks` | Authenticated | List tasks with `search`, `status`, `priority`, `assignedTo` (Admin), `page`, `limit` |
| `GET` | `/api/tasks/:id` | Admin / Assigned Employee | Get single task details |
| `PUT` | `/api/tasks/:id` | Admin | Edit task details |
| `PATCH` | `/api/tasks/:id/status` | Admin / Assigned Employee | Update task status |
| `DELETE` | `/api/tasks/:id` | Admin | Delete a task |

### Users & Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/users/employees` | Admin | List all employees |
| `GET` | `/api/health` | Public | Server health check |

---

## Application Architecture

1. **Client (`client/`)**: A React single-page application using `AuthContext` for JWT session management and `ProtectedRoute` for role-based navigation. A centralized Axios instance (`src/services/api.js`) attaches `Authorization: Bearer <token>` to outgoing requests and clears expired sessions on `401` responses.
2. **Server (`server/`)**: An Express REST API layered cleanly into routes, `express-validator` schemas, authentication/RBAC middleware (`protect`, `authorize`), controllers, and Mongoose models (`User`, `Task`).
3. **Database (MongoDB)**: Stores `users` (with `bcryptjs` hashed passwords) and `tasks` (referencing `User` via `assignedTo` and `createdBy`), indexed on `assignedTo`, `status`, `priority`, and `title`.

---

## Deployment Instructions

### 1. Push Repository to GitHub
Initialize Git (if not already initialized) and push the project to GitHub. Ensure `.env` files remain excluded via `.gitignore`.

### 2. Deploy Backend on Render
1. Create a new **Web Service** on Render connected to your GitHub repository (or use the included `render.yaml` Blueprint).
2. Set **Root Directory** to `server`.
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=<your-vercel-frontend-url>` (e.g., `https://your-app.vercel.app`)
   - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (for seeding)
5. After deploy, open the Render **Shell** once and run `npm run seed:admin` to create the initial Admin user in MongoDB Atlas.

### 3. Deploy Frontend on Vercel
1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `client`.
3. Vercel automatically detects Vite (`npm run build`, output directory `dist`) and uses `client/vercel.json` for SPA route rewrites.
4. Set environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
5. Deploy, then verify `CLIENT_URL` on Render matches your live Vercel domain.
