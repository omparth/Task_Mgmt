# Development Plan — MERN Stack Task Management System

## 1. Overview
A practical, role-based Task Management System built with MongoDB, Express.js, React.js (Vite + Tailwind CSS), and Node.js. It supports two user roles (`ADMIN` and `EMPLOYEE`), JWT authentication, role-based task management, live database dashboard statistics, and backend-driven search, filtering, and pagination.

---

## 2. Project Folder Structure

```text
task_Mgmt/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── TaskDetailModal.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── CreateTask.jsx
│   │   │   ├── EditTask.jsx
│   │   │   ├── EmployeeDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── TaskList.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── dashboardService.js
│   │   │   ├── taskService.js
│   │   │   └── userService.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   └── taskValidator.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
│
├── postman/
│   ├── Task_Management_System.postman_collection.json
│   └── Task_Management_System.postman_environment.json
├── .gitignore
├── DEVELOPMENT_PLAN.md
├── README.md
└── render.yaml
```

---

## 3. Database Schema (MongoDB / Mongoose)

### `User` Collection
| Field | Type | Constraints / Notes |
|---|---|---|
| `name` | String | Required, trimmed, 2–100 chars |
| `email` | String | Required, unique, lowercase, trimmed |
| `password` | String | Required, min 6 chars, `select: false`, hashed via `bcryptjs` |
| `role` | String | Enum `['ADMIN', 'EMPLOYEE']`, default `'EMPLOYEE'` |
| `createdAt` | Date | Default `Date.now` |

### `Task` Collection
| Field | Type | Constraints / Notes |
|---|---|---|
| `title` | String | Required, trimmed, max 200 chars |
| `description` | String | Trimmed, default `''`, max 2000 chars |
| `assignedTo` | ObjectId (`User`) | Required, reference to `User` |
| `createdBy` | ObjectId (`User`) | Required, reference to `User` |
| `priority` | String | Enum `['LOW', 'MEDIUM', 'HIGH']`, default `'MEDIUM'` |
| `status` | String | Enum `['PENDING', 'IN_PROGRESS', 'COMPLETED']`, default `'PENDING'` |
| `dueDate` | Date | Required |
| `createdAt` | Date | Auto-generated (`timestamps: true`) |
| `updatedAt` | Date | Auto-generated (`timestamps: true`) |

---

## 4. Backend API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Public. Registers a new `EMPLOYEE` user (ignores any role in payload). Returns JWT + safe user object.
- `POST /api/auth/login` — Public. Authenticates email/password. Returns JWT + safe user object.
- `GET /api/auth/me` — Protected (`ADMIN`, `EMPLOYEE`). Returns current authenticated user profile.

### Dashboard (`/api/dashboard`)
- `GET /api/dashboard/stats` — Protected (`ADMIN`, `EMPLOYEE`). Returns `{ total, pending, inProgress, completed }` computed via MongoDB queries (all tasks for `ADMIN`, assigned tasks only for `EMPLOYEE`).

### Tasks (`/api/tasks`)
- `POST /api/tasks` — Protected (`ADMIN` only). Creates a task assigned to an employee.
- `GET /api/tasks` — Protected (`ADMIN`, `EMPLOYEE`). Supports `search`, `status`, `priority`, `assignedTo` (Admin only), `page`, `limit`. Employees automatically receive only tasks assigned to them. Returns `{ tasks, currentPage, totalPages, totalRecords }`.
- `GET /api/tasks/:id` — Protected (`ADMIN`, `EMPLOYEE`). Returns task details. Employees can only view tasks assigned to them.
- `PUT /api/tasks/:id` — Protected (`ADMIN` only). Updates task title, description, assignee, priority, status, and dueDate.
- `PATCH /api/tasks/:id/status` — Protected (`ADMIN`, `EMPLOYEE`). Updates task status. Employees can only update tasks assigned to them.
- `DELETE /api/tasks/:id` — Protected (`ADMIN` only). Deletes a task.

