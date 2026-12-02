# WanderAtlas — Tourism & Travel Information System

A fullstack Tourism & Travel Information System built with **React (Vite)**, **Node.js + Express**, and **SQLite (`node:sqlite`)**.

## Key Features

- **Destination Intelligence Directory (`/`)**: Search and filter destinations by region, travel category, safety tier, daily budget, and rating.
- **Destination Travel Dossiers (`/destinations/:slug`)**: Comprehensive travel facts (best season, currency, languages, climate, visa guidance, emergency numbers, coordinates), must-see attractions, tiered accommodations, local transport guides, active travel advisories, and traveler reviews.
- **Personal Trip & Itinerary Planner (`/planner`)**: Create multi-day itineraries, schedule day-by-day activities with cost tracking against trip budget, and manage stay booking inquiries (`WA-...` reference codes).
- **Travel Advisories Hub (`/advisories`)**: Filterable seasonal weather, health, safety, and visitor etiquette advisories across global and local destinations.
- **Tourism Operations Console (`/admin`)**: Role-protected admin workspace to publish new destinations, issue travel advisories, and confirm/cancel stay inquiries.

## Tech Stack

- **Frontend**: React 18, React Router v6, Vite 5, Lucide Icons, custom responsive CSS design system
- **Backend**: Node.js 22+, Express 4, Helmet, CORS, JWT (`jsonwebtoken`), `node:crypto` (`scrypt`) password hashing
- **Database**: SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`), normalized 10-table schema with foreign key cascades

## Project Structure

```text
tourism-travel-info-system/
├── client/                  # React + Vite frontend
│   ├── public/images/       # Destination SVG artwork
│   └── src/
│       ├── components/      # Navbar, Footer, DestinationCard
│       ├── context/         # AuthContext
│       └── pages/           # Explore, DestinationDetail, Planner, Advisories, Auth, Admin
├── server/                  # Express + SQLite REST API
│   ├── src/
│   │   ├── routes/          # auth, destinations, advisories, itineraries, bookings, stats
│   │   ├── app.js           # Express app factory & static SPA serving
│   │   ├── auth.js          # Password hashing & JWT middleware
│   │   ├── db.js            # SQLite schema & rating recalculation
│   │   └── seed.js          # Realistic seed dataset (8 destinations)
│   └── tests/api.test.js    # Automated API integration tests
└── scripts/dev.mjs          # Concurrent dev runner (client + server)
```

## Quick Start

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Run development mode (Vite on `http://localhost:5173` + Express API on `http://localhost:5000`):
   ```bash
   npm run dev
   ```
3. Or build frontend and serve the complete fullstack app from Express (`http://localhost:5000`):
   ```bash
   npm run build
   npm start
   ```
4. Run backend API integration tests:
   ```bash
   npm test
   ```

## Demo Accounts

- **Traveler**: `traveler@wanderatlas.dev` / `travel123`
- **Admin / Curator**: `admin@wanderatlas.dev` / `admin123`
