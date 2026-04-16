# Booking Backend (Express + MongoDB)

This backend matches the **data structures used in the frontend**:

- `User`: `{ name, email, phone, gender, dob, age, password }`
- `Appointment`: `{ doctor, city, category, date, time }`
- `Doctor`: fields based on `src/data/doctors.js`

Even though the current frontend uses `localStorage` (no API calls), this backend provides a clean REST API so you can switch the frontend to real persistence.

## Setup

### 1) Install dependencies

```bash
cd backend
npm install
```

### 2) Configure environment

```bash
copy .env.example .env
```

Edit `.env` if needed (MongoDB URI, JWT secret, etc).

### 3) Start MongoDB

Make sure MongoDB is running locally, or set `MONGODB_URI` to your hosted Mongo connection string.

### 4) Seed doctors (optional but recommended)

```bash
npm run seed
```

### 5) Run the server

Dev (auto-reload):

```bash
npm run dev
```

Prod:

```bash
npm start
```

Server defaults to `http://localhost:5000`.

## API

Base path: `/api`

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)

### Doctors

- `GET /api/doctors?city=Delhi&category=Dentist`
- `GET /api/doctors/:id`

### Appointments (Bearer token)

- `POST /api/appointments`
- `GET /api/appointments`
- `DELETE /api/appointments/:id`

## Response shape

Successful responses:

```json
{ "ok": true, "data": { } }
```

Error responses:

```json
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

