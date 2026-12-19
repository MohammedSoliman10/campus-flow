import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import Badge from "../components/Badge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusSelect from "../components/StatusSelect.jsx";
import TaskFilters from "../components/TaskFilters.jsx";
import { getPriorityOption } from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import {
  daysUntil,
  describeDueDate,
  formatDate,
} from "../utils/dateHelpers.js";
import { describeTaskDelete } from "../utils/messages.js";
import {
  buildSearchParams,
  filterAndSortTasks,
  readFilters,
} from "../utils/taskFilters.js";
import styles from "./TasksPage.module.css";

/*
  All tasks with a search / filter / sort bar on top.

  The current choices live in the URL (?search=...&status=...&sort=...),
  so the view survives a reload and can be shared. Each row links to the
  task and its edit form, has a status dropdown for a quick update and a
  Delete button that opens the confirmation modal.
*/
export default function TasksPage() {
  const {
    courses,
    tasks,
    isLoading,
    loadError,
    reload,
    findCourse,
    removeTask,
    showNotice,
  } = useCampus();

  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const visibleTasks = filterAndSortTasks(tasks, filters);

  // The task the user asked to delete. null means the modal is closed.
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Update one or more choices in the URL. Default values are left out.
  // flushSync applies each change straight away: without it, fast typing
  // can get ahead of the URL update and lose characters from the search box.
  function updateFilters(changes) {
    setSearchParams(buildSearchParams({ ...filters, ...changes }), {
      replace: true,
      flushSync: true,
    });
  }

  // Clear search and filters, but keep the chosen sort order.
  function clearFilters() {
    updateFilters({
      search: "",
      status: "all",
      priority: "all",
      course: "all",
    });
  }

  function askToDelete(task) {
    setDeleteError("");
    setTaskToDelete(task);
  }

  function closeModal() {
    if (isDeleting) return;
    setTaskToDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    setIsDeleting(true);
    setDeleteError("");

    try {
      await removeTask(taskToDelete.id);
      showNotice(`Task "${taskToDelete.title}" was deleted.`);
      setTaskToDelete(null);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Tasks"
        subtitle="Everything you need to get done."
        action={
          <Link to="/tasks/new" className="btn btn-primary">
            New task
          </Link>
        }
      />

      <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
        {tasks.length === 0 ? (
          <div className={styles.empty}>
            {courses.length === 0 ? (
              <>
                <p>
                  No courses or tasks yet. Add your first course to start
                  planning your semester.
                </p>
                <Link to="/courses/new" className="btn btn-primary">
                  Add a course
                </Link>
              </>
            ) : (
              <>
                <p>
                  No tasks yet. Add your first task to start tracking your work.
                </p>
                <Link to="/tasks/new" className="btn btn-primary">
                  Add a task
                </Link>
              </>
            )}
          </div>
        ) : (
          <>
            <TaskFilters
              filters={filters}
              courses={courses}
              visibleCount={visibleTasks.length}
              totalCount={tasks.length}
              onChange={updateFilters}
              onClear={clearFilters}
            />

            {visibleTasks.length === 0 ? (
              <div className={styles.empty}>
                <p>No tasks match your search and filters.</p>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <ul className={styles.list}>
                {visibleTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    course={findCourse(task.courseId)}
                    onDelete={() => askToDelete(task)}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </LoadStatus>

      {taskToDelete && (
        <ConfirmModal
          title="Delete task?"
          message={describeTaskDelete(taskToDelete)}
          confirmLabel="Delete task"
          isBusy={isDeleting}
          errorMessage={deleteError}
          onConfirm={confirmDelete}
          onCancel={closeModal}
        />
      )}
    </>
  );
}

/* ---------- One row of the list ---------- */

function TaskRow({ task, course, onDelete }) {
  const priority = getPriorityOption(task.priority);
  const isOverdue =
    task.status !== "completed" && daysUntil(task.dueDate) < 0;

  return (
    <li className={styles.row}>
      <div className={styles.main}>
        <Link to={`/tasks/${task.id}`} className={styles.title}>
          {task.title}
        </Link>
        <p className={styles.meta}>
          {course ? course.name : "Unknown course"} &middot;{" "}
          <span className={isOverdue ? styles.overdue : undefined}>
            {formatDate(task.dueDate)}
            {task.status !== "completed" &&
              ` (${describeDueDate(task.dueDate)})`}
          </span>
        </p>
      </div>

      <div className={styles.statusArea}>
        <Badge tone={priority.tone}>{priority.label}</Badge>
        <StatusSelect task={task} />
      </div>

      <div className={styles.actions}>
        <Link
          to={`/tasks/${task.id}`}
          className="btn btn-small btn-secondary"
        >
          View
        </Link>
        <Link
          to={`/tasks/${task.id}/edit`}
          className="btn btn-small btn-secondary"
        >
          Edit
        </Link>
        <button
          type="button"
          className="btn btn-small btn-danger"
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
