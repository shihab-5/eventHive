# EventHive API

EventHive is a RESTful event management API built with Express, TypeScript, and PostgreSQL. It supports role-based organizer and attendee accounts, event lifecycle management, ticket booking, and booking cancellation.

## Live deployment

- **API:** https://event-hive-plum.vercel.app
- **Health check:** https://event-hive-plum.vercel.app/

## Tech stack

- Node.js and Express
- TypeScript
- PostgreSQL (`pg`)
- JSON Web Tokens (`jsonwebtoken`)
- Password hashing (`bcrypt`)
- CORS and dotenv

## Features

- Register organizer or attendee accounts
- Authenticate with email and password
- Create, read, update, and delete events
- Restrict event management to organizers
- Book tickets as an attendee or organizer
- View bookings
- Cancel active bookings
- Automatically initialize PostgreSQL tables on server startup

## API base URL

Use the live deployment URL or your local server:

```text
https://event-hive-plum.vercel.app
http://localhost:5000
```

All API routes below are relative to the base URL.

## Authentication

Login returns a JWT in `data.token`. Send that token in the `Authorization` header for protected endpoints:

```http
Authorization: <jwt-token>
```

The API currently expects the raw JWT rather than a `Bearer <jwt-token>` prefix.

Roles:

- `organizer`: can create, update, and delete events
- `attendee`: can book tickets and manage their own bookings

## Local setup

### Prerequisites

- Node.js 18 or newer
- npm
- A PostgreSQL database

### 1. Clone and install

```bash
git clone https://github.com/shihab-5/eventHive.git
cd eventHive
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Set your PostgreSQL connection string and JWT settings in `.env`.

### 3. Run the API

Development mode with automatic restart:

```bash
npm run dev
```

Production-style build and start:

```bash
npm run build
npm start
```

The server listens on `PORT` and initializes the `users`, `events`, and `bookings` tables.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | HTTP server port. Defaults to the platform-provided value when deployed; local example uses `5000`. |
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. Use a long random value in production. |
| `JWT_EXPIRES_IN` | No | JWT lifetime, for example `7d` or `24h`. |

See [`.env.example`](./.env.example) for the template.

## Response format

Successful and error responses use this envelope:

```json
{
  "success": true,
  "message": "Response message",
  "data": {},
  "error": null
}
```

`data` and `error` may be omitted from some response paths, but the API generally includes both keys.

## Endpoint documentation

### Health check

#### `GET /`

Checks whether the server is running.

**Response `200`**

```json
{
  "success": true,
  "message": "server is running"
}
```

---

### Authentication

#### `POST /api/v1/auth/signup`

Registers a user.

**Request body**

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "strong-password",
  "role": "attendee"
}
```

`role` is optional and defaults to `attendee`. Supported values are `attendee` and `organizer`.

**Response `201`**

```json
{
  "success": true,
  "message": "user registered successfully",
  "data": {
    "id": 1,
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "attendee",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
}
```

**Errors**

- `409`: email is already registered
- `400`: registration or validation failure

#### `POST /api/v1/auth/login`

Authenticates a user and returns a JWT.

**Request body**

```json
{
  "email": "jane@example.com",
  "password": "strong-password"
}
```

**Response `200`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt-token>",
    "user": {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com",
      "role": "attendee"
    }
  }
}
```

**Errors**

- `403`: invalid email or password
- `500`: internal server error

---

### Events

#### `POST /api/v1/events`

Creates an event. Requires an organizer JWT.

**Headers**

```http
Authorization: <organizer-jwt-token>
Content-Type: application/json
```

**Request body**

```json
{
  "title": "TypeScript Conference",
  "description": "A day of TypeScript talks",
  "category": "Conference",
  "date": "2026-12-31T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 25
}
```

`available_seats` is initialized to `total_seats`.

**Response `201`**

```json
{
  "success": true,
  "message": "Event created Successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Conference",
    "description": "A day of TypeScript talks",
    "category": "Conference",
    "date": "2026-12-31T10:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "25.00",
    "organizer_id": 1,
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
}
```

**Errors**

- `401`: missing/invalid token or non-organizer role
- `400`: event validation failure

#### `GET /api/v1/events`

Returns all events. No authentication required.

**Response `200`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

#### `GET /api/v1/events/:id`

Returns one event and its organizer details. No authentication required.

**Path parameters**

- `id`: event ID

**Response `200`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Conference",
    "description": "A day of TypeScript talks",
    "category": "Conference",
    "date": "2026-12-31T10:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "25.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Jane Doe",
      "email": "jane@example.com"
    },
    "Created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
}
```

