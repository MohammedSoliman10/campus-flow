# Campus Flow – Student Productivity Platform

Campus Flow is a student productivity web app built with **React** for the HCI
course project (React.js Course Project). It helps a university student keep
the semester organised: courses, tasks, deadlines and progress all live in one
place.

The project is **frontend-only**. Instead of a separate server it ships with a
small local mock REST API built on Axios, so the whole app runs with
`npm run dev` and every screen has real loading, error and success states.

![Campus Flow dashboard](docs/screenshots/dashboard.png)

## Features

- **Dashboard** – total courses and tasks, a card per status (To Do, In
  Progress, Completed), upcoming deadlines nearest first, recently updated
  tasks and quick links to the other sections.
- **Courses** – browse all courses as cards with their task counts; add, edit
  and delete courses; open a course to see its details and its tasks.
  Deleting a course warns how many of its tasks will be deleted with it.
- **Tasks** – list, add, edit, delete and view task details. Each task has a
  title, description, course, due date, priority (Low / Medium / High) and
  status (To Do / In Progress / Completed). Status can be changed in one step
  from the task list or the task page (`PATCH /tasks/:id/status`).
- **Search, filter and sort** – search tasks by title, filter by status,
  priority and course, and sort by due date or priority. All filters can be
  combined; the choices live in the URL, so the view can be reloaded or shared.
- **Profile & Settings** – view and edit name, email, university, major and
  year, and choose a **Light** or **Dark** theme.
- **Clear states** – loading spinner while data loads, an error box with
  **Try again**, validation messages under form fields, busy buttons
  ("Saving...", "Deleting...") and a dismissible success notice.
- **Bonus requirements** – a reusable confirmation modal built with
  `createPortal` (used for deleting courses and tasks) and `useRef` autofocus
  on forms and the modal.
- **Responsive** – the sidebar becomes a top navigation bar on narrow screens;
  every page was checked at desktop, tablet (768px) and phone (390px) widths.

| Tasks: search, filter and sort           | Delete confirmation (portal modal)             |
| ---------------------------------------- | ---------------------------------------------- |
| ![](docs/screenshots/tasks-filters.png)  | ![](docs/screenshots/courses-delete-confirm.png) |
| **Profile & Settings (dark theme)**      | **Tasks on a phone**                           |
| ![](docs/screenshots/profile-dark.png)    | ![](docs/screenshots/tasks-mobile.png)         |

## Tech stack

| Area     | Choice                                              |
| -------- | --------------------------------------------------- |
| Build    | Vite 8                                              |
| UI       | React 19 (function components and hooks)            |
| Routing  | React Router 7 (`createBrowserRouter`)              |
| HTTP     | Axios                                               |
| Styling  | CSS Modules, one `*.module.css` per component/page  |
| Language | JavaScript (JSX)                                    |
| Linting  | oxlint                                              |

## Run the project

Requirements: **Node.js 20 or newer** (developed with Node 24) and **npm 10 or
newer**. No backend or API keys are needed.

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

| Command                           | What it does                                         |
| --------------------------------- | ---------------------------------------------------- |
| `npm run dev`                     | Start the development server with hot reload         |
| `npm run build`                   | Create a production build in `dist/`                 |
| `npm run preview`                 | Serve the production build locally (port 4173)       |
| `npm run lint`                    | Check the code with oxlint                           |
| `node scripts/check-mock-api.mjs` | Check every mock API endpoint from the command line  |

## How the mock API works

The assignment has no real backend, so the API layer lives inside the
frontend:

```text
page  ->  useCampus()  ->  CampusProvider  ->  Axios client  ->  mockBackend  ->  localStorage
                                                                                     |
            pages re-render with new shared state  <-------------------------------+
```

- `src/api/httpClient.js` is a real Axios instance. Its adapter (the part that
  normally sends a request over the network) is replaced by
  `src/api/mockBackend.js`, which waits 300 ms (so loading states are visible),
  returns a normal Axios response, and throws a real `AxiosError` for failed
  requests.
- `src/api/mockBackend.js` answers the same REST requests a server would,
  with status codes and validation.
- `src/api/coursesApi.js`, `tasksApi.js` and `profileApi.js` have one small
  function per endpoint. Pages never build URLs themselves.
- `src/context/CampusProvider.jsx` loads courses, tasks and the profile once,
  holds all the actions (`addCourse`, `editTask`, `changeTaskStatus`, ...), and
  updates shared state after each successful API call so every page stays in
  sync.

