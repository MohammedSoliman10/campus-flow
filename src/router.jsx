import { createBrowserRouter } from "react-router-dom";

import RootLayout from "./layouts/RootLayout.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import CoursesPage from "./pages/CoursesPage.jsx";
import CourseDetailPage from "./pages/CourseDetailPage.jsx";
import CourseFormPage from "./pages/CourseFormPage.jsx";
import TasksPage from "./pages/TasksPage.jsx";
import TaskDetailPage from "./pages/TaskDetailPage.jsx";
import TaskFormPage from "./pages/TaskFormPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

/*
  Every page is rendered inside RootLayout, so the sidebar stays on screen
  while only the content area changes.

  "courses/new" and "courses/:courseId/edit" both use CourseFormPage,
  the same way "tasks/new" and "tasks/:taskId/edit" both use TaskFormPage.
*/
const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <DashboardPage /> },

      { path: "courses", element: <CoursesPage /> },
      { path: "courses/new", element: <CourseFormPage /> },
      { path: "courses/:courseId", element: <CourseDetailPage /> },
      { path: "courses/:courseId/edit", element: <CourseFormPage /> },

      { path: "tasks", element: <TasksPage /> },
      { path: "tasks/new", element: <TaskFormPage /> },
      { path: "tasks/:taskId", element: <TaskDetailPage /> },
      { path: "tasks/:taskId/edit", element: <TaskFormPage /> },

      { path: "profile", element: <ProfilePage /> },

      // Any URL that matches nothing above shows the "page not found" screen.
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export default router;
