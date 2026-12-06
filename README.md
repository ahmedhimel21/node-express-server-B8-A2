# EventHive

A RESTful event management and ticket booking API built with **Node.js,
Express.js, TypeScript, and PostgreSQL**. EventHive allows users to
register and log in, organizers to manage events, and authenticated
users to book and manage event tickets.

## Table of Contents

- [Project Overview](#project-overview)
- [Live Deployment](#live-deployment)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Authentication and
  Authorization](#authentication-and-authorization)
- [API Documentation](#api-documentation)
- [Business Rules](#business-rules)
- [Postman Collection](#postman-collection)
- [Interview Video](#interview-video)

## Project Overview

EventHive is an event management and ticket booking backend. It
provides role-based access for attendees and organizers:

- **Attendees** can browse events, book tickets, view their bookings,
  and cancel their own bookings.
- **Organizers** can create events, update and delete events they own,
  and manage event availability.

The API uses PostgreSQL to store users, events, and bookings, and
JWT-based authentication to protect private endpoints.

## Live Deployment

**Production API URL:** \[https://node-express-server-b8-a2.vercel.app\]

The API routes use the `/api/v1` prefix. For example:

```text
https://node-express-server-b8-a2.vercel.app/api/v1
```

## Technology Stack

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- `pg` (node-postgres)
- JSON Web Token (JWT)
- bcrypt

## Features

- User registration and login
- Password hashing
- JWT authentication
- Role-based authorization (`attendee` and `organizer`)
- Event creation, listing, details, updating, and deletion
- Event search by title and description
- Ticket booking with seat availability checks
- View authenticated user's bookings
- Booking cancellation and seat restoration
- Ownership checks for organizer-managed events
- PostgreSQL foreign-key relationships and cascading deletion of
  bookings when an eligible event is deleted

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js (use the version required by your project)
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone <https://github.com/ahmedhimel21/node-express-server-B8-A2>
cd <node-express-server-B8--A2>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the database

Create a PostgreSQL database for the project. For example:

```sql
CREATE DATABASE eventhive;
```

Use the connection string for this database in your environment
configuration.

### 4. Configure environment variables

Create a `.env` file in the project root and add the variables shown
below.

## Environment Variables

Create a `.env.example` file with this template:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/eventhive
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

Copy `.env.example` to `.env` and update the values for your local
environment.

```bash
cp .env.example .env
```

**Important:** Never commit your real `.env` file, database password, or
JWT secret to Git. Make sure `.env` is included in `.gitignore`.

> The variable names above reflect the configuration used in the project
> requirements. If your application currently uses different environment
> variable names, update this example to match your actual
> configuration.

## Running the Project

Use the scripts configured in your `package.json`.

For example, if your project defines these scripts:

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start
```

The local API base URL in the Postman collection is represented by the
`event-hive-local` environment variable. A typical local base URL, if
your server uses port 5000, is:

```text
http://localhost:5000/api/v1
```

Update the port or base URL if your project configuration differs.

## Authentication and Authorization

The API uses JWT bearer-token authentication for protected endpoints.

Send the token in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### User roles

---

Role Permissions

---

`attendee` Browse events, book tickets, view
own bookings, and cancel own
bookings

`organizer` Create events and update or delete
events they own

---

### Authentication errors

- `401 Unauthorized`: token is missing, invalid, or expired.
- `403 Forbidden`: the authenticated user does not have the required
  role or ownership permission.

## API Documentation

All endpoints below are relative to:

```text
/api/v1
```

For local development, the full URL may look like:

```text
http://localhost:5000/api/v1
```

### Common response format

Successful responses use this general structure:

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

Error responses use this general structure:

```json
{
  "success": false,
  "message": "An error occurred"
}
```

Some validation errors may also include an `errors` array.

---

## 1. Authentication

Authentication endpoints are public.

### Register a user

Registers a new user account.

- **Method:** `POST`
- **Endpoint:** `/auth/signup`
- **Access:** Public
- **Success:** `201 Created`

**Request body:**

```json
{
  "name": "Harry Potter",
  "email": "harry@gmail.com",
  "password": "harry@1234"
}
```

The role may be supplied if the API permits it; otherwise, the account
uses the default role configured by the application.

**Possible errors:**

- `400 Bad Request` --- invalid or missing input.
- `409 Conflict` --- email address is already registered.

### Login user

Authenticates a registered user and returns an access token.

- **Method:** `POST`
- **Endpoint:** `/auth/login`
- **Access:** Public
- **Success:** `200 OK`

**Request body:**

```json
{
  "email": "harry@gmail.com",
  "password": "harry@1234"
}
```

**Possible errors:**

- `400 Bad Request` --- invalid request data.
- `401 Unauthorized` --- incorrect email or password.

---

## 2. Events

### Create an event

Creates an event. The authenticated organizer is assigned as the event
owner.

- **Method:** `POST`
- **Endpoint:** `/events`
- **Access:** Protected --- `organizer`
- **Authorization:** Bearer token
- **Success:** `201 Created`

**Request body:**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

The initial `available_seats` value is set from `total_seats`.

**Possible errors:**

- `400 Bad Request` --- validation failure.
- `401 Unauthorized` --- missing or invalid token.
- `403 Forbidden` --- user is not an organizer.

### Get all events

Returns the available event list. The API requirements also support
searching by event title and description.

- **Method:** `GET`
- **Endpoint:** `/events`
- **Access:** Public
- **Success:** `200 OK`

### Get a single event

Returns details for one event, including its organizer information as
supported by the API.

- **Method:** `GET`
- **Endpoint:** `/events/:id`
- **Access:** Public
- **Success:** `200 OK`

**Example:**

```http
GET /events/10
```

**Possible errors:**

- `400 Bad Request` --- invalid event ID.
- `404 Not Found` --- event does not exist.

### Update an event

Updates one or more fields of an event. Only the organizer who created
the event can update it.

- **Method:** `PATCH`
- **Endpoint:** `/events/:id`
- **Access:** Protected --- event-owning `organizer`
- **Authorization:** Bearer token
- **Success:** `200 OK`

**Example request body (partial update):**

```json
{
  "total_seats": 60
}
```

Other updatable fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

When `total_seats` is changed, the API must preserve the number of
already confirmed tickets and recalculate available seats. The new total
cannot be lower than the number of confirmed tickets.

**Possible errors:**

- `400 Bad Request` --- empty body, invalid fields or values, or total
  seats below confirmed tickets.
- `401 Unauthorized` --- missing or invalid token.
- `403 Forbidden` --- user is not an organizer or does not own the
  event.
- `404 Not Found` --- event does not exist.

### Delete an event

Deletes an event if it has no confirmed bookings. Cancelled bookings
associated with the event are removed through the database's
`ON DELETE CASCADE` relationship.

- **Method:** `DELETE`
- **Endpoint:** `/events/:id`
- **Access:** Protected --- event-owning `organizer`
- **Authorization:** Bearer token
- **Success:** `200 OK`

**Example:**

```http
DELETE /events/12
```

**Success response:**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Possible errors:**

- `400 Bad Request` --- the event has one or more confirmed bookings.
- `401 Unauthorized` --- missing or invalid token.
- `403 Forbidden` --- user does not own the event.
- `404 Not Found` --- event does not exist.

---

## 3. Bookings

### Book event tickets

Books tickets for an event for the authenticated user.

- **Method:** `POST`
- **Endpoint:** `/bookings`
- **Access:** Protected --- authenticated user
- **Authorization:** Bearer token
- **Success:** `201 Created`

**Request body:**

```json
{
  "event_id": 12,
  "tickets_booked": 2
}
```

**Business rules:**

- The event must exist.
- An organizer cannot book their own event.
- The event date must not have passed.
- Requested tickets must be available.
- The booking total is calculated using the event price.
- Available seats are reduced when the booking succeeds.

**Possible errors:**

- `400 Bad Request` --- invalid booking data, event has passed, or
  insufficient seats.
- `401 Unauthorized` --- missing or invalid token.
- `403 Forbidden` --- organizer attempts to book their own event.
- `404 Not Found` --- event does not exist.

### Get the authenticated user's bookings

Returns bookings belonging to the authenticated user.

- **Method:** `GET`
- **Endpoint:** `/bookings`
- **Access:** Protected --- authenticated user
- **Authorization:** Bearer token
- **Success:** `200 OK`

The response includes booking information and the related event details
supported by the API.

### Cancel a booking

Cancels a booking owned by the authenticated user.

- **Method:** `PATCH`
- **Endpoint:** `/bookings/:id/cancel`
- **Access:** Protected --- booking owner
- **Authorization:** Bearer token
- **Success:** `200 OK`

**Example:**

```http
PATCH /bookings/9/cancel
```

**Business rules:**

- The booking must exist.
- Only the booking owner can cancel it.
- A cancelled booking cannot be cancelled again.
- The event must not have passed.
- When cancellation succeeds, the booked seats are returned to the
  event's available-seat count.

**Possible errors:**

- `400 Bad Request` --- event has already passed.
- `401 Unauthorized` --- missing or invalid token.
- `403 Forbidden` --- booking belongs to another user.
- `404 Not Found` --- booking does not exist.
- `409 Conflict` --- booking is already cancelled.

---

## API Endpoint Summary

Method Endpoint Access Purpose

---

`POST` `/auth/signup` Public Register a user
`POST` `/auth/login` Public Log in a user
`POST` `/events` Organizer Create an event
`GET` `/events` Public Get/search events
`GET` `/events/:id` Public Get event details
`PATCH` `/events/:id` Event-owning organizer Update an event
`DELETE` `/events/:id` Event-owning organizer Delete an event
`POST` `/bookings` Authenticated Book event tickets
`GET` `/bookings` Authenticated Get own bookings
`PATCH` `/bookings/:id/cancel` Booking owner Cancel a booking

## Business Rules

- Passwords are stored as bcrypt hashes, not plain text.
- Protected routes require a valid JWT.
- Organizers can manage only events they created.
- Attendees and organizers can view only their own bookings.
- Available seats must never become negative or exceed the event's
  total seats.
- Only confirmed bookings count as sold tickets when changing event
  capacity or deciding whether an event can be deleted.
- An event with confirmed bookings cannot be deleted.
- Cancelled bookings are deleted automatically when their parent event
  is deleted, through the `ON DELETE CASCADE` foreign key.
- Booking and cancellation operations should use database transactions
  to keep booking records and seat counts consistent.

## Postman Collection

A Postman collection is provided for testing the API.

It includes requests for:

- User registration and login
- Creating, listing, retrieving, updating, and deleting events
- Booking tickets
- Retrieving user bookings
- Cancelling bookings

Import the [Download Postman Collection](./Events-hive.postman_collection.json) collection into
Postman. Configure the collection environment variables for your local
and production API base URLs, and provide organizer and attendee JWT
tokens for protected requests.

The collection uses these variable names:

- `events-hive-local`
- `events-hive-prod`
- `organizer-token`
- `attendee-token`

## Author

**Name:** \[Sahabuddin Ahmed\]

**GitHub:** \[https://github.com/ahmedhimel21\]
