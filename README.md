# FixNear — Local Service Finder (Gurugram)

FixNear connects homeowners in Gurugram with trusted local plumbers, electricians, tutors, carpenters, appliance technicians, and painters—ranked by a live **Trust Score** aggregated from verified neighbor reviews and completed jobs.

## Tech Stack
- **Backend**: Node.js, Express, Mongoose (MongoDB), bcrypt, JSON Web Tokens (Access + Refresh)
- **Frontend**: React, React Router DOM, Fetch API, Context API, Vite

## Key Features
- **Authentication & RBAC**: Register & login with `bcrypt` password hashing, JWT access + rotating refresh tokens, and role-based middleware for `customer`, `provider`, and `admin`.
- **Live Trust Score (MongoDB Aggregation)**: Computes each provider's `averageRating` + `completedJobs` into a live `0–100` Trust Score across `Provider`, `Review`, and `ServiceRequest` collections.
- **Customer Flow**: Search specialists by service & Gurugram sector, inspect provider dossiers, send job requests, track `requested → accepted → completed` status, and rate completed work.
- **Provider Craft Desk**: Accept or reject job requests, mark accepted jobs completed, and manage trade skills, Gurugram service sector, and hourly/inspection rates.
- **Admin Oversight Console**: Verify specialists, filter & search platform job requests, and moderate customer reviews.

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update MONGO_URI in .env if using MongoDB Atlas
npm install
npm run seed
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
