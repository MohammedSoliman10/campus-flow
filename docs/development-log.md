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
