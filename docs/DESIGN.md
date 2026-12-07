# Kambaz Quizzes: Design and User Guide

CS 5610 Web Development, Fall 2026, final project.
**Team:** Hengkim Seng (CS 5610-02).

| | |
|---|---|
| Live app | https://kambaz-next-js-ex2r-git-project-kimmy10.vercel.app |
| Live API | https://webdev-server-project-4sut.onrender.com |
| Frontend source | https://github.com/senghengkim/webdev-client/tree/project |
| Backend source | https://github.com/senghengkim/webdev-server/tree/project |

## 1. Goals

Kambaz is the Canvas-style learning management system built during the course (A1–A6). This project adds a
**Quizzes** section to it, following the Kambaz Quizzes requirements:

- **Faculty** create, edit, preview, publish and delete quizzes in the courses they teach. A quiz has
  Canvas-style settings and any number of multiple choice, true/false and fill-in-the-blank questions.
- **Students** see the published quizzes of the courses they are enrolled in, take them within the rules
  the faculty set (dates, access code, number of attempts), and come back later to see their score and
  answers.
- **Grades must be trustworthy.** A student must not be able to see the answers before submitting, change
  a submitted attempt, take more attempts than allowed, or see another student's answers.

## 2. Architecture

```
Browser ──► Next.js client (Vercel)  ──axios, withCredentials──►  Express API (Render)  ──Mongoose──►  MongoDB Atlas
            React pages + Zustand          session cookie           routes → DAOs → models            users, courses,
            stores                                                    requireRole checks               enrollments, quizzes,
                                                                                                       attempts, ...
```

- **Client:** Next.js 16 (App Router) and React 19, styled with Tailwind. Shared data (current user, courses,
  enrollments, quizzes) lives in **Zustand** stores. Rich text editing uses **TipTap**.
- **Server:** Node + Express in TypeScript. Each feature folder (`Kambaz/Quizzes`, `Kambaz/Attempts`, ...)
  has a Mongoose `schema.ts` and `model.ts`, a `dao.ts` with the database calls, and a `routes.ts` with the
  HTTP routes.
- **Sessions:** `express-session` keeps the signed-in user on the server. The browser only holds a session
  cookie (`SameSite=None; Secure` in production, because the client and API are on different domains).
  CORS only accepts requests from the client URLs listed in `CLIENT_URL`.

### Where the code is

| Area | Files |
|---|---|
| Quiz pages | `app/(kambaz)/courses/[cid]/quizzes/` (list), `[qid]/` (details), `[qid]/edit/` (editor), `[qid]/preview/`, `[qid]/take/`, `[qid]/results/` |
| Shared quiz UI | `[qid]/QuizTaker.tsx` (answering a quiz: preview, take and results), `[qid]/QuestionView.tsx` (one question) |
| Question editors | `[qid]/edit/questions/` (one editor per question type, plus `questionRules.ts`) |
| Rich text | `app/(kambaz)/components/RichTextEditor.tsx`, `RichTextView.tsx`, `components/rich-text/` |
| Client state and API calls | `app/(kambaz)/store/quizzesStore.ts`, `courses/[cid]/quizzes/client.ts` |
| Server quiz routes | `webdev-server/Kambaz/Quizzes/` (`routes.ts`, `dao.ts`, `access.ts`, `grade.ts`) |
| Server attempt routes | `webdev-server/Kambaz/Attempts/` |
| Role checks | `webdev-server/Kambaz/requireRole.ts` |

## 3. Data model

**`quizzes`**: one document per quiz, with its questions embedded in it.

| Field | Notes |
|---|---|
| `_id`, `course` | String ids, like the rest of Kambaz. A course has many quizzes. |
| `title`, `description` | Description is HTML from the rich text editor. New quizzes are "Unnamed Quiz". |
| `quizType`, `assignmentGroup` | Graded quiz / practice quiz / graded survey / ungraded survey; Quizzes / Exams / Assignments / Project. |
| `points` | Recomputed on every save as the sum of the questions' points. |
| `shuffleAnswers`, `timeLimit` | Time limit in minutes (0 = none). |
| `multipleAttempts`, `howManyAttempts` | Attempts allowed = `howManyAttempts` when multiple attempts is on, otherwise 1. |
| `showCorrectAnswers` | Immediately / after the last attempt / after the due date / never. |
| `accessCode` | Empty = no code. Never sent to students. |
| `oneQuestionAtATime`, `lockQuestionsAfterAnswering`, `webcamRequired` | Webcam is shown as a notice only. |
| `dueDate`, `availableDate`, `untilDate` | Dates (nullable). |
| `published` | Students only ever see published quizzes. |
| `questions[]` | `type` (multiple choice / true-false / fill in the blank), `title`, `points`, `question` (HTML), then per type: `choices[]` with one `correct`, `correctAnswer`, or `possibleAnswers[]` + `caseInsensitive`. |

**`attempts`**: one document per submission.

| Field | Notes |
|---|---|
| `quiz`, `course`, `user` | `user` always comes from the session, never from the request. |
| `attemptNumber` | 1, 2, 3... Unique per quiz + user + number, so a double-click can't create two attempts with the same number. |
| `answers[]` | What the student answered for each question, whether it was right, and the points earned. |
| `score`, `maxScore`, `submittedAt` | Filled in by the server. |

## 4. API

All routes need a signed-in user. Faculty means the `FACULTY` or `ADMIN` role.

