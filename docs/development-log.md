# Development log

A short record of what was built in each step of the project. Each entry matches
one commit in the repository, so the history of the work can be followed from
the first line of code to the finished app.

## Step 1: project skeleton, routing and layout

- Created the Vite + React project and installed `react-router-dom` and `axios`.
- Added `src/router.jsx` with every route of the app, all rendered inside one
  `RootLayout`.
- Built `RootLayout` (sidebar + content area) and `Sidebar` with `NavLink`
  active states.
- Added placeholder pages for dashboard, courses, tasks, profile and a
  "page not found" page for unknown URLs.
- Added global styles and theme colours in `src/index.css`; component styles use
  CSS Modules.
- Verified: `npm run build` succeeds and every route renders the expected page.

## Step 2: mock Axios API, seed data and shared context

- Added seed data (4 courses, 9 tasks, 1 student profile) in `src/data/seedData.js`.
- Built `src/api/mockBackend.js`: a local backend that keeps data in
  `localStorage` and answers REST requests for courses, tasks (including
  `PATCH /tasks/:id/status`) and the profile with real status codes.
- Built `src/api/httpClient.js`: a real Axios instance whose adapter is replaced
  by the mock backend, with a short delay so loading states are visible.
- Added one API file per resource (`coursesApi`, `tasksApi`, `profileApi`).
- Added `CampusProvider` + `useCampus()` to share courses, tasks, profile and
  all add/edit/delete actions across the app.
- Added `scripts/check-mock-api.mjs` to check every mock endpoint from the
  command line.
- Verified: all mock API checks pass, lint is clean, and the dashboard shows
  "4 courses and 9 tasks loaded from the API."

## Step 3: dashboard

- Turned the dashboard into the real overview screen:
  - five stat cards: total courses, total tasks and one card per status
    (To Do, In Progress, Completed);
  - **Upcoming deadlines**: unfinished tasks due today or later, nearest first,
    with course, due date, priority and a "Due tomorrow" style hint;
  - **Recently updated**: the latest changed tasks with their status;
  - quick links to Courses, Tasks and Profile.
- Added shared tones for badges and cards through the `Badge` and `StatCard`
  components, plus task status/priority options with labels and tones in
  `src/constants/taskOptions.js`.
- Added `src/utils/dateHelpers.js` for formatting due dates and comparing them
  with today.
- Added `updatedAt` to every task (seed data and mock backend).
- Verified: lint clean, build passes, and the dashboard shows 4 courses,
  9 tasks (4 To Do / 2 In Progress / 3 Completed), six upcoming deadlines in
  date order and recent tasks.
