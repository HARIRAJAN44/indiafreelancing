# AI-Powered Freelancing Platform for India

A full-stack freelancing platform connecting Indian freelancers with employers using AI matching.

## Tech Stack
- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB
- **AI Engine:** Node.js (Rule-Based Matching)

## Features
- User Authentication (Freelancer/Client)
- Job Posting & Management
- AI-Powered Job Matching (Skills, Price, Availability, Location)
- Dashboard with Recommendations

## Prerequisities
- Node.js (v14+)
- MongoDB (Running locally on port 27017)

## Setup Instructions

### 1. Backend Setup
```bash
in .env file
enter your email and app password for otp verification
cd backend
npm install
# Create a .env file with MONGO_URI and JWT_SECRET (provided)
npm start
```
Server runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Client runs on `http://localhost:5173`.

## Usage
1. Register a **Client** account and post a job.
2. Register a **Freelancer** account with matching skills.
3. Check the Freelancer Dashboard for AI-recommended jobs.
4. Check the Client Dashboard for job status (Future: Matches view).
