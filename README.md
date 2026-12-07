# Kambaz Quizzes (Next.js client)

CS 5610 Web Development, Fall 2026, final project: a **Quizzes** section for Kambaz, the Canvas-style
learning management system built during the course.

**Built by:** Hengkim Seng (CS 5610-02), individual project

| | |
|---|---|
| Live app | https://kambaz-next-js-ex2r-git-project-kimmy10.vercel.app |
| Live API | https://webdev-server-project-4sut.onrender.com |
| This repo (client) | https://github.com/senghengkim/webdev-client/tree/project |
| Server repo | https://github.com/senghengkim/webdev-server/tree/project |
| Design and user guide | [docs/DESIGN.md](docs/DESIGN.md) |

> **The final project is on the `project` branch.** `main` and the assignment branches (`a2`–`a5`, `ch6`)
> hold the course assignments.

## What it does

- **Faculty** create quizzes in their courses: Canvas-style settings (time limit, multiple attempts, access
  code, shuffle, one question at a time, lock questions, show correct answers, due/available/until dates)
  and multiple choice, true/false and fill-in-the-blank questions with rich text.
- **Faculty** publish/unpublish, copy, sort and delete quizzes, and preview a quiz as a student would.
- **Students** take published quizzes in the courses they're enrolled in. The server checks the rules,
  grades the attempt and saves it. Students see their latest score and answers marked ✓ / ✗.

See [docs/DESIGN.md](docs/DESIGN.md) for the architecture, data model, API, design decisions and a full
user guide.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Zustand, axios, TipTap (rich text).
The API is a separate Node / Express / MongoDB server ([webdev-server](https://github.com/senghengkim/webdev-server/tree/project)).

## Run it locally

You need Node.js and the server running (see the server repo's README).

```bash
git clone -b project https://github.com/senghengkim/webdev-client.git
cd webdev-client
npm install
```

Create `.env.local` (git-ignored) with the server's address:

```
NEXT_PUBLIC_HTTP_SERVER=http://localhost:4000
```

Then:

```bash
npm run dev
```

Open http://localhost:3000. The landing page links to Kambaz (Sign in / Sign up) and the Labs.

## Where the code is

| Area | Folder |
|---|---|
| Landing page | `app/page.tsx` |
| Kambaz (account, dashboard, courses) | `app/(kambaz)/` |
| Quizzes | `app/(kambaz)/courses/[cid]/quizzes/` |
| Rich text editor | `app/(kambaz)/components/RichTextEditor.tsx`, `app/(kambaz)/components/rich-text/` |
| Zustand stores | `app/(kambaz)/store/` |
| Labs (course exercises) | `app/labs/` |
