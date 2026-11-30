# ElderConnect – Production Cloud Deployment Guide

This guide details the step-by-step production deployment of the **ElderConnect** MERN stack platform using free-tier cloud services:
- **Frontend**: [Vercel](https://vercel.com/)
- **Backend API & WebSockets**: [Render](https://render.com/)
- **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas)

---

## Architecture Overview

```
[ Senior / Family / Caretaker / Driver / Admin ]
                     │ (HTTPS)
                     ▼
         ┌───────────────────────┐
         │    Vercel Frontend    │  (React 18 + Vite + Tailwind CSS)
         │  elderconnect.vercel.app│
         └───────────┬───────────┘
                     │ REST API & WebSocket (WSS)
                     ▼
         ┌───────────────────────┐
         │    Render Backend     │  (Node.js + Express + Socket.IO)
         │elderconnect.onrender.com│
         └───────────┬───────────┘
                     │ TLS Mongoose Connection
                     ▼
         ┌───────────────────────┐
         │  MongoDB Atlas Cluster│  (Shared M0 Free Tier)
         └───────────────────────┘
```

---

## 1. MongoDB Atlas Setup (Cloud Database)

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a free **M0 Sandbox** cluster (AWS / Cloud region nearest to you, e.g., Mumbai `ap-south-1` or Oregon).
3. **Database Access**:
   - Create a database user with username (e.g., `elderconnect_admin`) and a secure password.
   - Assign the **`readWriteAnyDatabase`** or `dbAdmin` role on `elderconnect`.
4. **Network Access**:
   - Add an IP access entry for `0.0.0.0/0` (Allow access from anywhere) so that Render's dynamic IP addresses can connect.
5. **Connection String**:
   - Click **Connect** → **Drivers** (Node.js).
   - Copy your connection string:
     ```
     mongodb+srv://elderconnect_admin:<password>@cluster0.xxxxx.mongodb.net/elderconnect?retryWrites=true&w=majority
     ```
   - Replace `<password>` with your database user password.

---

## 2. Render Backend Deployment

1. Sign in to [Render](https://render.com/) using your GitHub account (`Paras-Singla`).
2. Click **New +** → **Web Service**.
3. Select your repository: **`Paras-Singla/ElderConnect`**.
4. Configure service settings:
   - **Name**: `elderconnect-backend`
   - **Region**: Oregon (or your preferred region)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`
5. **Environment Variables**:
   Add the following environment variables in the Render dashboard under **Environment**:

   | Key | Recommended Value | Note |
   |---|---|---|
   | `NODE_ENV` | `production` | Enables production optimizations |
   | `PORT` | `10000` | Render standard port |
   | `MONGO_URI` | `mongodb+srv://...` | Your Atlas connection string |
   | `JWT_SECRET` | *(Generate a 32+ character random string)* | Access token signing secret |
   | `JWT_EXPIRES_IN` | `7d` | Token expiration |
   | `REFRESH_TOKEN_SECRET` | *(Generate another 32+ character random string)* | Refresh token secret |
   | `CLIENT_URL` | `https://YOUR-APP.vercel.app` | Vercel frontend URL (update once deployed) |
   | `COOKIE_SECURE` | `true` | Requires HTTPS cookies |
   | `COOKIE_SAME_SITE` | `none` | Cross-site cookie support between Vercel & Render |

6. Click **Deploy Web Service**.
7. Once deployed, test the health check endpoint:
   ```
   https://elderconnect-backend.onrender.com/api/health
   ```
   Expected response:
   ```json
   {
     "status": "healthy",
     "environment": "production",
     "version": "1.0.0",
     "database": "connected"
   }
   ```

---

## 3. Vercel Frontend Deployment

1. Sign in to [Vercel](https://vercel.com/) with GitHub.
2. Click **Add New...** → **Project**.
3. Import **`Paras-Singla/ElderConnect`**.
4. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `./` (Leave as root)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. **Environment Variables**:
   Add the following under **Environment Variables**:

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://elderconnect-backend.onrender.com/api` |
   | `VITE_API_BASE_URL` | `https://elderconnect-backend.onrender.com/api` |
   | `VITE_SOCKET_URL` | `https://elderconnect-backend.onrender.com` |

6. Click **Deploy**.
7. Once deployed, update the `CLIENT_URL` environment variable on your Render backend with your Vercel domain (`https://elderconnect.vercel.app`).

---

## 4. Operational Data & Administrator Bootstrap

The backend automatically provisions the 5 official administrators and the 50 synthetic seniors, 10 caretakers, 5 drivers, and 13 published activities when the database is first initialized.

If manual seeding is ever desired on the remote environment:
```bash
# Provision / verify the 5 Team Administrators
npm run bootstrap:production --prefix backend

# Seed the 50 Seniors, Caretakers, Drivers & 13 Activities
npm run seed:operational --prefix backend
```

---

## 5. Free-Tier Considerations & Best Practices

- **Render Cold Starts**: Render's free tier spins down after 15 minutes of inactivity. The first request after spindown may take 30–50 seconds to respond. Subsequent requests are immediate.
- **Ephemeral Filesystem**: Static user uploads stored locally are ephemeral on free containers. For production media persistence, configure Cloudinary (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).
