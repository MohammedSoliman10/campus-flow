/*
  Local mock backend.

  This file plays the role a real server would play in the project. It keeps
  the data in localStorage (so it survives a page reload) and answers the
  same kind of REST requests a real API would:

    GET    /courses        POST /courses        GET    /courses/:id
    PUT    /courses/:id    DELETE /courses/:id
    GET    /tasks          POST /tasks          GET    /tasks/:id
    PUT    /tasks/:id      DELETE /tasks/:id    PATCH  /tasks/:id/status
    GET    /profile        PUT  /profile

  Every handler returns { status, data }, exactly what an HTTP response
  would carry: the status code and the JSON body.
*/

import { SEED_COURSES, SEED_TASKS, SEED_PROFILE } from "../data/seedData.js";
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "../constants/taskOptions.js";

const STORAGE_KEY = "campus-flow-db";

const TASK_PRIORITIES = TASK_PRIORITY_OPTIONS.map((option) => option.value);
const TASK_STATUSES = TASK_STATUS_OPTIONS.map((option) => option.value);

/* ---------- Storage ---------- */

export function readDatabase() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    return JSON.parse(saved);
  }

  // First visit: start from the seed data and save it.
  const freshDatabase = {
    courses: SEED_COURSES,
    tasks: SEED_TASKS,
    profile: SEED_PROFILE,
  };
  saveDatabase(freshDatabase);
  return freshDatabase;
}

function saveDatabase(database) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
}

/* ---------- Small helpers ---------- */

function ok(data) {
  return { status: 200, data };
}

function created(data) {
  return { status: 201, data };
}

function noContent() {
  return { status: 204, data: undefined };
}

function notFound(message) {
  return { status: 404, data: { message } };
}

function badRequest(message) {
  return { status: 400, data: { message } };
}

function nextId(items) {
  return items.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;
}

function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

// "/courses/3?x=1" -> ["courses", "3"]
function splitUrl(url) {
  const [path] = url.split("?");
  return path.split("/").filter(Boolean);
}

/* ---------- Courses ---------- */

function handleCourses(method, rawId, body, database) {
  if (!rawId) {
    if (method === "get") {
      return ok(database.courses);
    }

    if (method === "post") {
      const problem = validateCourse(body);
      if (problem) return badRequest(problem);

      const course = {
        id: nextId(database.courses),
        name: body.name.trim(),
        code: body.code.trim(),
        instructor: body.instructor.trim(),
        description: (body.description ?? "").trim(),
      };

      database.courses.push(course);
      saveDatabase(database);
      return created(course);
    }
  }

  const courseId = Number(rawId);
  const course = database.courses.find((item) => item.id === courseId);

  if (method === "get") {
    return course ? ok(course) : notFound(`No course with id ${rawId}`);
  }

  if (method === "put") {
    if (!course) return notFound(`No course with id ${rawId}`);

    const problem = validateCourse(body);
    if (problem) return badRequest(problem);

    course.name = body.name.trim();
    course.code = body.code.trim();
    course.instructor = body.instructor.trim();
    course.description = (body.description ?? "").trim();

    saveDatabase(database);
    return ok(course);
  }

  if (method === "delete") {
    if (!course) return notFound(`No course with id ${rawId}`);

    // A course owns its tasks, so they are removed together.
    database.courses = database.courses.filter((item) => item.id !== courseId);
    database.tasks = database.tasks.filter((task) => task.courseId !== courseId);

    saveDatabase(database);
    return noContent();
  }

  return badRequest(`${method.toUpperCase()} is not supported on /courses`);
}

function validateCourse(body) {
  if (isBlank(body?.name) || isBlank(body?.code) || isBlank(body?.instructor)) {
    return "name, code and instructor are required";
  }
  return null;
}

/* ---------- Tasks ---------- */

function handleTasks(method, rawId, action, body, database) {
  if (!rawId) {
    if (method === "get") {
      return ok(database.tasks);
    }

    if (method === "post") {
      const problem = validateTask(body, database);
      if (problem) return badRequest(problem);

      const now = new Date().toISOString();
      const task = {
        id: nextId(database.tasks),
        title: body.title.trim(),
        description: (body.description ?? "").trim(),
        courseId: Number(body.courseId),
        dueDate: body.dueDate,
        priority: body.priority,
        status: body.status ?? "todo",
        updatedAt: now,
      };

      database.tasks.push(task);
      saveDatabase(database);
      return created(task);
    }
  }

  const taskId = Number(rawId);
  const task = database.tasks.find((item) => item.id === taskId);

  if (method === "get") {
    return task ? ok(task) : notFound(`No task with id ${rawId}`);
  }

  // PATCH /tasks/:id/status -> only the status changes.
  if (method === "patch" && action === "status") {
    if (!task) return notFound(`No task with id ${rawId}`);

    if (!TASK_STATUSES.includes(body?.status)) {
      return badRequest(`status must be one of: ${TASK_STATUSES.join(", ")}`);
    }

    task.status = body.status;
    task.updatedAt = new Date().toISOString();
    saveDatabase(database);
    return ok(task);
  }

  if (method === "put") {
    if (!task) return notFound(`No task with id ${rawId}`);

    const problem = validateTask(body, database);
    if (problem) return badRequest(problem);

    task.title = body.title.trim();
    task.description = (body.description ?? "").trim();
    task.courseId = Number(body.courseId);
    task.dueDate = body.dueDate;
    task.priority = body.priority;
    task.status = body.status ?? task.status;
    task.updatedAt = new Date().toISOString();

    saveDatabase(database);
    return ok(task);
  }

  if (method === "delete") {
    if (!task) return notFound(`No task with id ${rawId}`);

    database.tasks = database.tasks.filter((item) => item.id !== taskId);
    saveDatabase(database);
    return noContent();
  }

  return badRequest(`${method.toUpperCase()} is not supported on /tasks`);
}

function validateTask(body, database) {
  if (isBlank(body?.title)) return "title is required";
  if (!body?.dueDate) return "due date is required";
  if (!TASK_PRIORITIES.includes(body?.priority)) {
    return `priority must be one of: ${TASK_PRIORITIES.join(", ")}`;
  }
  if (body?.status && !TASK_STATUSES.includes(body.status)) {
    return `status must be one of: ${TASK_STATUSES.join(", ")}`;
  }

  const courseExists = database.courses.some(
    (course) => course.id === Number(body?.courseId)
  );
  if (!courseExists) return `No course with id ${body?.courseId}`;

  return null;
}

/* ---------- Profile ---------- */

function handleProfile(method, body, database) {
  if (method === "get") {
    return ok(database.profile);
  }

  if (method === "put") {
    if (isBlank(body?.name) || isBlank(body?.email)) {
      return badRequest("name and email are required");
    }

    database.profile = { ...database.profile, ...body };
    saveDatabase(database);
    return ok(database.profile);
  }

  return badRequest(`${method.toUpperCase()} is not supported on /profile`);
}

/* ---------- Entry point ---------- */

export function handleRequest({ method, url, body }) {
  const [resource, id, action] = splitUrl(url);
  const database = readDatabase();

  if (resource === "courses") {
    return handleCourses(method, id, body, database);
  }
  if (resource === "tasks") {
    return handleTasks(method, id, action, body, database);
  }
  if (resource === "profile") {
    return handleProfile(method, body, database);
  }

  return notFound(`No route for ${url}`);
}
