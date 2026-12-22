# Hostel Management System

A full-stack hostel management application with a React frontend and a Node.js,
Express, and MongoDB API.

## Features

- Account registration and login with role-based access for students and admins
- Room browsing, occupancy tracking, allocation, and vacating
- Student complaints and admin status updates
- Leave requests and admin review
- Fee records, payment status, and admin management
- Admin overview with hostel statistics

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm
- MongoDB, either local or hosted

## Setup

### 1. Configure the backend

Open a terminal in `backend`, install dependencies, and create `backend/.env`:

```powershell
cd backend
npm install
```

Add these values to `backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/hostel_management
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
PORT=5100
CLIENT_ORIGIN=http://localhost:5173
```

Use your MongoDB connection string for `MONGO_URI`. Keep `.env` private; it is
excluded from Git.

Start the API:

```powershell
npm run dev
```

The API health endpoint is `http://localhost:5100/api/health`.

### 2. Configure the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`).
The frontend uses `http://localhost:5100/api` by default. To override it, set
`VITE_API_URL` in `frontend/.env.local`, for example:

```env
VITE_API_URL=http://localhost:5100/api
```

## Accounts

The first account registered against an empty database becomes the hostel
admin. Later registrations create student accounts. Register the admin before
students.

## Useful commands

Run these from `frontend`:

```powershell
npm run build
npm run lint
```
