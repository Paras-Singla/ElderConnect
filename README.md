# ElderConnect – Senior Citizen Engagement & Mobility Platform

[![CI Pipeline](https://github.com/Paras-Singla/ElderConnect/actions/workflows/ci.yml/badge.svg)](https://github.com/Paras-Singla/ElderConnect/actions)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4.x-black.svg)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas%20Ready-brightgreen.svg)](https://www.mongodb.com/atlas)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-black.svg)](https://vercel.com/)
[![Northflank](https://img.shields.io/badge/Backend-Northflank-blue.svg)](https://northflank.com/)

**ElderConnect** is a full-stack MERN (MongoDB, Express, React, Node.js) platform designed for NGO-supervised senior citizen engagement, socialization, and assisted mobility. The platform connects five key stakeholders:
1. **Senior Citizens** – Discover outings, join compatible groups, track medication, and trigger one-tap emergency SOS.
2. **Family Members** – Link senior profiles with explicit consent, view authorized health/trip updates, and book outings.
3. **NGO Caretakers** – Manage assigned peer groups, execute trip check-ins, record vitals, and respond to SOS alerts.
4. **Drivers** – Access sequential multi-stop pickup routes, vehicle capacity, and wheelchair accessibility details.
5. **NGO Administrators** – Oversee users, verify caretakers/drivers, publish activities, monitor payments, and audit security logs.

---

## 🏗️ Architecture & Technology Stack

```mermaid
flowchart TD
    subgraph Frontend["React 18 + Vite (Vercel)"]
        UI["Tailwind CSS + Lucide Icons + Recharts"]
        Context["Context API Global State"]
        APIClient["Axios Interceptors + Socket.IO Client"]
    end

    subgraph Backend["Express.js Server (Northflank)"]
        Security["JWT Auth + Helmet + Rate Limit + CORS"]
        Controllers["16 Domain Controllers"]
        SocketServer["Socket.IO Realtime Engine"]
        Cron["Medication Reminder Cron Job"]
    end

    subgraph Database["MongoDB Atlas Cloud Cluster"]
        Collections["Users, Profiles, Activities, Groups, Trips, SOS, Audit"]
    end

    UI --> Context
    Context --> APIClient
    APIClient -- REST API (HTTPS) --> Security
    APIClient -- WebSockets (WSS) --> SocketServer
    Security --> Controllers
    Controllers --> Collections
    SocketServer --> Collections
    Cron --> Collections
```

### Core Technologies
- **Frontend**: React 18, Vite, React Router DOM v6, Tailwind CSS, Lucide React, Recharts, Framer Motion, Context API, Socket.IO Client, Axios.
- **Backend**: Node.js (ES Modules), Express.js, JWT, bcryptjs, express-validator, Multer, Socket.IO, Nodemailer, node-cron.
- **Database**: MongoDB with Mongoose ODM (MongoDB Atlas in production; embedded zero-config fallback in development).
- **Deployment**: Vercel (Frontend), Northflank (Backend Web Service), MongoDB Atlas (Cloud Database), Cloudinary (Media Storage).

---

## 👥 Five Project Team Administrator Accounts

The application includes five dedicated administrator accounts for the project team with individual passwords, bcrypt hashing, and mandatory first-login password update enforcement:

| Administrator Name | Role | Email ID | Mobile | Office Locality |
|---|---|---|---|---|
| **Paras Singla** | Platform Admin | `paras.admin@elderconnect.in` | `+91 98140 10001` | Model Town |
| **Gurjeevan Singh** | Platform Admin | `gurjeevan.admin@elderconnect.in` | `+91 98140 10002` | Baradari Gardens |
| **Aditya Singla** | Platform Admin | `aditya.admin@elderconnect.in` | `+91 98140 10003` | Urban Estate |
| **Kavya Singla** | Platform Admin | `kavya.admin@elderconnect.in` | `+91 98140 10004` | Leela Bhawan |
| **Avreet Kaur** | Platform Admin | `avreet.admin@elderconnect.in` | `+91 98140 10005` | Model Town |

*Initial temporary setup credentials are kept in the private setup file `admin_credentials.local.md` (excluded from Git).*

---

## 📊 Initial Operational Dataset

The database includes an initial operational dataset:
- **50 Synthetic Senior Citizens**: Unique profiles across Patiala localities (Model Town, Baradari Gardens, Urban Estate, Leela Bhawan) with health conditions, mobility ratings, emergency contacts, and active medication schedules.
- **10 Verified Caretakers (`CT-01` to `CT-10`)**: 50 seniors are distributed evenly across the 10 caretakers (strictly 5 seniors per caretaker).
- **5 Verified Drivers (`DR-01` to `DR-05`)**: 10 transport trips distributed 2 per driver, complete with vehicle capacity, ramp details, and multi-stop pickup sequences.
- **13 Published Outing Activities**: Temple Visit, Morning Park Walk, Pottery Workshop, Knitting and Craft Workshop, Yoga and Meditation, Painting Workshop, Cultural Music Evening, Gardening Session, Cooking Workshop, Museum Visit, Spiritual Gathering, Indoor Games and Chess, and Community Picnic.
- **10 Outing Groups & 10 Transport Trips**: Linked through MongoDB ObjectIds.

---

## 🚀 Local Development Setup

### 1. Prerequisites
- Node.js $\ge$ 18.x
- npm $\ge$ 9.x
- Git

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/Paras-Singla/ElderConnect.git
cd ElderConnect

# Install frontend and root dependencies
npm install

# Install backend dependencies
npm install --prefix backend
```

### 3. Initialize Database
```bash
# Provision the 5 Team Administrators
npm run bootstrap:production --prefix backend

# Seed the 50 Seniors, 10 Caretakers, 5 Drivers, 13 Activities & 10 Trips
npm run seed:operational --prefix backend
```

### 4. Run Locally
```bash
npm run dev
```
- **Frontend Client**: `http://localhost:5173`
- **Backend REST API**: `http://localhost:5000/api`
- **Interactive Swagger Docs**: `http://localhost:5000/api-docs`
- **Health Check Endpoint**: `http://localhost:5000/api/health`

### 5. Automated Tests
```bash
npm test
```
Executes all **30 integration and authorization tests** covering authentication, role isolation, password change lifecycle, activities, bookings, payments, and emergency SOS alerts.

---

## ☁️ Cloud Deployment Instructions

Detailed cloud deployment instructions for free-tier providers are provided in the `docs/` directory:
- [Deployment Guide (Northflank + Vercel + MongoDB Atlas)](docs/DEPLOYMENT.md)
- [REST API Endpoint Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema & Entity Relationship](docs/DATABASE.md)

### Deployment Quick Summary:
1. **Database**: Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas), set network access to `0.0.0.0/0`, and copy your `MONGO_URI`.
2. **Backend**: Create a free Sandbox Service on [Northflank](https://northflank.com/), build from `backend/Dockerfile`, map public port `5000` (HTTP), and set environment variables (`NODE_ENV=production`, `PORT=5000`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`).
3. **Frontend**: Import the repository on [Vercel](https://vercel.com/), framework `Vite`, root directory `./`, and set `VITE_API_URL` and `VITE_SOCKET_URL` to your Northflank backend domain.

---

## 🛡️ Security & Compliance
- **Authentication**: JWT access tokens and HTTP-only refresh tokens.
- **Password Protection**: 10-salt bcrypt hashing; plaintext passwords are never persisted.
- **Role-Based Isolation**: Caretakers only see their assigned seniors; drivers only see their assigned routes without personal medical records.
- **Audit Logging**: All administrative actions record the acting administrator's unique ID and name.
- **Security Headers**: Helmet HTTP headers, express rate-limiting, and CORS origin controls.

---

## 📄 License
This project is developed for educational and community service purposes. All rights reserved.