**Errors**

- `404`: event not found
- `500`: internal server error

#### `PATCH /api/v1/events/:id`

Updates an event. Requires an organizer JWT.

**Path parameters**

- `id`: event ID

**Request body**

Any supported field can be sent. Fields omitted from the request retain their existing values.

```json
{
  "title": "TypeScript Conference 2026",
  "location": "Chittagong",
  "total_seats": 120,
  "price": 30
}
```

`total_seats` cannot be lower than the number of tickets already sold.

**Response `200`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Conference 2026",
    "location": "Chittagong",
    "total_seats": 120,
    "available_seats": 100,
    "price": "30.00"
  }
}
```

**Errors**

- `401`: missing/invalid token or non-organizer role
- `400`: invalid seat capacity or invalid update data
- `404`: event not found
- `500`: internal server error

#### `DELETE /api/v1/events/:id`

Deletes an event. Requires an organizer JWT. Events that already have bookings cannot be deleted.

**Path parameters**

- `id`: event ID

**Response `200`**

```json
{
  "success": true,
  "message": "Event delete successfully",
  "data": null
}
```

**Errors**

- `401`: missing/invalid token or non-organizer role
- `400`: event has already been booked
- `500`: internal server error

---

### Bookings

#### `POST /api/v1/bookings`

Books tickets for an event. Requires an attendee or organizer JWT. Organizers cannot book their own events.

**Headers**

```http
Authorization: <jwt-token>
Content-Type: application/json
```

**Request body**

```json
{
  "event_id": "1",
  "tickets_booked": "2"
}
```

`tickets_booked` must be a positive integer.

**Response `201`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "50.00",
    "status": "confirmed",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
}
```

**Errors**

- `401`: missing/invalid token or role not allowed
- `403`: organizer attempted to book their own event
- `404`: event not found
- `400`: event date has passed or insufficient seats
- `500`: internal server error

#### `GET /api/v1/bookings`

Returns all bookings. Requires an attendee or organizer JWT.

**Headers**

```http
Authorization: <jwt-token>
```

**Response `200`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Conference",
        "date": "2026-12-31T10:00:00.000Z",
        "location": "Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "50.00",
      "status": "confirmed",
      "created_at": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

**Errors**

- `401`: missing/invalid token or role not allowed
- `500`: internal server error

#### `PATCH /api/v1/bookings/:id/cancel`

Cancels a booking and restores its seats. Requires an attendee or organizer JWT and the authenticated user must own the booking.

**Path parameters**

- `id`: booking ID

**Headers**

```http
Authorization: <jwt-token>
```

**Response `200`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "50.00",
    "status": "cancelled",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
}
```

**Errors**

- `401`: missing/invalid token or role not allowed
- `403`: booking belongs to another user
- `404`: booking not found
- `409`: booking has already been cancelled
- `400`: event date has passed
- `500`: internal server error

## Interview video

<!-- Interview video URL intentionally left blank for now. -->

## Project structure

```text
src/
├── app.ts                 # Express app and route mounting
├── server.ts              # Database initialization and server startup
├── config/index.ts        # Environment configuration
├── db/index.ts            # PostgreSQL pool and table initialization
├── middleware/auth.ts     # JWT and role authorization
├── modules/
│   ├── auth/              # Login
│   ├── users/             # Signup
│   ├── events/            # Event CRUD
│   └── bookings/          # Ticket booking and cancellation
└── utils/sendResponse.ts  # Shared response envelope
```

## Deployment

The repository includes `vercel.json` for Vercel deployment. The production entry point is `dist/server.js`, and the build is generated by `npm run build`.

## License

ISC
