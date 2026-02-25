# 📖 Storybook App

A full-stack web app with secure authentication and story CRUD.

**Stack:** React · Vite · Tailwind CSS · Node.js · Express · MySQL · JWT

---

## 🚀 Quick Start (Preview without MySQL)

The frontend runs standalone with mock data — perfect for immediate preview.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — use any email + password (min 8 chars) to log in.

---

## 🗄️ Full Stack Setup

### 1. Database
```sql
CREATE DATABASE storybook_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
mysql -u root -p storybook_db < backend/db/migrate.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env        # Fill in your DB credentials & secrets
npm install
npm run dev                 # Runs on http://localhost:4000
```

### 3. Frontend (connected to backend)
```bash
cd frontend
npm install
npm run dev                 # Runs on http://localhost:5173
```

---

## 📁 Structure

```
storybook-app/
├── frontend/    → React + Vite + Tailwind
└── backend/     → Express + MySQL + JWT
```
