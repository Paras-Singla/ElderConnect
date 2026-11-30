# ElderConnect – Vercel Unified Full-Stack Deployment Guide (Vercel + MongoDB Atlas)

This guide details the deployment of **both the React frontend and the Express.js backend** within your existing **Vercel** project:
- **Unified Website & API URL**: [https://elder-connect-ten.vercel.app/](https://elder-connect-ten.vercel.app/)
- **Frontend**: Vite React 18 SPA served from `/`
- **Backend API**: Node.js & Express running on Vercel Serverless Functions (`/api/*`)
- **Cloud Database**: MongoDB Atlas (`elderconnect.byxdee3.mongodb.net`)
- **Cost**: 100% Free, No Credit/Debit Card Required

---

## 1. Unified Architecture on Vercel

```
[ Browser / Mobile Device ]
            │ (HTTPS)
            ▼
https://elder-connect-ten.vercel.app/
            │
            ├──── React SPA Frontend (Vite + Tailwind CSS)
            │     - Rewrites: /((?!api/).*) → /index.html
            │
            ├──── Express REST API (Vercel Serverless Function)
            │     - Entrypoint: api/index.js
            │     - Rewrites: /api/(.*) → /api/index.js
            │     - Resilient HTTP Polling for SOS & Live Alerts
            │
            └──── MongoDB Atlas Cloud Database
                  - Cluster: elderconnect.byxdee3.mongodb.net
                  - User: elderconnect_admin
                  - Connected securely via server-side MONGO_URI
```

---

## 2. MongoDB Atlas Configuration

1. Log in to [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Go to **Network Access**:
   - Ensure an IP entry exists for `0.0.0.0/0` (Allow Access from Anywhere).
   - *Why this is required*: Vercel Serverless Functions execute on a dynamic pool of cloud compute instances without static IP addresses. Adding `0.0.0.0/0` ensures all Vercel function instances can reach your Atlas database.
3. Go to **Database Access**:
   - Update/rotate the password for user `elderconnect_admin`.
4. Copy your clean connection string:
   ```
   mongodb+srv://elderconnect_admin:<NEW_PASSWORD>@elderconnect.byxdee3.mongodb.net/elderconnect?retryWrites=true&w=majority
   ```
   *(Keep this secure. Do not share or commit this string).*

---

## 3. Vercel Project Environment Variables

Add the following environment variables in your Vercel Project Dashboard:
**Path:** Vercel Dashboard → Your Project (`elder-connect-ten`) → **Settings** → **Environment Variables**

| Variable Name | Environment | Value | Purpose |
|---|---|---|---|
| `NODE_ENV` | Production, Preview, Development | `production` | Enables production optimizations |
| `MONGO_URI` | Production, Preview, Development | `mongodb+srv://elderconnect_admin:<NEW_PASSWORD>@elderconnect.byxdee3.mongodb.net/elderconnect?retryWrites=true&w=majority` | Secret Atlas connection string |
| `JWT_SECRET` | Production, Preview, Development | `ElderConnect_SuperSecret_Enterprise_JWT_Key_2026` | Token signing secret |
| `JWT_EXPIRES_IN` | Production, Preview, Development | `7d` | Token expiry duration |
| `REFRESH_TOKEN_SECRET` | Production, Preview, Development | `ElderConnect_Refresh_Secret_Key_2026` | Refresh token signing secret |
| `REFRESH_TOKEN_EXPIRES_IN` | Production, Preview, Development | `30d` | Refresh duration |
| `CLIENT_URL` | Production, Preview, Development | `https://elder-connect-ten.vercel.app` | Allowed frontend origin |
| `VITE_API_URL` | Production, Preview, Development | `/api` | Relative API path on same origin |

> [!IMPORTANT]
> `MONGO_URI`, `JWT_SECRET`, and `REFRESH_TOKEN_SECRET` are server-only environment variables and are **never** exposed to client browser bundles.

---

## 4. How the Unified Serverless Backend Works

1. **Routing (`vercel.json`)**:
   - Requests matching `/api/*` are directed to `api/index.js`.
   - Requests to all other routes (`/senior`, `/admin`, `/login`, etc.) are directed to `/index.html` for client-side React Router navigation.
2. **Database Connection Caching**:
   - `backend/src/config/db.js` caches the Mongoose connection promise across serverless function warm starts to avoid opening excessive MongoDB connections.
3. **Automatic Administrator Provisioning**:
   - On the first function cold-start against your new MongoDB Atlas cluster, `api/index.js` checks if the 5 official administrator accounts exist and provisions any missing accounts.
4. **Resilient Polling Fallback**:
   - In serverless environments where long-lived Socket.IO WebSocket connections disconnect when functions spin down, the frontend automatically falls back to lightweight background polling (every 15s) for emergency SOS alerts and notifications.

---

## 5. Live Website Verification Checklist

Once the environment variables are saved in Vercel and the deployment is live:

- [ ] **Health Endpoint**:
  ```
  https://elder-connect-ten.vercel.app/api/health
  ```
  Expected JSON:
  ```json
  {
    "status": "healthy",
    "environment": "production",
    "version": "1.0.0",
    "database": "connected"
  }
  ```
- [ ] **Administrator Sign-In**:
  - Visit `https://elder-connect-ten.vercel.app/login`
  - Enter email: `paras.admin@elderconnect.in`
  - Password: `Paras@Admin2026!`
  - Verify that the **Mandatory Password Update** modal appears to set your private password.
- [ ] **Role Portals**:
  - Verify `/senior`, `/family`, `/caretaker`, `/driver`, and `/admin`.
- [ ] **SPA Direct Refresh**:
  - Refresh any inner route (e.g. `/senior/activities`) directly in the browser to ensure no 404 errors occur.
