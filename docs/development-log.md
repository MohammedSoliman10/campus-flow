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

## Step 4: courses management (CRUD)

- Built the **Courses** page: a card per course with its name, code,
  instructor, description, number of tasks and View / Edit / Delete buttons.
- Built the **course form** used by both `/courses/new` and
  `/courses/:courseId/edit`: validation messages under each field, an error
  banner if the API refuses the save, a "Saving..." state and autofocus on
  the first field (`useRef` bonus).
- Built the **course detail** page: course info, its task list with priority
  and status badges, an "Add task" link, and Edit / Delete buttons.
- Added the reusable **`ConfirmModal`** with `createPortal` (bonus): it is
  rendered into `document.body`, focuses **Cancel** first so Enter does not
  delete by accident, closes on Escape or backdrop click, and shows the API
  error if the delete fails.
- Deleting a course warns how many of its tasks will be deleted too, and
  the mock backend removes those tasks together with the course.
- Added shared pieces: `LoadStatus` (loading / error with "Try again" /
  content), `Notice` (auto-dismissing success message shown in `RootLayout`),
  `FormField`, `NotFoundMessage`, shared button classes and message wording
  in `src/utils/messages.js`.
- Verified with headless Chrome: create, reload persistence, edit, delete
  from the detail page, delete from the list (with task warning), Escape and
  focus behaviour of the portal modal, unknown course ids, and dashboard
  totals after deleting. All 23 checks pass with no browser errors.

## Step 5: tasks management (CRUD)

- Built the **Tasks** page: each task row shows its title, course, due date
  with a "Due tomorrow" style hint (red when overdue and not completed), a
  priority badge, an inline status dropdown and View / Edit / Delete buttons.
  Rows are listed nearest due date first for now.
- Added **`StatusSelect`**: changing the dropdown sends
  `PATCH /tasks/:id/status` through the shared context and shows a success
  notice ("... is now Completed."). It is reused on the task list and the
  task detail page.
- Built the **task form** for `/tasks/new` and `/tasks/:taskId/edit`:
  - title, description, course dropdown, due date, priority and status;
  - validation messages for title, course and due date;
  - autofocus on the title field (`useRef`);
  - `/tasks/new?courseId=4` (the "Add task" button on a course page)
    preselects that course;
  - if there are no courses yet, the form explains that a course is needed
    first and disables saving.
- Built the **task detail** page: description, linked course, due date,
  priority badge, instant status dropdown, and Edit / Delete buttons.
- Deleting a task opens the same `ConfirmModal` portal dialog, and returns to
  the list with a notice after deleting from the detail page.
- On course pages, completed tasks no longer show "x days overdue" next to
  their due date.
- Verified with headless Chrome: 9 seed tasks listed, quick status change
  saved and kept after reload, form validation and autofocus, task created
  from a course page with the course preselected, edit, status change on the
  detail page, delete from detail and from the list, unknown task ids, and no
  browser errors. All 31 checks pass.

## Step 6: search, filtering and sorting for tasks

- Added a filter bar on the Tasks page (`TaskFilters`): one search box, three
  dropdowns (status, priority, course) and a sort dropdown (due date soonest
  first, or priority highest first). Due date also breaks priority ties.
- Filters combine: search matches the title (ignoring case), and the status,
  priority and course conditions must all match.
- The choices live in the URL (`/tasks?search=lab&status=todo&priority=high&course=3&sort=priority`),
  so a filtered view survives a reload and can be shared. Default values are
  left out of the URL, and unknown values in the URL fall back to defaults.
- Added "Showing X of Y tasks", a "Clear filters" button that keeps the sort
  choice, and an empty state ("No tasks match your search and filters.")
  with its own Clear filters button.
- All filter and sort logic is in pure functions in
  `src/utils/taskFilters.js`; `TaskFilters` only renders the controls.
- Found and fixed a typing bug while testing: fast typing in the search box
  could drop characters because the URL update was deferred. Passing
  `flushSync: true` to `setSearchParams` makes each change apply immediately.
- Verified with headless Chrome: search, each filter alone, combined
  filters, sort by priority order, URL persistence across reload, invalid URL
  values, trailing spaces while typing, both Clear filters buttons, and
  re-ran the step 4 and step 5 checks. All 22 new checks pass.

