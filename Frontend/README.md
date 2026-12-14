# EventPulse — Event Intelligence & Management System

A modern, responsive React web application for discovering events geographically, managing full event lifecycles, and analyzing event distribution through interactive maps and analytics dashboards.

## Tech Stack

- **Frontend:** React 18 (Vite), JavaScript
- **Styling:** Tailwind CSS
- **Routing:** React Router DOM
- **Maps & Clustering:** Leaflet.js, React Leaflet, Leaflet.markercluster, OpenStreetMap tiles
- **Charts & Analytics:** Recharts
- **Icons:** Lucide React
- **Data Fetching & Real-Time:** Axios (`/api` proxy to Spring Boot backend) + Server-Sent Events (`/api/events/stream`) + JWT Bearer auth

## Core Features

- **Home Page (`/`):** Hero search for events & locations, Explore Events CTA, popular event categories, featured upcoming events, interactive Leaflet map preview, and footer.
- **Explore Events (`/explore`):** Search, category pills, city filter, upcoming/completed status filter, geolocation proximity sorting, and responsive cards.
- **Interactive Map (`/map`):** OpenStreetMap + Leaflet map with category-coded custom markers, marker clustering (`leaflet.markercluster`), rich image popups, custom zoom controls, browser geolocation + radius filtering, quick city presets, and Map/List view toggle.
- **Manage Events (`/manage`):** Full CRUD interface with image file upload/URL presets, interactive map coordinate picker (`latitude`/`longitude`), inline form validation, and delete confirmation modal.
- **Analytics Dashboard (`/dashboard`):** SaaS sidebar layout displaying KPI summary cards (Total, Upcoming, Completed, Total Locations) and Recharts visualizations (Monthly Event Statistics, Event Distribution Donut, Events by Category, Events by City).
- **Event Details (`/events/:id`):** Event banner, full description, date/time, venue & address, organizer card, embedded location map, and a **Get Directions** button.
- **About Us (`/about`) & Login / Register (`/auth`):** Platform overview and local demo authentication.

## Project Structure

```text
├── .env.development                # Vite API base URL config (VITE_API_BASE_URL=/api)
├── src/
│   ├── components/
│   │   ├── CoordinatePickerMap.jsx # Interactive map picker for lat/lng coordinates
│   │   ├── DashboardSidebar.jsx    # Responsive SaaS sidebar navigation
│   │   ├── EmptyState.jsx          # Empty state placeholder
│   │   ├── ErrorBanner.jsx         # Error alert with retry
│   │   ├── EventCard.jsx           # Reusable event summary card
│   │   ├── EventClusterMap.jsx     # Leaflet + MarkerCluster map component
│   │   ├── EventFormModal.jsx      # Create/Edit event modal with validation
│   │   ├── EventImage.jsx          # Image component with graceful fallback
│   │   ├── Footer.jsx              # Site footer with contact & social links
│   │   ├── LoadingState.jsx        # Loading spinner
│   │   ├── Navbar.jsx              # Top navigation bar & mobile drawer
│   │   └── Toast.jsx               # Notification toast
│   ├── constants/
│   │   └── categories.js           # Category metadata, colors, and icon names
│   ├── context/
│   │   └── EventContext.jsx        # Global event state, CRUD actions, auth & location
│   ├── pages/
│   │   ├── AboutPage.jsx
│   │   ├── AuthPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── EventDetailsPage.jsx
│   │   ├── ExploreEventsPage.jsx
│   │   ├── HomePage.jsx
│   │   ├── InteractiveMapPage.jsx
│   │   └── ManageEventsPage.jsx
│   ├── services/
│   │   ├── apiClient.js            # Axios instance, JWT auth & 401 handling
│   │   ├── authService.js          # Login, register & profile API
│   │   ├── cityService.js          # City search, metadata & Wikipedia fallback
│   │   ├── dashboardService.js     # Analytics & density endpoints
│   │   └── eventService.js         # Event CRUD, filtering, nearby & image upload API
│   ├── utils/
│   │   └── geo.js                  # Haversine distance, date/time & directions helpers
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Installation & Running Locally

1. **Navigate to the Frontend directory:**
   ```bash
   cd Frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open the local URL printed by Vite (typically `http://localhost:5173`).

4. **Build for production:**
   ```bash
   npm run build
   ```
