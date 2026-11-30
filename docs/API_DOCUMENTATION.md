# ElderConnect REST API Specification

Base URL:
- Local: `http://localhost:5000/api`
- Production: `https://elderconnect-backend.onrender.com/api`
- Swagger UI Documentation: `/api-docs`

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user (`senior`, `family`, `caretaker`, `driver`). Admin public registration is blocked (403). |
| `POST` | `/api/auth/login` | Public | Authenticate via email or 10-digit mobile number + password. Returns JWT token. |
| `GET` | `/api/auth/me` | Authenticated | Retrieve profile and role information for currently logged-in user. |
| `POST` | `/api/auth/refresh` | Public | Refresh expired access token using HTTP-only refresh cookie. |
| `POST` | `/api/auth/change-password` | Authenticated | Mandatory first-login or subsequent password change. |
| `POST` | `/api/auth/logout` | Authenticated | Clear session tokens and log out safely. |

---

## 2. Senior Citizen Profiles (`/api/seniors`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/seniors` | Role-filtered | List senior profiles (Admins see all, Caretakers see assigned, Drivers see trip list). |
| `GET` | `/api/seniors/:id` | Role-filtered | Get full medical and emergency details of a senior citizen. |
| `PUT` | `/api/seniors/:id` | Senior/Family/Admin | Update health conditions, preferences, or emergency contacts. |

---

## 3. Activities & Outings (`/api/activities`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/activities` | Public | List all published outing activities with pricing and seat counts. |
| `GET` | `/api/activities/:id` | Public | Retrieve single activity details and schedule. |
| `POST` | `/api/activities` | Admin | Create a new outing activity. |
| `PUT` | `/api/activities/:id` | Admin | Update activity details, seats, or itinerary. |
| `DELETE` | `/api/activities/:id` | Admin | Soft-delete / unpublish an activity. |

---

## 4. Groups & Peer Matching (`/api/groups`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/groups` | Role-filtered | Retrieve outing groups (Caretakers strictly see assigned groups). |
| `POST` | `/api/groups` | Admin/Caretaker | Form a new group for an activity. |
| `POST` | `/api/groups/:id/match-score` | Authenticated | Compute 30/30/25/15 weighted compatibility score for peer matching. |
| `POST` | `/api/groups/:id/join` | Senior/Family | Join a group for an activity. |

---

## 5. Bookings & Payments (`/api/bookings`, `/api/payments`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Senior/Family | Reserve seats for an outing activity. |
| `POST` | `/api/payments` | Senior/Family | Process mock/Razorpay payment and generate tax receipt. |
| `GET` | `/api/payments` | Authenticated | Fetch payment and receipt history. |

---

## 6. Transport & Dispatch (`/api/transport`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/transport` | Role-filtered | List transport trips (Drivers strictly see their assigned routes). |
| `PATCH` | `/api/transport/:id/status` | Driver/Admin | Update trip status (`Scheduled`, `Boarding`, `InTransit`, `Completed`). |
| `PATCH` | `/api/transport/:id/stops/:stopId` | Driver/Caretaker | Mark senior as Checked-In, Picked-Up, or Dropped-Off. |

---

## 7. Emergency SOS Alert Dispatch (`/api/sos`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/sos/trigger` | Senior/Caretaker | Broadcast instant emergency SOS alert via WebSockets. |
| `GET` | `/api/sos/active` | Caretaker/Admin | Fetch real-time active emergency incidents. |
| `PATCH` | `/api/sos/:id/acknowledge`| Caretaker/Admin | Acknowledge emergency dispatch. |
| `PATCH` | `/api/sos/:id/status` | Caretaker/Admin | Update emergency status (e.g. `Resolved`). |

---

## 8. Health & System (`/health`, `/api/health`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | System health check, database status, and uptime. |
| `GET` | `/api/health` | Public | System health check, database status, and uptime. |
| `GET` | `/api/admin/stats` | Admin only | Comprehensive platform analytics and KPI counts. |