### Endpoints

All requests go through the Axios client with base URL `/api`.

| Method   | Endpoint                     | What it does                                   |
| -------- | ---------------------------- | ---------------------------------------------- |
| `GET`    | `/api/courses`               | List all courses                               |
| `POST`   | `/api/courses`               | Create a course (`201`)                        |
| `GET`    | `/api/courses/:id`           | One course (`404` if missing)                  |
| `PUT`    | `/api/courses/:id`           | Update a course                                |
| `DELETE` | `/api/courses/:id`           | Delete a course **and its tasks** (`204`)      |
| `GET`    | `/api/tasks`                 | List all tasks                                 |
| `POST`   | `/api/tasks`                 | Create a task (`201`)                          |
| `GET`    | `/api/tasks/:id`             | One task (`404` if missing)                    |
| `PUT`    | `/api/tasks/:id`             | Update a task                                  |
| `PATCH`  | `/api/tasks/:id/status`      | Update only the task's status                  |
| `DELETE` | `/api/tasks/:id`             | Delete a task (`204`)                          |
| `GET`    | `/api/profile`               | The student profile and theme preference       |
| `PUT`    | `/api/profile`               | Save profile details and theme                 |

Invalid input returns `400` with a message, for example a course without a
name, a task pointing at a course that does not exist, or an unknown status.

### Data stored in the browser

| `localStorage` key  | Contents                                                        |
| ------------------- | --------------------------------------------------------------- |
| `campus-flow-db`    | Courses, tasks and profile (the mock database)                  |
| `campus-flow-theme` | A copy of the chosen theme so it applies before the first paint |

- On the very first visit the database is filled with 4 courses, 9 tasks and
  one student profile from `src/data/seedData.js`. Seed due dates are relative
  to today so the dashboard always has realistic upcoming deadlines.
- Everything you add or edit survives a page reload.
- **Reset the demo data:** open the browser DevTools console and run
  `localStorage.clear()`, then reload the page.
- **Later, with a real backend:** replace the custom adapter and `baseURL` in
  `src/api/httpClient.js`. Pages and context stay the same because they only
  call the functions in `src/api/*Api.js`.

## Routes

| URL                       | Page                                             |
| ------------------------- | ------------------------------------------------ |
| `/`                       | Dashboard                                        |
| `/courses`                | All courses                                      |
| `/courses/new`            | Add a course                                     |
| `/courses/:courseId`      | One course and its tasks                         |
| `/courses/:courseId/edit` | Edit a course                                    |
| `/tasks`                  | All tasks with search, filters and sort          |
| `/tasks/new`              | Add a task (`?courseId=4` preselects the course) |
| `/tasks/:taskId`          | One task and its status                          |
| `/tasks/:taskId/edit`     | Edit a task                                      |
| `/profile`                | Profile and settings                             |
| anything else             | Page not found                                   |

The tasks page keeps its choices in query parameters:
`/tasks?search=build&status=todo&priority=high&course=3&sort=priority`.
Allowed values: `status` = `todo`, `in-progress`, `completed`; `priority` =
`low`, `medium`, `high`; `course` = a course id; `sort` = `due-date` (default)
or `priority`. Invalid values fall back to the defaults.

## Project structure

