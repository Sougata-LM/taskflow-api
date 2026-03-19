# ⚡ TaskFlow API — Backend Developer Intern Assignment

A production-grade **Scalable REST API** with JWT Authentication, Role-Based Access Control, and full Task CRUD — built with Node.js, Express, and PostgreSQL. Includes a React frontend, Swagger docs, Docker support, and more.

---

## 🏗 Tech Stack

| Layer      | Technology                                 |
|------------|--------------------------------------------|
| Runtime    | Node.js 20                                 |
| Framework  | Express.js 4                               |
| Database   | PostgreSQL 16 (pg driver)                  |
| Auth       | JWT (access + refresh token rotation)      |
| Hashing    | bcryptjs (salt rounds: 12)                 |
| Validation | express-validator                          |
| Docs       | Swagger UI (OpenAPI 3.0)                   |
| Logging    | Winston                                    |
| Security   | helmet, cors, express-rate-limit           |
| Frontend   | React 18 + Vite + React Router v6          |
| Container  | Docker + Docker Compose                    |

---

## 📁 Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Express entry point
│   │   ├── config/
│   │   │   ├── db.js               # PostgreSQL pool
│   │   │   ├── migrate.js          # DB migration script
│   │   │   └── swagger.js          # OpenAPI config
│   │   ├── controllers/
│   │   │   ├── auth.controller.js  # Register, login, refresh, logout, me
│   │   │   ├── task.controller.js  # CRUD for tasks
│   │   │   └── admin.controller.js # User management (admin only)
│   │   ├── middleware/
│   │   │   ├── auth.js             # JWT verification + RBAC
│   │   │   ├── validate.js         # express-validator error handler
│   │   │   └── errorHandler.js     # Global error + 404 handler
│   │   ├── models/
│   │   │   ├── user.model.js       # User DB queries
│   │   │   └── task.model.js       # Task DB queries
│   │   ├── routes/
│   │   │   ├── auth.routes.js      # /api/v1/auth/*
│   │   │   ├── task.routes.js      # /api/v1/tasks/*
│   │   │   └── admin.routes.js     # /api/v1/admin/*
│   │   ├── validators/
│   │   │   ├── auth.validator.js
│   │   │   └── task.validator.js
│   │   └── utils/
│   │       ├── jwt.js              # Token generation/verification
│   │       ├── response.js         # Standardized response helpers
│   │       └── logger.js           # Winston logger
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── context/AuthContext.jsx # Global auth state + auto-refresh
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── DashboardPage.jsx   # CRUD + admin panel
│   │   ├── utils/api.js            # Axios + JWT interceptors
│   │   ├── App.jsx                 # Router + protected routes
│   │   └── styles.css              # Full design system
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
└── docker-compose.yml
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Clone & configure backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials and JWT secrets
npm install
```

### 2. Run database migration

```bash
npm run migrate
```

### 3. Start backend

```bash
npm run dev
# API running at http://localhost:5000
# Swagger docs at http://localhost:5000/api-docs
```

### 4. Start frontend

```bash
cd ../frontend
npm install
npm run dev
# UI at http://localhost:3000
```

---

## 🐳 Docker (One Command)

```bash
docker-compose up --build
```

- **Frontend:** http://localhost:3000
- **API:**      http://localhost:5000
- **Swagger:**  http://localhost:5000/api-docs

---

## 📖 API Reference

Base URL: `http://localhost:5000/api/v1`

### Auth Endpoints

| Method | Endpoint         | Auth | Description              |
|--------|-----------------|------|--------------------------|
| POST   | /auth/register  | ❌   | Register new user        |
| POST   | /auth/login     | ❌   | Login, get tokens        |
| POST   | /auth/refresh   | ❌   | Rotate access token      |
| POST   | /auth/logout    | ✅   | Invalidate refresh token |
| GET    | /auth/me        | ✅   | Get current user         |

### Task Endpoints

