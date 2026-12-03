# EventHive API

A modular backend REST API for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

- **Live Deployment URL:** https://eventhive-api-psi.vercel.app/
- **Interview Video Link:** `<your-interview-video-link>`

---

## Tech Stack

| Technology | Detail |
| --- | --- |
| Node.js | LTS runtime |
| TypeScript | Strict mode (`strict: true`) |
| Express 5 | Feature-based modular architecture |
| PostgreSQL | Native `pg` (`Pool`), raw parameterized SQL — no ORM |
| bcrypt | Password hashing (10 salt rounds) |
| jsonwebtoken | JWT generation & verification |
| Zod | Request validation |

---

## Folder Structure

```text
├── .env.example
├── package.json
├── README.md
├── schema.sql
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   └── error.middleware.ts
    ├── modules/
    │   ├── auth/
    │   ├── event/
    │   └── booking/
    ├── types/
    │   └── express.d.ts
    └── utils/
```

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd EventHive
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/eventhive
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
PORT=3000
```

### 3. Create database tables

```bash
psql "$DATABASE_URL" -f schema.sql
```

### 4. Run the server

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

---

## Authentication

Protected endpoints require a JWT in the `Authorization` header. Both formats are accepted:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

---

## API Endpoints

Base URL: `/api/v1`

### Auth

#### POST /api/v1/auth/signup
- **Access:** Public
- **Body:**
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }
  ```
  > `role` is optional and defaults to `attendee`
- **Response `201`:**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
    }
  }
  ```
- **Errors:** `400` Validation · `409` Email already registered

---

#### POST /api/v1/auth/login
- **Access:** Public
- **Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }
  ```
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer"
      }
    }
  }
  ```
- **Errors:** `400` Validation · `401` Invalid email or password

---

### Events

#### POST /api/v1/events
- **Access:** Protected — `organizer` only
- **Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.00
  }
  ```
- **Response `201`:**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Errors:** `400` Validation · `401` Unauthorized · `403` Not an organizer

---

#### GET /api/v1/events
- **Access:** Public
- **Query:** `?search=<term>` (optional) — case-insensitive match on `title` or `description`
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [{ ... }]
  }
  ```

---

#### GET /api/v1/events/:id
- **Access:** Public
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Errors:** `400` Invalid ID · `404` Event not found

---

#### PATCH /api/v1/events/:id
- **Access:** Protected — organizer who created the event
- **Body:** Any subset of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required)
  ```json
  {
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }
  ```
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 60,
      "available_seats": 60,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T11:00:00.000Z"
    }
  }
  ```
- **Errors:** `400` Validation / empty body / `total_seats` below tickets sold · `401` · `403` · `404`

---

#### DELETE /api/v1/events/:id
- **Access:** Protected — organizer who created the event
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Errors:** `400` Has confirmed bookings · `401` · `403` · `404`

---

### Bookings

#### POST /api/v1/bookings
- **Access:** Protected — `attendee` or `organizer` (organizer cannot book own event)
- **Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Response `201`:**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```
- **Errors:** `400` Validation / event passed / insufficient seats · `401` · `403` Organizer booking own event · `404` Event not found

---

#### GET /api/v1/bookings
- **Access:** Protected — returns bookings of the authenticated user, newest first
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Masterclass",
          "date": "2026-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```
- **Errors:** `401` Unauthorized

---

#### PATCH /api/v1/bookings/:id/cancel
- **Access:** Protected — booking owner only
- **Response `200`:**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
- **Errors:** `400` Invalid ID / event passed · `401` · `403` · `404` · `409` Already cancelled

---

## Error Response Format

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Too small: expected number to be >0"
    }
  ]
}
```
