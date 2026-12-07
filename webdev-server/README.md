# Kambaz Quizzes (Node / Express server)

The HTTP API for Kambaz Quizzes, the CS 5610 Web Development (Fall 2026) final project.

**Built by:** Hengkim Seng (CS 5610-02), individual project

| | |
|---|---|
| Live API | https://webdev-server-project-4sut.onrender.com |
| Live app | https://kambaz-next-js-ex2r-git-project-kimmy10.vercel.app |
| This repo (server) | https://github.com/senghengkim/webdev-server/tree/project |
| Client repo | https://github.com/senghengkim/webdev-client/tree/project |
| Design and user guide | [DESIGN.md in the client repo](https://github.com/senghengkim/webdev-client/blob/project/docs/DESIGN.md) |

> **The final project is on the `project` branch.** `main` and the assignment branches hold the course
> assignments.

## Tech stack

Node.js, Express 5, TypeScript (run with `tsx`), MongoDB with Mongoose, `express-session` for sign-in,
`cors`. Deployed on Render, with the database on MongoDB Atlas.

## Run it locally

You need Node.js and MongoDB running on your machine.

```bash
git clone -b project https://github.com/senghengkim/webdev-server.git
cd webdev-server
npm install
cp .env.example .env
```

`.env` is git-ignored. The example's values work for local development:

| Variable | What it is |
|---|---|
| `SERVER_ENV` | `development` locally (plain cookies over http). Anything else turns on `SameSite=None; Secure` cookies for production. |
| `CLIENT_URL` | The client site(s) allowed by CORS, comma-separated, e.g. `http://localhost:3000` |
| `SESSION_SECRET` | Any long random phrase |
| `DATABASE_CONNECTION_STRING` | `mongodb://127.0.0.1:27017/kambaz` locally; your Atlas URI on Render (set it in Render's dashboard, never in a file) |
| `PORT` | Optional; defaults to 4000 |

Then:

```bash
npm run dev
```

The API runs on http://localhost:4000.

## How it's organized

Each feature has its own folder in `Kambaz/`:

| File | Job |
|---|---|
| `schema.ts` | The Mongoose schema (the shape of a document) |
| `model.ts` | The Mongoose model for its collection |
| `dao.ts` | Database functions (find, create, update, delete) |
| `routes.ts` | The HTTP routes, which check who's asking and call the DAO |

Folders: `Users`, `Courses`, `Modules`, `Assignments`, `Enrollments`, and for the final project `Quizzes`
(quizzes with their questions embedded; `grade.ts` grades a submission, `access.ts` decides who may see a
quiz) and `Attempts` (students' graded submissions). `requireRole.ts` is the middleware that only lets
certain roles call a route.

## Quiz API

All routes need a signed-in user. Faculty means the `FACULTY` or `ADMIN` role.

| Method and path | Who | What |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | signed in | The course's quizzes (students: published only, and only if enrolled) |
| `POST /api/courses/:cid/quizzes` | faculty | Create a quiz with every default filled in |
| `GET /api/quizzes/:qid` | signed in | Faculty: the full quiz. Students: without the answers or the access code |
| `PUT /api/quizzes/:qid` | faculty | Save a quiz (details and questions) |
| `PUT /api/quizzes/:qid/publish` | faculty | Publish / unpublish |
| `POST /api/quizzes/:qid/copy` | faculty | Copy a quiz into a course |
| `DELETE /api/quizzes/:qid` | faculty | Delete a quiz and its attempts |
| `POST /api/quizzes/:qid/access-code` | signed in | Check an access code |
| `POST /api/quizzes/:qid/attempts` | student | Submit answers; the server grades and saves the attempt |
| `GET /api/quizzes/:qid/attempts/latest` | signed in | My latest attempt, attempts used / allowed, and the answer key when allowed |
| `GET /api/courses/:cid/attempts/latest` | signed in | My latest score on each quiz in a course |

The server grades every attempt itself and never sends students the answer key before the quiz's
"Show Correct Answers" setting allows it. Attempts always belong to the signed-in user from the session.
