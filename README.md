# CIS 3339 Homework 1 – Student Management System (Vue 3 + Express + MongoDB)

A full-stack student, course and enrollment manager.

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) via Mongoose

## Required Software

| Software | Version |
| --- | --- |
| Node.js | 18 or newer (20+ recommended) |
| npm | comes with Node.js |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| Web browser | any modern browser |

## Environment Variables

The real `.env` file is committed in the project root:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGODB_URI` | Local MongoDB connection string (no credentials) | `mongodb://127.0.0.1:27017/cis3339_homework1` |
| `PORT` | Port the Express server listens on | `3000` |

## Start MongoDB Community Edition

The database does **not** need to exist. The app creates the `cis3339_homework1` database, the `students`, `courses` and `enrollments` collections, and every unique index automatically on startup.

- **Windows:** MongoDB normally runs as the "MongoDB" Windows service. If it is stopped, run `net start MongoDB` in an Administrator terminal, or start it from *Services*.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`
- **Any OS (manual):** `mongod --dbpath <some-empty-folder>`

## Install, Build and Run (Production)

From the project root:

```bash
npm install        # installs root, backend/ and frontend/ dependencies (postinstall)
npm run build      # builds the Vue app into frontend/dist
npm start          # starts Express, which serves the API and the built Vue app
```

Then open **http://localhost:3000** in your browser.

Routes such as http://localhost:3000/students can be refreshed directly. Express returns `index.html` for every non-API route.

### Development mode (optional)

```bash
npm run dev:backend    # terminal 1 – API on http://localhost:3000
npm run dev:frontend   # terminal 2 – Vite dev server on http://localhost:5173 (proxies /api)
```

## Project Structure

```
.
├── .env                      # local MongoDB config (committed, no secrets)
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── server.js             # Express app, MongoDB connection, static hosting, error handler
│   ├── utils.js              # HttpError, validation helpers
│   ├── models/               # Mongoose schemas: Student, Course, Enrollment
│   └── routes/               # REST routes for students, courses, enrollments
└── frontend/
    ├── vite.config.js
    └── src/
        ├── main.js, App.vue, api.js, style.css
        ├── router/           # Vue Router (history mode)
        ├── stores/           # Pinia setup stores: students, courses, enrollments, notifications
        ├── composables/      # useDeleteAction (shared confirm/delete/notify logic)
        ├── components/       # reusable UI components (forms, tables, selects, status, toasts)
        └── views/            # Home, Students, Courses, Enrollments, NotFound
```

## Data Model

| Collection | Fields | Constraints |
| --- | --- | --- |
| `students` | `studentId`, `name`, `phone`, `zip` | `studentId` unique, digits only; ZIP 5 digits; all required |
| `courses` | `courseId`, `name` | `courseId` unique (stored upper case); both required |
| `enrollments` | `student` (ObjectId → students), `course` (ObjectId → courses) | unique compound index on `{student, course}` |

**Data integrity**

- An enrollment can only be created for an existing student and an existing course (404 otherwise).
- Deleting a student deletes all of that student's enrollments.
- Deleting a course deletes all enrollments in that course.
- Duplicate students, courses and enrollments are rejected with **409 Conflict**. The app checks for duplicates before inserting, and the unique indexes enforce it in the database.

## REST API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| GET | `/api/students?search=jo` | List students, or search by name (partial, case-insensitive) or exact ID |
| GET | `/api/students/:studentId` | Get one student |
| POST | `/api/students` | Add a student `{ name, studentId, phone, zip }` |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments |
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Add a course `{ courseId, name }` |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments |
| GET | `/api/enrollments?courseId=CIS 3339` | List students enrolled in a course |
| POST | `/api/enrollments` | Enroll `{ studentId, courseId }` |
| DELETE | `/api/enrollments/:id` | Remove a single enrollment |

Status codes: `200` OK, `201` Created, `400` validation error, `404` not found, `409` duplicate, `503` database unavailable, `500` unexpected error. Every error response has the shape `{ "error": "message" }`.

## Features

- **Students:** add (with client- and server-side validation), search, list, and delete with confirmation
- **Courses:** add, list, delete with confirmation, and a link to each course's roster
- **Enrollments:** student and course dropdowns filled from the database, duplicate-enrollment prevention, course roster, and unenroll
- **UI:** consistent layout and navigation, responsive at mobile widths (collapsing menu, stacked tables), labelled and accessible controls, plus loading, empty, success (toast) and error states