### Users (`/api/users`)
- `GET /api/users/employees` — Protected (`ADMIN` only). Returns all users with `role: 'EMPLOYEE'` (id, name, email, role, createdAt) for task assignment dropdowns and filtering.

### Health (`/api/health`)
- `GET /api/health` — Public. Returns `{ status: 'ok' }`.

---

## 5. Authentication & Authorization Flow
1. **Registration**: Client submits `name`, `email`, `password` (after confirming password match on frontend). Backend validates input with `express-validator`, checks email uniqueness, hashes password in Mongoose `pre('save')` using `bcryptjs`, saves user with hardcoded `role: 'EMPLOYEE'`, and returns a signed JWT (`JWT_SECRET`, `JWT_EXPIRES_IN`).
2. **Admin Provisioning**: `server/scripts/seedAdmin.js` reads `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` from `.env` and creates or verifies the initial `ADMIN` user. Public registration can never create an `ADMIN`.
3. **Login**: Client submits `email` and `password`. Backend fetches user with `+password`, verifies hash via `bcrypt.compare`, and returns signed JWT + user info (without password).
4. **Request Authentication (`protect`)**: Reads `Authorization: Bearer <token>`, verifies JWT, loads user from MongoDB (excluding password), attaches `req.user`, or responds `401`.
5. **Role Authorization (`authorize(...roles)`)**: Checks `req.user.role` against allowed roles and responds `403` if unauthorized.
6. **Frontend Protection**: `AuthContext` persists the JWT in `localStorage` to maintain login across refreshes and verifies the token on startup via `GET /api/auth/me`. `ProtectedRoute` redirects unauthenticated users to `/login` and redirects mismatched roles to their respective dashboards. Axios intercepts `401` responses to clear stale sessions and redirect to `/login`.

---

## 6. Frontend Pages & Components

### Pages
1. **Login (`/login`)**: Email/password login form with validation, loading state, and error feedback.
2. **Register (`/register`)**: Name, email, password, confirm password form (client-side match validation + backend validation).
3. **Admin Dashboard (`/admin/dashboard`)**: Displays 4 database-backed stat cards (Total, Pending, In Progress, Completed) + quick action links and recent tasks overview.
4. **Employee Dashboard (`/employee/dashboard`)**: Displays 4 database-backed stat cards for assigned tasks + quick link to My Tasks / recent assigned tasks.
5. **Task List (`/tasks`)**: Shared role-aware page showing search bar, status filter, priority filter, employee filter (Admin only), paginated task table, inline status update, view details modal, and Admin actions (Create, Edit, Delete with confirmation).
6. **Create Task (`/tasks/create`)**: Admin-only page using `TaskForm` to create and assign a task.
7. **Edit Task (`/tasks/edit/:id`)**: Admin-only page fetching existing task data and updating via `TaskForm`.

### Reusable Components & Layout
- `DashboardLayout`: Responsive sidebar + top navbar + role-based navigation links.
- `ProtectedRoute`: Auth and role guard for routes.
- `StatCard`: Clean metric card for dashboards.
- `StatusBadge`: Consistent status and priority pill badges.
- `TaskForm`: Shared create/edit task form with validation and employee selector.
- `TaskDetailModal`: Modal displaying full task information.
- `ConfirmModal`: Confirmation dialog before deleting a task.
- `Pagination`: Previous/Next and page number controls.

---

## 7. Role-Based Functionality
- **Admin**:
  - Views system-wide task statistics.
  - Views all tasks, searches by title, filters by status, priority, and assigned employee.
  - Creates, edits, deletes, and assigns tasks to employees; sets priority, due date, and status.
- **Employee**:
  - Views statistics only for their assigned tasks.
  - Views only their assigned tasks with search, status filter, priority filter, and pagination.
  - Views task details and updates status (`PENDING`, `IN_PROGRESS`, `COMPLETED`) of their own assigned tasks.
  - Blocked on both UI and backend from creating, editing details, deleting, reassigning, or viewing unassigned tasks.

