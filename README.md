# 🎓 GrievancePortal — Student Grievance Management System

A full-stack MERN application for students to submit, track, and manage institutional grievances.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongod`) OR a MongoDB Atlas connection string

---

### 1️⃣ Clone / Open the Project
```bash
cd grievance-system
```

### 2️⃣ Install All Dependencies
```bash
npm install          # root (concurrently)
cd server && npm install
cd ../client && npm install
```

### 3️⃣ Configure Environment
The `.env` file in `/server` is pre-configured for local development:
```
MONGO_URI=mongodb://localhost:27017/grievance_db
JWT_SECRET=gms_super_secret_jwt_key_2025_change_in_prod
PORT=5000
CLIENT_URL=http://localhost:5173
```
> ✅ Change `MONGO_URI` to your Atlas URI if not running MongoDB locally.

### 4️⃣ Run Both Servers (from root)
```bash
npm run dev
```
- Backend → http://localhost:5000  
- Frontend → http://localhost:5173

---

## 📁 Project Structure

```
grievance-system/
├── server/
│   ├── models/
│   │   ├── User.js          # Student schema (name, email, hashed password)
│   │   └── Grievance.js     # Grievance schema (title, desc, category, status)
│   ├── routes/
│   │   ├── auth.js          # POST /api/register, POST /api/login
│   │   └── grievances.js    # Full CRUD + search
│   ├── middleware/
│   │   └── auth.js          # JWT protection middleware
│   ├── server.js            # Express app entry point
│   └── .env                 # Environment variables
│
└── client/
    └── src/
        ├── context/
        │   └── AuthContext.jsx   # Global auth state
        ├── pages/
        │   ├── Login.jsx         # Login page
        │   ├── Register.jsx      # Registration page
        │   └── Dashboard.jsx     # Main dashboard (all features)
        ├── App.jsx               # Routing + auth guards
        ├── main.jsx              # React entry point
        └── index.css             # Global design system
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/register` | Register new student | ❌ |
| POST | `/api/login` | Login & get JWT | ❌ |
| GET | `/api/me` | Get current user | ✅ |

### Grievances (all require JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/grievances` | Submit grievance |
| GET | `/api/grievances` | Get all (with pagination) |
| GET | `/api/grievances/:id` | Get single grievance |
| PUT | `/api/grievances/:id` | Update grievance |
| DELETE | `/api/grievances/:id` | Delete grievance |
| GET | `/api/grievances/search?title=xyz` | Search by title/category/status |

### Sample Request — Register
```json
POST /api/register
{
  "name": "Raj Sharma",
  "email": "raj@college.edu",
  "password": "secure123"
}
```

### Sample Request — Submit Grievance
```json
POST /api/grievances
Authorization: Bearer <token>
{
  "title": "Library books not available",
  "description": "The requested reference books for Semester 4 are not stocked.",
  "category": "Academic"
}
```

---

## 🧪 Testing with Postman / Thunder Client

1. Register → copy the `token` from response
2. In all subsequent requests, add header:  
   `Authorization: Bearer <your_token>`
3. Test all endpoints per the table above

---

## ☁️ Deployment on GitHub + Render

### GitHub
```bash
git init
git add .
git commit -m "Initial commit: Grievance Management System"
git remote add origin https://github.com/YOUR_USERNAME/grievance-system.git
git push -u origin main
```

### Render — Backend
1. Go to https://render.com → New → Web Service
2. Connect GitHub repo → Select `server` folder as root
3. Build: `npm install` | Start: `npm start`
4. Add Environment Variables:
   - `MONGO_URI` → your Atlas URI
   - `JWT_SECRET` → any secret string
   - `CLIENT_URL` → your Render frontend URL

### Render — Frontend
1. New → Static Site
2. Root: `client` | Build: `npm run build` | Publish: `dist`
3. Set `VITE_API_URL` → `https://your-backend.onrender.com/api`

---

## ✨ Features

- 🔐 JWT Authentication with bcrypt password hashing
- 📋 Full Grievance CRUD (Create, Read, Update, Delete)
- 🔍 Search by title + filter by category & status
- 📊 Live stats sidebar (total, pending, in review, resolved)
- 🎯 Category tabs for quick filtering
- 🔒 Protected routes — only logged-in users can access dashboard
- 📱 Responsive design with dark navy + amber theme
- ⚡ Smooth animations and modal UX
- 🛡️ Comprehensive error handling (duplicate email, invalid login, unauthorized)

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Pure CSS with design tokens (no Tailwind needed) |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Dev | Vite, Nodemon, Concurrently |
| Deployment | GitHub + Render |
# grievance-system
