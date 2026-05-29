# FeastFlow — Online Food Ordering System

Full-stack food ordering platform built with React and FastAPI. 
Features JWT authentication, real-time cart management, and 
order tracking across a six-table SQLite schema.

## Tech Stack
React.js · FastAPI · SQLite · JWT · Framer Motion · Vite

## Features
- JWT-based authentication with protected routes
- Real-time cart with add, update, and remove operations
- Restaurant search and filter by rating and cuisine
- Order placement and history tracking
- Glassmorphism UI with dark/light mode toggle

## API Endpoints
POST /register · POST /login · GET /restaurants
GET /cart · POST /cart · POST /order · GET /orders

## Backend Setup
pip install -r requirements.txt
python app.py

## Frontend Setup
npm install
npm run dev