---

## 8. Search, Filtering & Pagination Approach
- All query parameters (`search`, `status`, `priority`, `assignedTo`, `page`, `limit`) are passed from React to `GET /api/tasks`.
- Backend builds a single Mongoose query object:
  - Always enforces `{ assignedTo: req.user._id }` when `req.user.role === 'EMPLOYEE'`.
  - Applies `title: { $regex: escapedSearch, $options: 'i' }` when `search` is present.
  - Applies `status`, `priority`, and (for Admin) `assignedTo` when provided.
- Executes `Task.find(filter)` with `.populate()`, `.sort({ createdAt: -1 })`, `.skip((page - 1) * limit)`, `.limit(limit)` alongside `Task.countDocuments(filter)`.
- Returns `{ tasks, currentPage, totalPages, totalRecords }`.
- Frontend resets `page` to `1` whenever search or filter values change, and debounces search input cleanly (or submits immediately on change/enter).

---

## 9. Testing Strategy
1. **Backend API & Integration Verification**:
   - Run Express server connected to MongoDB.
   - Test registration (confirms role is always `EMPLOYEE`, password is hashed in DB, password never returned), admin seed script, and login.
   - Test RBAC: Employee blocked (`403`) from `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`, `GET /api/users/employees`, and accessing another employee's task.
   - Test unauthenticated (`401`) and invalid payload (`400`) responses.
   - Test task CRUD, status updates, combined search + status + priority + employee filters, pagination metadata, and dashboard stats accuracy.
2. **Frontend Build & End-to-End Verification**:
   - Verify Vite production build (`npm run build`) completes with zero errors.
   - Verify full UI flows in a real browser (login as Admin & Employee, dashboard stats, create/edit/delete tasks, search/filter/pagination, status updates, mobile responsive layout).

---

## 10. Deployment Strategy
- **Database (MongoDB Atlas)**: Provision cluster, configure network access and database user, store `MONGODB_URI` in environment variables.
- **Backend (Render)**: Deploy `server/` as a Web Service (`npm install`, `npm start`), configure `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, and run `node scripts/seedAdmin.js` once against Atlas. Configure CORS to allow `CLIENT_URL`.
- **Frontend (Vercel)**: Deploy `client/` (`npm run build`, output `dist`), set `VITE_API_URL` to the Render backend `/api` URL, and include `vercel.json` rewrite rules for React Router SPA fallback.

---

## 11. Development Phases & Time Estimates

| Phase | Description | Estimated Time | Status |
|---|---|---|---|
| Phase 1 | Workspace inspection and development plan | 0.5 hr | Completed |
| Phase 2 | Project setup and MongoDB connection | 0.5 hr | Completed |
| Phase 3 | Database models (`User`, `Task`) | 0.5 hr | Completed |
| Phase 4 | Authentication, authorization & admin seed script | 1.5 hrs | Completed |
| Phase 5 | Task APIs & employee listing API | 1.5 hrs | Completed |
| Phase 6 | Dashboard statistics API | 0.5 hr | Completed |
| Phase 7 | Search, filters & pagination backend logic | 1.0 hr | Completed |
| Phase 8 | Frontend UI (layout, pages, components, Tailwind) | 3.0 hrs | Completed |
| Phase 9 | Frontend-backend integration & AuthContext | 2.0 hrs | Completed |
| Phase 10 | End-to-end testing, API verification & bug fixing | 2.0 hrs | Completed (API verified; Chrome DevTools unavailable for live UI) |
| Phase 11 | Postman collection & environment | 0.5 hr | Completed |
| Phase 12 | README and deployment preparation (`render.yaml`, `vercel.json`) | 1.0 hr | Completed |
| Phase 13 | Live deployment readiness & final verification | 0.5 hr | Ready for Manual Deployment (Atlas/Render/Vercel credentials needed) |
| **Total** | | **15.0 hrs** | |
