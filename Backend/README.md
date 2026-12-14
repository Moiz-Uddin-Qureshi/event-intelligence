# Event Intelligence & Management System — Spring Boot Backend

Complete Java Spring Boot 3 REST API backend with MySQL 8 persistence, Spring Security + JWT authentication, BCrypt password hashing, Haversine geospatial location intelligence, Recharts-ready analytics, and 33 pre-seeded Indore demo events.

## Tech Stack

- **Java 21** (compiled cleanly on JDK 21–25)
- **Spring Boot 3.4.4** (Web, Data JPA, Security, Validation)
- **MySQL 8** (`mysql-connector-j`) & Hibernate ORM
- **JJWT 0.12.6** (HMAC-SHA256 JWT tokens) & BCrypt PasswordEncoder
- **Maven**

## Architecture

```text
Backend/
├── postman/
│   └── Event_Intelligence_Indore.postman_collection.json
├── src/main/java/com/eventintelligence/
│   ├── config/          # SecurityConfig, DataInitializer (33 Indore DEMO DATA events)
│   ├── controller/      # AuthController, EventController, DashboardController, HealthController
│   ├── dto/             # Request/Response/Map/Analytics/Error DTOs with Bean Validation
│   ├── entity/          # User, Event, EventCategory, Organizer, Role, EventStatus
│   ├── exception/       # Custom exceptions + GlobalExceptionHandler
│   ├── mapper/          # EventMapper (Entity <-> DTO)
│   ├── repository/      # Spring Data JPA repositories
│   ├── security/        # JwtService, JwtAuthenticationFilter, CustomUserDetailsService
│   ├── service/         # AuthService, EventService, LocationService, DashboardService
│   └── EventIntelligenceApplication.java
├── src/main/resources/
│   └── application.properties
└── pom.xml
```

## MySQL 8 Setup

1. Start your local **MySQL 8** service (`MySQL80`).
2. Configure database credentials in `Backend/src/main/resources/application.properties` or via environment variables:
   - `DB_USERNAME` (default: `root`)
   - `DB_PASSWORD` (default: `root`)
   - `JWT_SECRET` (override in production)
3. The database `event_intelligence` is automatically created on startup (`createDatabaseIfNotExist=true`), and `DataInitializer` automatically seeds:
   - **33 Indore DEMO DATA events** across all 16 Indore venues (`Brilliant Convention Centre`, `Daly College`, `Phoenix Citadel Mall`, `Gandhi Hall`, `Nehru Stadium`, `Lal Bagh Palace`, `Rajwada Palace`, `Chappan Dukan`, `Treasure Island Mall`, `Atal Bihari Vajpayee Regional Park`, `Devi Ahilya Vishwavidyalaya`, `IIT Indore`, `SGSITS Indore`, `Vijay Nagar`, `Meghdoot Garden`, `Pipliyapala Regional Park`)
   - **5 Event Categories**: `Technology`, `Running & Sports`, `Mela & Cultural`, `Educational`, `Business & Entertainment`
   - **Development Accounts** (stored in local dev properties only):
     - Admin: `admin@eventpulse.in` / `Admin@123`
     - User: `user@eventpulse.in` / `User@123`

## Running Backend & Frontend Together

### 1. Start Spring Boot Backend (`http://localhost:8080`)
```bash
cd Backend
mvn spring-boot:run
```

### 2. Start React Frontend (`http://localhost:5173`)
```bash
cd Frontend
npm run dev
```

## REST API Reference

### Authentication
- `POST /api/auth/register` — Register a `USER` account and receive JWT
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/profile` — Get authenticated user profile (`Bearer <token>`)

### Events & Search
- `GET /api/events` — List all events (public)
- `GET /api/events/{id}` — Get event by ID (public)
- `POST /api/events` — Create event (`ADMIN` role required)
- `PUT /api/events/{id}` — Update event (`ADMIN` role required)
- `DELETE /api/events/{id}` — Delete event (`ADMIN` role required)
- `GET /api/events/search?keyword=` — Search across name, description, venue, city, area, organizer
- `GET /api/events/category/{category}` — Filter by category
- `GET /api/events/city/{city}` — Filter by city
- `GET /api/events/date?startDate=&endDate=` — Filter by date range (`YYYY-MM-DD`)

### Location Intelligence
- `GET /api/events/nearby?latitude=22.7533&longitude=75.8937&radius=10` — Haversine proximity query
- `GET /api/events/map?city=Indore` — Lightweight map marker payload

### Dashboard Analytics (Recharts-compatible)
- `GET /api/dashboard/statistics` — Totals (events, upcoming, completed, categories, locations, cities)
- `GET /api/dashboard/category-statistics` — Event counts by category
- `GET /api/dashboard/monthly-statistics` — 12-month upcoming vs completed counts
- `GET /api/dashboard/city-statistics` — Event counts by city
- `GET /api/dashboard/location-density` — Area density & visitor totals
- `GET /api/dashboard/heatmap` — Coordinate intensity points

## Automated Integration Tests

```bash
cd Backend
mvn test
```

## Postman Testing

Import `Backend/postman/Event_Intelligence_Indore.postman_collection.json` into Postman. Running **Login Admin** automatically stores the JWT in `{{token}}` for subsequent `POST`, `PUT`, and `DELETE` requests.
