import { useState } from "react";
import { Link } from "react-router-dom";

import Badge from "../components/Badge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusSelect from "../components/StatusSelect.jsx";
import { getPriorityOption } from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import {
  daysUntil,
  describeDueDate,
  formatDate,
} from "../utils/dateHelpers.js";
import { describeTaskDelete } from "../utils/messages.js";
import styles from "./TasksPage.module.css";

/*
  All tasks. Each row links to the task and its edit form, has a status
  dropdown for a quick update and a Delete button that opens the
  confirmation modal.

  (Search, filtering and sorting controls are added on top of this list in
  step 6.)
*/
export default function TasksPage() {
  const {
    tasks,
    isLoading,
    loadError,
    reload,
    findCourse,
    removeTask,
    showNotice,
  } = useCampus();

  // The task the user asked to delete. null means the modal is closed.
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Nearest due date first. (Replaced by the sort control in step 6.)
  const sortedTasks = [...tasks].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  );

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
        {sortedTasks.length === 0 ? (
          <div className={styles.empty}>
            <p>
              No tasks yet. Add your first task to start tracking your work.
            </p>
            <Link to="/tasks/new" className="btn btn-primary">
              Add a task
            </Link>
          </div>
        ) : (
          <ul className={styles.list}>
            {sortedTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                course={findCourse(task.courseId)}
                onDelete={() => askToDelete(task)}
              />
            ))}
          </ul>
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
