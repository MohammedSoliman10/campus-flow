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