```text
src/
  api/
    httpClient.js        Axios instance, mock adapter and simulated delay
    mockBackend.js       REST handlers, validation and localStorage database
    coursesApi.js        Courses endpoints
    tasksApi.js          Tasks endpoints (including updateTaskStatus)
    profileApi.js        Profile endpoints
  components/
    Sidebar.jsx          Navigation links with active styles (NavLink)
    PageHeader.jsx       Shared page title, subtitle and action slot
    StatCard.jsx         One dashboard number
    Badge.jsx            Coloured label for status and priority
    StatusSelect.jsx     Status dropdown that sends PATCH /tasks/:id/status
    TaskFilters.jsx      Search, filter and sort controls
    ConfirmModal.jsx     Portal confirmation dialog (createPortal + useRef)
    LoadStatus.jsx       Loading spinner / error + Try again / content
    Notice.jsx           Auto-dismissing success message
    FormField.jsx        Label + control + validation message
    NotFoundMessage.jsx  Friendly "not found" block for missing records
  constants/
    taskOptions.js       Status and priority options with labels and colours
    themeOptions.js      Theme options with labels and descriptions
  context/
    campusContext.js     The React context object
    CampusProvider.jsx   Shared state, data loading and all actions
    useCampus.js         Hook used by pages to read the shared state
  data/
    seedData.js          First-run courses, tasks and student profile
  layouts/
    RootLayout.jsx       Sidebar + content area + success notice + <Outlet />
  pages/                 One file per screen
    DashboardPage.jsx    Overview, stats, deadlines, recent tasks
    CoursesPage.jsx      Course cards + delete confirmation
    CourseDetailPage.jsx Course info + its tasks
    CourseFormPage.jsx   Add / edit a course (shared form)
    TasksPage.jsx        Task list, filters, delete confirmation
    TaskDetailPage.jsx   Task info + instant status change
    TaskFormPage.jsx     Add / edit a task (shared form)
    ProfilePage.jsx      Summary card + profile form + theme choice
    NotFoundPage.jsx     Unknown URL
  utils/
    dateHelpers.js       "Due tomorrow" hints, overdue days, date formatting
    taskFilters.js       Pure search, filter and sort functions (+ URL helpers)
    messages.js          Wording for delete confirmations
    theme.js             Apply / remember the light or dark theme
  router.jsx             Every route of the app
  index.css              Global styles, shared buttons, light + dark tokens
  main.jsx               Entry point: apply saved theme, render the provider
scripts/
  check-mock-api.mjs     Command-line checks for the mock backend
docs/
  development-log.md     What each commit built and how it was checked
  screenshots/           Images used in this README
```

## Requirement checklist

| Assignment requirement                              | Where it lives                                                    |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| Dashboard totals, status stats, deadlines, recents  | `DashboardPage.jsx`, `StatCard.jsx`, `CampusProvider.jsx`         |
| Courses: list, add, edit, delete, details, tasks    | `CoursesPage`, `CourseFormPage`, `CourseDetailPage`, `coursesApi` |
| Tasks: list, add, edit, delete, details, status     | `TasksPage`, `TaskFormPage`, `TaskDetailPage`, `tasksApi`         |
| Search by title, filter by status/priority/course, sort by due date/priority, combined | `TaskFilters.jsx`, `utils/taskFilters.js`   |
| Profile view + edit, preferences (theme)            | `ProfilePage.jsx`, `constants/themeOptions.js`, `utils/theme.js`  |
| React fundamentals (components, props, state, lists, conditional rendering) | All pages and components                        |
| Hooks and Context                                   | `useState`, `useEffect`, `useRef`, `useContext`, `CampusProvider` |
| Axios with GET, POST, PUT, PATCH, DELETE            | `api/httpClient.js`, `api/*Api.js`, `api/mockBackend.js`          |
| Loading, error and success states                   | `LoadStatus.jsx`, `Notice.jsx`, inline form/modal errors          |
| Data consistency after every operation              | `CampusProvider` updates shared state from API responses          |
| React Router routes, dynamic course/task routes, Not Found | `router.jsx`, `layouts/RootLayout.jsx`, `pages/NotFoundPage.jsx` |
| **Bonus:** reusable confirmation modal with `createPortal` | `components/ConfirmModal.jsx`                              |
| **Bonus:** `useRef` autofocus for forms and modal    | Course/Task/Profile forms, `ConfirmModal.jsx`                     |

## Verification

Every step was verified before committing:

- `npm run lint` and `npm run build` pass.
- `node scripts/check-mock-api.mjs` checks the seed data, every endpoint,
  validation errors, `PATCH /tasks/:id/status`, deleting a course with its
  tasks, and persistence.
- Each feature was exercised in a real browser (headless Chrome) during
  development: course and task create/edit/delete, quick status changes,
  reload persistence, form validation and autofocus, URL-synced search/filter/
  sort, profile edits and theme switching, loading/error/retry paths, focus
  handling in the modal, and layouts at desktop, tablet and phone widths.

The full step-by-step record is in [docs/development-log.md](docs/development-log.md).

## Notes

- This is a frontend course project, so there is no login or real server.
  Data is stored per browser in `localStorage`.
- The course reference files (PDFs, RAR archives, whiteboard photos) are not
  part of the repository; they are ignored in `.gitignore`.
- `npm run preview` serves the production build with SPA fallback so deep
  links such as `/tasks/4` work. A static host would need the same fallback
  rule (serve `index.html` for unknown paths).

## Team

HCI course project, team of 5 students.
