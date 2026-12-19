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
  api/          Axios client and the local mock backend
  components/   Reusable pieces of UI (Sidebar, PageHeader, ...)
  context/      Shared app state (courses, tasks, profile)
  layouts/      The page frame (sidebar + content area)
  pages/        One file per screen
  router.jsx    All routes of the app
  index.css     Global styles and theme colours
```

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
