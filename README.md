# Medi Maps 🗺️

**A full-stack campus navigation and discovery platform.**

Built with MongoDB, Express, React, and Node.js (MERN).

---

## Features

- 🗺️ **Interactive Campus Map** — Leaflet.js with custom campus image overlay
- 🔍 **Smart Search** — Find buildings, departments, facilities, and services
- 🚶 **Any-to-Any Navigation** — Dijkstra-powered routing between any two points
- 📍 **GPS & Map-Click Origin** — Start from your location or click the map
- 📸 **Location Photos** — Visual previews of every campus building
- ⭐ **Favorites** — Save your frequently visited places (requires login)
- 📋 **Report Problems** — Help improve campus data
- 🔐 **Admin Dashboard** — CRUD for locations, route graph, and reports

---

## Project Structure

```
Medi-Maps/
├── client/        # React + Vite frontend
├── server/        # Node.js + Express API
├── medi-maps-main/ # Original prototype (reference only)
├── render.yaml    # Render deployment config
└── README.md
```

---

## Quick Start (Development)

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

### 1. Clone and install

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
# In server/
cp .env.example .env
# Edit .env — set MONGODB_URI, JWT_SECRET etc.
```

### 3. Seed the database

```bash
cd server
npm run seed
```

This seeds:
- 11 location categories
- 32 campus locations (migrated from prototype)
- Routing graph (~100 nodes, ~130 edges)
- Admin user (email: `admin@medimaps.edu`, password: `Admin@123456`)

⚠️ **Change the admin password after first login!**

### 4. Run development servers

**Terminal 1 — API Server:**
```bash
cd server && npm run dev
# → http://localhost:5000
```

**Terminal 2 — React Client:**
```bash
cd client && npm run dev
# → http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/locations` | - | List locations (paginated) |
| GET | `/api/v1/locations/:id` | - | Location details |
| GET | `/api/v1/locations/:id/nearby` | - | Nearby locations |
| GET | `/api/v1/search?q=library` | - | Search locations |
| POST | `/api/v1/navigation/route` | - | Calculate route |
| POST | `/api/v1/auth/register` | - | Create account |
| POST | `/api/v1/auth/login` | - | Login |
| GET | `/api/v1/auth/me` | ✅ | Get current user |
| GET | `/api/v1/favorites` | ✅ | List favorites |
| POST | `/api/v1/favorites` | ✅ | Add favorite |
| DELETE | `/api/v1/favorites/:id` | ✅ | Remove favorite |
| POST | `/api/v1/reports` | - | Submit report |
| GET | `/api/v1/admin/stats` | 🔐 Admin | Dashboard stats |
| GET | `/api/v1/admin/route-graph` | 🔐 Admin | Full route graph |
| PATCH | `/api/v1/admin/route-edges/:id` | 🔐 Admin | Enable/disable edge |

---

## Route Calculation

The routing engine uses **server-side Dijkstra** on a graph extracted from the original prototype's 18 road polylines.

```json
POST /api/v1/navigation/route
{
  "origin": { "x": 345, "y": 274 },
  "destination": { "locationId": "<Block V id>" }
}
```

Response includes `route` (array of `{x,y}` waypoints), `distanceLabel`, `etaLabel`, and `instructions`.

**Calibration:** 1 map unit ≈ 0.75 meters. Walking speed: 5 km/h.

---

## Deployment

### Frontend — Vercel

1. Push the `client/` directory to GitHub
2. Import in Vercel → Framework: Vite
3. Set environment variable: `VITE_API_URL` = your Render backend URL
4. Deploy

### Backend — Render

1. Push the `server/` directory to GitHub
2. Create a new **Web Service** on Render
3. Set environment variables (see `render.yaml`)
4. Set `MONGODB_URI` to your MongoDB Atlas connection string
5. Deploy → run seed: `npm run seed`

### Image Storage

Currently images are stored on Render's persistent disk (1 GB, configured in `render.yaml`).

For production scale, migrate to Cloudinary or AWS S3 by updating `ImageService.js`.

---

## Known Data Issues

| Issue | Status |
|-------|--------|
| `block_k.jpg` (Block K — Staff Residence) missing from prototype | Block K seeded without photo. Upload via Admin dashboard. |

---

## Admin Credentials (Default)

| Field | Value |
|-------|-------|
| Email | `admin@medimaps.edu` |
| Password | `Admin@123456` |

**Change immediately after first login.**
