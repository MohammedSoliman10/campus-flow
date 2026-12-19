# Campus Flow

Campus Flow is a student productivity web app built with React. It helps a
student keep their semester organized: courses, tasks, deadlines and progress
all live in one place.

This project is built for the HCI course assignment (React.js Course Project).

## Current status

The project skeleton and navigation are in place. Pages are added step by step;
see [docs/development-log.md](docs/development-log.md) for what has been built so
far.

## Requirements

- Node.js 20 or newer (developed with Node 24)
- npm 10 or newer

## Run the project

```bash
npm install
npm run dev
```

The app opens on <http://localhost:5173>.

## Other scripts

| Command           | What it does                                 |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Start the development server with hot reload |
| `npm run build`   | Create a production build in `dist/`         |
| `npm run preview` | Serve the production build locally           |
| `npm run lint`    | Check the code with oxlint                   |
| `node scripts/check-mock-api.mjs` | Check the mock API without a browser |

## Tech stack

| Area     | Choice                                          |
| -------- | ----------------------------------------------- |
| Build    | Vite 8                                          |
| UI       | React 19 (function components and hooks)        |
| Routing  | React Router 7 (`createBrowserRouter`)          |
| HTTP     | Axios                                           |
| Styling  | CSS Modules, one `*.module.css` per component   |
| Language | JavaScript (JSX)                                |

## Project structure

```text
src/
  api/          Axios client, the local mock backend and one API file per resource
  components/   Reusable pieces of UI (Sidebar, PageHeader, Badge, ConfirmModal, ...)
  constants/    Fixed lists (task statuses and priorities with labels and colours)
  context/      Shared app state (campusContext, CampusProvider, useCampus)
  data/         Seed data (courses, tasks, profile) for the first run
  layouts/      The page frame (sidebar + content area)
  pages/        One file per screen
  utils/        Small pure helpers (date formatting, message wording)
  router.jsx    All routes of the app
  index.css     Global styles, shared buttons and theme colours
scripts/
  check-mock-api.mjs  Checks the mock backend from the command line
```

## How data flows

The assignment has no real backend, so the app ships with a small mock backend
that behaves like one:

```text
page  ->  useCampus()  ->  CampusProvider  ->  Axios client  ->  mockBackend  ->  localStorage
```

- `src/api/httpClient.js` is a real Axios instance whose adapter is swapped for
  `src/api/mockBackend.js`. The mock backend answers the same REST requests a
  real server would (`GET/POST/PUT/DELETE`), with status codes and a JSON body,
  and keeps the data in `localStorage` so it survives a page reload.
- `src/context/CampusProvider.jsx` loads courses, tasks and the profile once and
  holds all the actions (`addCourse`, `changeTaskStatus`, ...). A page calls an
  action; the action calls the API, then updates the shared state.
- To point the app at a real server later, only `src/api/httpClient.js` needs to
  change (remove the custom adapter and set `baseURL`).

## Routes

| URL                    | Page                                    |
| ---------------------- | --------------------------------------- |
| `/`                    | Dashboard                               |
| `/courses`             | All courses                             |
| `/courses/new`         | Add a course                            |
| `/courses/:courseId`   | One course and its tasks                |
| `/courses/:courseId/edit` | Edit a course                        |
| `/tasks`               | All tasks (search, filter, sort)        |
| `/tasks/new`           | Add a task                              |
| `/tasks/:taskId`       | One task                                |
| `/tasks/:taskId/edit`  | Edit a task                             |
| `/profile`             | Profile and settings                    |
| anything else          | Page not found                          |

## Team

HCI course project, team of 5.