| Method and path | Who | What |
|---|---|---|
| `GET /api/courses/:cid/quizzes` | signed in | The course's quizzes (students: published only, and only if enrolled) |
| `POST /api/courses/:cid/quizzes` | faculty | + Quiz: a new quiz with every default filled in |
| `GET /api/quizzes/:qid` | signed in | Faculty: the full quiz. Students: without the answers or the access code |
| `PUT /api/quizzes/:qid` | faculty | Save the editor (details and questions) |
| `PUT /api/quizzes/:qid/publish` | faculty | Publish / unpublish |
| `POST /api/quizzes/:qid/copy` | faculty | Copy a quiz into a course |
| `DELETE /api/quizzes/:qid` | faculty | Delete a quiz and its attempts |
| `POST /api/quizzes/:qid/access-code` | signed in | Check an access code before starting |
| `POST /api/quizzes/:qid/attempts` | student | Submit answers; the server grades and saves the attempt |
| `GET /api/quizzes/:qid/attempts/latest` | signed in | My latest attempt, attempts used and allowed, and the answer key when allowed |
| `GET /api/courses/:cid/attempts/latest` | signed in | My latest score on each quiz in a course (for the Quiz List) |

## 5. Design decisions

1. **The server grades.** The browser only sends the answers; the server loads the quiz from the database,
   grades it (`Kambaz/Quizzes/grade.ts`) and stores the score. A student can't send a fake score.
2. **Students never receive the answer key** until the quiz's Show Correct Answers setting allows it.
   `toStudentQuiz` removes the correct answers and the access code from every quiz sent to a student.
3. **Every rule is checked twice.** The pages hide what a user may not do (no + Quiz for students, no Start
   button when attempts are used up), and the server checks the same rules again (role, enrollment, dates,
   access code, attempts left), because anyone can call the API directly.
4. **Attempts belong to the session user.** The API never takes a user id for attempts, so one student
   can't read or write another student's answers. There is no route to edit or delete an attempt.
5. **Questions are embedded in their quiz.** They are always loaded and saved together with the quiz, so
   one document keeps it simple and makes saving atomic.
6. **Attempts are a separate collection.** Each student's submissions grow over time and are read per
   student, so they get their own documents instead of growing the quiz document.
7. **Preview is never saved.** Faculty preview with the same `QuizTaker` component students use, graded in
   the browser with the same grading code, so the preview matches what students get without creating
   attempts.
8. **Edit on a draft.** The editor works on a copy of the quiz; nothing reaches the database until Save or
   Save & Publish, and Cancel throws the copy away. Save is blocked while a question is still open in the
   Questions tab, so half-finished edits aren't lost or saved by accident.
9. **Rich text is safe to display.** Quiz and question text is HTML from TipTap. It is shown with the same
   TipTap extension list, which drops any tag or attribute it doesn't know, so pasted scripts can't run.
10. **A separate deployment.** The project lives on a `project` branch in both repositories with its own
    Render service and Vercel branch URL, so the graded A6 deployment stays unchanged.

## 6. User guide

### Getting started
1. Open the live app and click **Open Kambaz**, then **Sign up**. Pick **Faculty** or **Student** in the
   role dropdown. (The API is on Render's free tier, so the first request after a quiet period can take
   about a minute.)
2. **Faculty:** on the Dashboard, fill in a course name and click **Add**. You see only the courses you
   created.
3. **Students:** on the Dashboard, click **Browse all courses** and **Enroll** in a course. You see only
   the courses you're enrolled in.

### Faculty: building a quiz
1. Open a course, click **Quizzes**, then **+ Quiz**. A new "Unnamed Quiz" opens in the editor.
2. **Details tab:** title, instructions (rich text), quiz type, assignment group, shuffle answers, time limit,
   multiple attempts, show correct answers, access code, one question at a time, webcam required,
   lock questions after answering, and the Due / Available from / Until dates.
3. **Questions tab:** **+ New Question** adds a multiple choice question at the bottom. Change the type in
   the dropdown.
   - *Multiple choice:* add or remove choices and pick the one correct answer with its radio button.
   - *True/false:* pick True or False as the correct answer.
   - *Fill in the blank:* add every accepted answer; tick case-insensitive to ignore upper/lower case.
   - **Update Question** keeps the question; **Cancel** throws away the changes.
4. **Save** goes to the quiz details. **Save & Publish** also publishes the quiz and goes to the Quiz List.
   **Cancel** leaves without saving.
5. On the **Quiz List**, 🚫 means unpublished (students can't see it); click it to publish (✅). The ⋮ menu
   has Edit, Delete, Publish/Unpublish and Copy. **Sort by** above the list sorts by name, due date or
   available date.
6. On the quiz details page, **Preview** lets you take the quiz as a student would. After Submit you see the
   score and which questions were wrong. Nothing is saved. **Edit Quiz** goes back to the Questions tab.

### Students: taking a quiz
1. Open a course and click **Quizzes**. Each quiz shows whether it's available, its due date, points,
   number of questions, and your score from your last attempt.
2. Open a quiz and click **Start Quiz**. If the quiz has an access code, enter it first.
3. Answer the questions. Depending on the settings: a timer submits the quiz automatically when time runs
   out; one question at a time with Previous / Next; and with locked questions you can't go back.
4. **Submit.** The results page shows when you submitted, your score, and each question marked ✓ (green)
   or ✗ (red). The correct answers appear only when your instructor allows it.
5. With multiple attempts, **Take the Quiz Again** starts a new attempt. Only your latest attempt is shown.
   When all attempts are used, the quiz can't be taken again, and submitted answers can never be changed.

## 7. Testing

Each rubric line was checked in the browser as faculty and as students while it was built. The server rules
(roles, enrollment, dates, access code, attempt limits, hidden answers, per-student attempts) were also
checked by calling the API directly as each kind of user. On the deployed API, CORS and the sign-in checks
were confirmed (the client's URL is accepted, other sites are refused, and quiz routes answer 401 when
signed out).