| Method | Endpoint      | Auth | Roles      | Description              |
|--------|--------------|------|------------|--------------------------|
| GET    | /tasks        | ✅   | user/admin | List tasks (paginated)   |
| POST   | /tasks        | ✅   | user/admin | Create task              |
| GET    | /tasks/:id    | ✅   | user/admin | Get one task             |
| PUT    | /tasks/:id    | ✅   | user/admin | Update task              |
| DELETE | /tasks/:id    | ✅   | user/admin | Delete task              |

### Admin Endpoints

| Method | Endpoint                    | Roles | Description          |
|--------|-----------------------------|-------|----------------------|
| GET    | /admin/users                | admin | List all users       |
| PATCH  | /admin/users/:id/status     | admin | Toggle active status |
| PATCH  | /admin/users/:id/role       | admin | Change user role     |
| DELETE | /admin/users/:id            | admin | Delete user          |

### Query Parameters (Tasks)
- `page` — page number (default: 1)
- `limit` — items per page (default: 20, max: 100)
- `status` — filter: `pending | in_progress | completed | cancelled`
- `priority` — filter: `low | medium | high`

---

## 🗄 Database Schema

```sql
users (
  id UUID PK,
  name VARCHAR(100),
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  role VARCHAR(20) CHECK IN ('user','admin'),
  is_active BOOLEAN,
  created_at, updated_at TIMESTAMPTZ
)

refresh_tokens (
  id UUID PK,
  user_id UUID FK → users,
  token VARCHAR(512),
  expires_at TIMESTAMPTZ
)

tasks (
  id UUID PK,
  title VARCHAR(200),
  description TEXT,
  status CHECK IN ('pending','in_progress','completed','cancelled'),
  priority CHECK IN ('low','medium','high'),
  due_date DATE,
  owner_id UUID FK → users,
  created_at, updated_at TIMESTAMPTZ
)
```

---

## 🔒 Security Practices

- **Password hashing** — bcryptjs with 12 salt rounds
- **JWT rotation** — refresh tokens stored in DB, invalidated on logout
- **Rate limiting** — 100 req/15min globally, 10 req/15min on auth endpoints
- **Helmet** — sets security HTTP headers (CSP, HSTS, etc.)
- **Input validation** — express-validator on all user input
- **Input sanitization** — trim, normalizeEmail on all string fields
- **SQL injection prevention** — parameterized queries via pg driver
- **CORS** — allowlist-based origin restriction
- **Body size limit** — 10kb max request body

---

## 📈 Scalability Notes

### Horizontal Scaling
- Stateless API design — any number of instances can run behind a **load balancer** (e.g., NGINX, AWS ALB)
- JWT auth doesn't require sticky sessions — works across all instances
- Refresh tokens stored in PostgreSQL (can be migrated to Redis for distributed invalidation)

### Caching Strategy (Redis — optional, wired in Docker)
- Cache `GET /tasks` responses per user with TTL 60s
- Invalidate on POST/PUT/DELETE
- Cache JWT blacklist for logged-out tokens until expiry

### Database Scaling
- PostgreSQL connection pooling (max 20 connections per instance)
- Read replica support via environment variable for SELECT queries
- Indexed: `tasks.owner_id`, `tasks.status`, `users.email`, `refresh_tokens.user_id`

### Microservices Path
Current monolith is structured for easy extraction:
- `auth` → Auth Service (separate DB + JWT issuer)
- `tasks` → Task Service
- `admin` → Admin Service
- Add an API Gateway (Kong / NGINX) to route between services

### Deployment Readiness
- ✅ Dockerized (multi-stage builds, non-root user)
- ✅ Environment-based config (12-factor app)
- ✅ Health check endpoint `/health`
- ✅ Structured logging (Winston, file + console)
- ✅ Graceful error handling with proper HTTP status codes

---

## 📚 API Docs

Interactive Swagger UI: **http://localhost:5000/api-docs**

Raw OpenAPI JSON: **http://localhost:5000/api-docs.json**

---

## 🧪 Testing the API (curl examples)

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"Password1"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"Password1"}'

# Create task (replace TOKEN)
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My first task","priority":"high"}'

# List tasks
curl http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer TOKEN"
```