## Step 7: profile and settings (light / dark theme)

- Built the **Profile & Settings** page:
  - a summary card with initials, name, email, university, major, year and
    chosen theme (reads the saved profile from shared state);
  - a form to edit the same details, prefilled from the profile, with
    validation for the name and email, autofocus on the first field
    (`useRef`), a "Saving..." state and an error banner if the API fails;
  - two theme cards (Light / Dark) using radio inputs, applied when the
    form is saved with `PUT /profile`.
- Added a full **dark theme** through CSS variables: `:root[data-theme="dark"]`
  in `src/index.css` overrides the colour tokens, with new `--color-on-primary`
  / `--color-on-danger` tokens so button text stays readable. Theme helpers
  live in `src/utils/theme.js` and the option list in
  `src/constants/themeOptions.js`.
- The chosen theme is stored in the profile (mock API + `localStorage`) and
  mirrored in its own `campus-flow-theme` key, which `main.jsx` applies before
  the first paint so dark mode does not flash light while loading.
- Verified with headless Chrome: prefilled form and summary, autofocus,
  name/email validation (nothing saved while invalid), editing all details,
  theme applied only on save, storage updated, summary refreshed, dark theme
  restored before data loads on reload, dark theme across dashboard / courses
  / tasks, switching back to Light, and no browser errors. All 28 checks pass.

## Step 8: loading, error and success states, accessibility and responsive pass

- **Loading:** every data page uses `LoadStatus`, which now shows a small
  spinner (disabled for users who prefer reduced motion) next to the loading
  text. Submit buttons show "Saving..." and the delete dialog shows
  "Deleting..." with both buttons disabled while the request runs.
- **Errors:** checked the failure paths by temporarily corrupting the mock
  database in `localStorage`:
  - a failed page load shows "Could not load your data", and **Try again**
    reloads everything and clears the error;
  - a failed delete keeps the dialog open, shows the API error inside it,
    re-enables both buttons and moves focus back to the confirm button;
  - a failed quick status change shows the error next to the dropdown and
    keeps the task's old status.
- **Success:** the green notice can be dismissed with its close button, and
  disappears by itself after 4 seconds.
- **Keyboard & accessibility:** `ConfirmModal` now keeps Tab / Shift+Tab
  inside the dialog, returns focus to the button that opened it when it
  closes, and puts focus back in the dialog if an action fails. Checked that
  the sidebar marks the current page with `aria-current`.
- **Edge cases:** edit forms are keyed by record id so changing the URL from
  one edit page to another (e.g. `/tasks/1/edit` to `/tasks/2/edit`) loads
  the right record; with no courses, the Tasks page points to "Add a course",
  and the task form explains that a course is needed first and disables save.
- **Responsive:** checked all 11 routes at 768px and 390px wide for
  horizontal overflow (none), reviewed mobile screenshots of the dashboard,
  courses, course detail, tasks, task detail, profile and delete dialog, and
  stopped the "Add task" button from wrapping on phones.
- Verified: lint clean, build passes, all 54 new checks pass, and the step
  4-7 suites were re-run and still pass.

## Step 9: README, screenshots and final verification

- Rewrote `README.md` as complete project documentation: features, tech stack,
  how to run it, scripts, how the mock API and data flow work, endpoint table,
  what is stored in `localStorage` and how to reset it, routes and task query
  parameters, the full folder structure, a checklist mapping every assignment
  requirement (including the two bonus items) to files, and verification notes.
- Added fresh screenshots in `docs/screenshots/`: dashboard, tasks with
  search/filter/sort applied, the delete-course portal modal, Profile &
  Settings in dark mode, and the tasks page on a phone.
- Final verification on a fresh production build:
  - `npm run lint` is clean;
  - `npm run build` succeeds;
  - `node scripts/check-mock-api.mjs` passes all endpoint checks;
  - all five browser verification suites pass (158 checks in total): courses
    CRUD and modal, tasks CRUD and quick status, search/filter/sort, profile
    and theme, loading/error/success states and responsive layout.
- Checked that the repository contains only project files; the course
  reference PDFs, archives and whiteboard photos are ignored.
