/*
  The search, filter and sort logic for the tasks page.

  The current choices live in the URL query string, e.g.
    /tasks?search=lab&status=todo&priority=high&course=3&sort=priority
  so a filtered view can be reloaded, bookmarked or shared.

  This file converts between three forms:
    URL search params  <->  filters object  ->  filtered + sorted task list
*/

import {
  TASK_PRIORITY_OPTIONS,
  TASK_SORT_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "../constants/taskOptions.js";

export const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  priority: "all",
  course: "all",
  sort: "due-date",
};

const hasOption = (options, value) =>
  options.some((option) => option.value === value);

/* ---------- URL -> filters ---------- */

// Invalid values in the URL (e.g. ?sort=wrong) fall back to the default.
export function readFilters(searchParams) {
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const course = searchParams.get("course");
  const sort = searchParams.get("sort");

  return {
    search: searchParams.get("search") ?? "",
    status: hasOption(TASK_STATUS_OPTIONS, status) ? status : "all",
    priority: hasOption(TASK_PRIORITY_OPTIONS, priority) ? priority : "all",
    course: course && /^\d+$/.test(course) ? course : "all",
    sort: hasOption(TASK_SORT_OPTIONS, sort) ? sort : "due-date",
  };
}

/* ---------- filters -> URL ---------- */

// Default choices are left out to keep the URL short.
export function buildSearchParams(filters) {
  const params = new URLSearchParams();

  if (filters.search !== "") params.set("search", filters.search);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.priority !== "all") params.set("priority", filters.priority);
  if (filters.course !== "all") params.set("course", filters.course);
  if (filters.sort !== "due-date") params.set("sort", filters.sort);

  return params;
}

/* ---------- tasks -> visible tasks ---------- */

export function filterAndSortTasks(tasks, filters) {
  const searchText = filters.search.trim().toLowerCase();
  const courseId = Number(filters.course);

  const visibleTasks = tasks.filter((task) => {
    if (searchText && !task.title.toLowerCase().includes(searchText)) {
      return false;
    }
    if (filters.status !== "all" && task.status !== filters.status) {
      return false;
    }
    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }
    if (filters.course !== "all" && task.courseId !== courseId) {
      return false;
    }
    return true;
  });

  return visibleTasks.sort((a, b) => {
    if (filters.sort === "priority") {
      const byPriority = priorityRank(b.priority) - priorityRank(a.priority);
      if (byPriority !== 0) return byPriority;
    }

    // Due date is the main order, and also breaks priority ties.
    return a.dueDate.localeCompare(b.dueDate) || a.id - b.id;
  });
}

// "low" -> 0, "medium" -> 1, "high" -> 2, using the order in taskOptions.
function priorityRank(priority) {
  return TASK_PRIORITY_OPTIONS.findIndex((option) => option.value === priority);
}
