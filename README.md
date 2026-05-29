# Expense Tracker Pro — Personal Finance Management Platform

Expense Tracker Pro is a complete, production-ready, and deployable personal finance dashboard. It features secure JWT user authentication with express rate limiters, detailed CRUD tracking for incomes and expenses, custom monthly budget ceilings with aggregate check constraints, and dynamic Recharts visual statistics (monthly flows & category breakdowns).

## Project Architecture & Directory Layout
```
├── backend/                  # Node.js/Express REST API
│   ├── config/               # DB connection configurations
│   ├── controllers/          # Business logic handlers
│   ├── middleware/           # Security, Auth and Error interceptors
│   ├── models/               # Mongoose MongoDB schemas
│   ├── routes/               # API endpoint routes
│   ├── server.js             # API entry bootstrap
│   └── .env.example          # Environment variables template
│
└── frontend/                 # React SPA (Vite + Tailwind + Recharts)
    ├── src/
    │   ├── api/              # Centralized Axios client & interceptors
    │   ├── components/       # Layouts, Sidebar & Protected guards
    │   ├── context/          # State management (AuthContext)
    │   ├── pages/            # View pages (Dashboard, Analytics, Profile, etc.)
    │   ├── App.jsx           # App shell and routing layout
    │   ├── index.css         # Custom styled components and tailwind imports
    │   └── main.jsx          # DOM rendering mount point
    ├── index.html            # Main markup page
    ├── tailwind.config.js    # Customized dashboard color palettes
    └── .env.example          # Frontend configuration variables
```

---

## 1. Local Run & Installation Instructions

To launch the platform locally, follow these steps:

### Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the production-ready Node dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to create your local environment file:
   ```bash
   cp .env.example .env
   ```
4. Modify the values inside `.env` (adjust `PORT`, `MONGO_URI`, and `JWT_SECRET`).
5. Launch the backend API server:
   * **Development Mode (with auto-reloading):**
     ```bash
     npm run dev
     ```
   * **Production Mode:**
     ```bash
     npm start
     ```

### Frontend Setup
1. Open a separate terminal and navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install the React packages:
   ```bash
   npm install
   ```
3. Copy `.env.example` to configure the frontend connection variables:
   ```bash
   cp .env.example .env.local
   ```
4. Launch the local Vite development server:
   ```bash
   npm run dev
   ```
5. Navigate to `http://localhost:5173` in your web browser.

---

## 2. MongoDB Atlas Setup Guide

To connect the application to Mongoose:
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free shared cluster.
2. Under **Network Access**, add a rule allowing your local IP or `0.0.0.0/0` (allowing Render deployment servers to connect).
3. Under **Database Access**, create a database user with read/write privileges and record the password securely.
4. Click **Connect** → **Drivers** to fetch your MongoDB Connection String. It will resemble:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/expense_tracker_pro?retryWrites=true&w=majority
   ```
5. Set this string as the `MONGO_URI` value inside `backend/.env`.
6. **Compound Index Notice:** The application creates the compound unique index `{ userId: 1, month: 1, year: 1 }` automatically inside `backend/models/Budget.js` on startup.

---

## 3. Render Deployment Steps (Backend API)

To host your backend Express API directly on [Render](https://render.com/):
1. Push your repository to GitHub (ensure the folders `/backend` and `/frontend` are part of the repository).
2. Log in to Render and click **New** → **Web Service**.
3. Link your GitHub repository.
4. Set the following build options:
   * **Name:** `expense-tracker-api`
   * **Environment:** `Node`
   * **Root Directory:** `backend`
   * **Build Command:** `npm install`
   * **Start Command:** `npm start`
5. Click **Advanced** and define your Environment Variables:
   * `NODE_ENV` = `production`
   * `PORT` = `10000` (or leave default)
   * `MONGO_URI` = *Your MongoDB Connection String*
   * `JWT_SECRET` = *Secure string key*
   * `FRONTEND_URL` = *Your deployed Vercel URL (e.g. `https://expense-pro.vercel.app`)*
6. Click **Deploy Web Service**. Record your deployed API base URL (e.g. `https://expense-tracker-api.onrender.com`).

---

## 4. Vercel Deployment Steps (Frontend SPA)

To host your React SPA directly on [Vercel](https://vercel.com/):
1. Log in to Vercel and click **Add New Project**.
2. Select your linked GitHub repository.
3. Set the following build parameters:
   * **Framework Preset:** `Vite`
   * **Root Directory:** `frontend`
   * **Build Command:** `npm run build`
   * **Output Directory:** `dist`
4. Add the following Environment Variable under the configuration step:
   * `VITE_API_URL` = `https://expense-tracker-api.onrender.com/api` *(your deployed Render API URL + /api)*
5. Click **Deploy**. Vercel will build and serve your static assets. Ensure you add this deployed domain to the `FRONTEND_URL` backend variable inside Render to allow CORS handshake requests.
