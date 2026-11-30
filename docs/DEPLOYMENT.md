# ElderConnect – Production Cloud Deployment Guide (Northflank + Vercel + MongoDB Atlas)

This guide details the complete production deployment of the **ElderConnect** MERN stack application using:
- **Frontend**: [Vercel](https://vercel.com/) (Free Tier)
- **Backend API & WebSockets**: [Northflank](https://northflank.com/) (Free Sandbox Allowance)
- **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas) (M0 Free Tier)
- **File & Media Storage**: [Cloudinary](https://cloudinary.com/) (Free Tier)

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
                     │ REST API (HTTPS) & WebSocket (WSS)
                     ▼
         ┌───────────────────────┐
         │   Northflank Backend  │  (Node.js + Express + Socket.IO)
         │ elderconnect.northflank.app
         └───────────┬───────────┘
                     │ TLS Mongoose Connection
                     ▼
         ┌───────────────────────┐
         │  MongoDB Atlas Cluster│  (Shared M0 Free Sandbox)
         └───────────────────────┘
```

---

## 1. Cloud Database – MongoDB Atlas Free Tier

1. Sign in or create an account at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Click **Create a Deployment** → Choose the **M0 Free (Shared)** tier.
3. Choose a provider and region nearest to you (e.g., AWS `ap-south-1` Mumbai or `us-east-1`).
4. **Database Access**:
   - Create a database user with username (e.g. `elderconnect_admin`) and a secure password.
   - Assign the **`readWriteAnyDatabase`** role.
5. **Network Access**:
   - Under **Network Access**, add `0.0.0.0/0` (Allow access from anywhere). This allows Northflank's cloud IP addresses to connect seamlessly.
6. **Connection String**:
   - Click **Connect** → **Drivers** (Node.js).
   - Copy the connection URI:
     ```
     mongodb+srv://elderconnect_admin:<password>@cluster0.xxxxx.mongodb.net/elderconnect?retryWrites=true&w=majority
     ```
   - Replace `<password>` with your database user password.

---

## 2. Cloud File Storage – Cloudinary (Persistent Uploads)

Northflank containers have ephemeral file systems. ElderConnect uses Cloudinary for permanent storage of shared chat images, receipts, and profile photos:

1. Sign up for a free account at [Cloudinary](https://cloudinary.com/).
2. On your Cloudinary Dashboard, copy:
   - **Cloud Name** (`CLOUDINARY_CLOUD_NAME`)
   - **API Key** (`CLOUDINARY_API_KEY`)
   - **API Secret** (`CLOUDINARY_API_SECRET`)

*(If Cloudinary credentials are not configured, the backend automatically falls back to local disk storage).*

---

## 3. Backend Deployment – Northflank Free Sandbox

Northflank provides a free **Sandbox Project** allowance with dedicated CPU/memory, native WebSocket support, and automatic HTTPS.

### Step 3.1: Create a Project
1. Sign in to [Northflank](https://northflank.com/) using your GitHub account (`Paras-Singla`).
2. Click **Create Project** → Name it `elderconnect` → Choose **Sandbox Project** (Free Tier).

### Step 3.2: Create a Combined Service (Build & Deploy)
1. In your project, click **Create Service** → Select **Combined Service** (Build from Git & Deploy).
2. **Service Details**:
   - **Service Name**: `elderconnect-backend`
   - **Repository**: Select **`Paras-Singla/ElderConnect`**.
   - **Branch**: `main`
3. **Build Configuration**:
   - **Build Source**: Select **Dockerfile**.
   - **Context**: `/backend`
   - **Dockerfile Path**: `/backend/Dockerfile`
   *(Alternatively, select Buildpack with Node.js and Directory `/backend`).*
4. **Networking & Ports**:
   - Click **Add Port**:
     - **Port Name**: `http-port`
     - **Internal Port**: `5000`
     - **Protocol**: `HTTP`
     - **Public Access**: **Enable** (Checked)
5. **Health Checks**:
   - Path: `/api/health`
   - Port: `5000`
6. **Environment Variables**:
   Under **Environment Variables**, add:

   | Key | Value | Purpose |
   |---|---|---|
   | `NODE_ENV` | `production` | Production mode |
   | `PORT` | `5000` | Northflank container port |
   | `MONGO_URI` | `mongodb+srv://...` | Atlas connection string from Step 1 |
   | `JWT_SECRET` | *(Random 32+ char string)* | Access token signing secret |
   | `JWT_EXPIRES_IN` | `7d` | Token expiration |
   | `REFRESH_TOKEN_SECRET` | *(Random 32+ char string)* | Refresh token secret |
   | `REFRESH_TOKEN_EXPIRES_IN` | `30d` | Refresh token duration |
   | `CLIENT_URL` | `http://localhost:5173` *(Update with Vercel URL after Step 4)* | Allowed CORS origin |
   | `COOKIE_SECURE` | `true` | Requires HTTPS cookies |
   | `COOKIE_SAME_SITE` | `none` | Cross-site cookie support between Vercel & Northflank |
   | `CLOUDINARY_CLOUD_NAME` | *(Your Cloudinary Cloud Name)* | Cloudinary upload integration |
   | `CLOUDINARY_API_KEY` | *(Your Cloudinary API Key)* | Cloudinary credentials |
   | `CLOUDINARY_API_SECRET` | *(Your Cloudinary API Secret)* | Cloudinary credentials |

7. Click **Create Service**.
8. Northflank will automatically build the container from `backend/Dockerfile` and start the service.
9. Under the service's **Networking** tab, copy your public domain:
   ```
   https://elderconnect-backend--elderconnect.xxxx.northflank.app
   ```
10. Test the live health check:
    ```bash
    curl https://elderconnect-backend--elderconnect.xxxx.northflank.app/api/health
    ```
    Expected output:
    ```json
    {
      "status": "healthy",
      "environment": "production",
      "version": "1.0.0",
      "database": "connected"
    }
    ```

---

## 4. Frontend Deployment – Vercel Free Tier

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
   Under **Environment Variables**, add:

   | Variable | Value |
   |---|---|
   | `VITE_API_URL` | `https://YOUR-NORTHFLANK-URL.northflank.app/api` |
   | `VITE_API_BASE_URL` | `https://YOUR-NORTHFLANK-URL.northflank.app/api` |
   | `VITE_SOCKET_URL` | `https://YOUR-NORTHFLANK-URL.northflank.app` |

   *(Replace with your actual Northflank domain from Step 3).*
6. Click **Deploy**.
7. Once deployed, note your live Vercel URL (e.g. `https://elderconnect.vercel.app`).
8. Return to your Northflank backend service, update `CLIENT_URL` to your Vercel URL (`https://elderconnect.vercel.app`), and restart the service.

---

## 5. Automatic Production Seeding & Admin Accounts

When the backend starts up for the first time against your MongoDB Atlas database, it automatically executes:
- **`bootstrapProductionAdmins()`**: Provisions all 5 project team administrators (Paras Singla, Gurjeevan Singh, Aditya Singla, Kavya Singla, Avreet Kaur).
- **`seedOperationalData()`**: Seeds the 50 synthetic seniors, 10 caretakers, 5 drivers, 13 published outing activities, and 10 transport trips.

*On all subsequent restarts, the backend detects the existing records and preserves the database without overwriting.*

---

## 6. End-to-End Verification Checklist

- [ ] Backend Health: `GET /api/health` returns `status: "healthy"` and `database: "connected"`.
- [ ] Admin Login: Sign in with `paras.admin@elderconnect.in` / `Paras@Admin2026!` (mandatory first-login password change opens).
- [ ] Role Portals: Verify all 5 dashboard URLs (`/admin`, `/senior`, `/family`, `/caretaker`, `/driver`).
- [ ] Real-time WebSockets: Socket connection is established with Northflank WSS.
- [ ] Direct Page Refresh: Reload any inner page (e.g. `/senior/activities`) to verify Vercel SPA routing (`vercel.json`).
