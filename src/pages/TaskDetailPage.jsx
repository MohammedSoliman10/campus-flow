import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Badge from "../components/Badge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import NotFoundMessage from "../components/NotFoundMessage.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusSelect from "../components/StatusSelect.jsx";
import { getPriorityOption } from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import { describeDueDate, formatDate } from "../utils/dateHelpers.js";
import { describeTaskDelete } from "../utils/messages.js";
import styles from "./TaskDetailPage.module.css";

/*
  The page of one task (/tasks/:taskId): its details, a status dropdown that
  updates straight away with PATCH, and the buttons to edit or delete it.
*/
export default function TaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const {
    isLoading,
    loadError,
    reload,
    findTask,
    findCourse,
    removeTask,
    showNotice,
  } = useCampus();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const task = findTask(taskId);
  const course = task ? findCourse(task.courseId) : null;
  const priority = task ? getPriorityOption(task.priority) : null;

  function openDeleteConfirm() {
    setDeleteError("");
    setShowDeleteConfirm(true);
  }

  function closeDeleteConfirm() {
    if (isDeleting) return;
    setShowDeleteConfirm(false);
    setDeleteError("");
  }

  async function confirmDelete() {
    setIsDeleting(true);
    setDeleteError("");

    try {
      await removeTask(task.id);
      showNotice(`Task "${task.title}" was deleted.`);
      navigate("/tasks");
    } catch (error) {
      setDeleteError(error.message);
      setIsDeleting(false);
    }
  }

  return (
    <>
      <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
        {!task ? (
          <NotFoundMessage
            title="Task not found"
            message={`There is no task with id ${taskId} in your list. It may have been deleted.`}
            backTo="/tasks"
            backLabel="Back to tasks"
          />
        ) : (
          <>
            <Link to="/tasks" className={styles.backLink}>
              &larr; All tasks
            </Link>

            <PageHeader
              title={task.title}
              subtitle={course ? course.name : "Unknown course"}
              action={
                <div className={styles.headerActions}>
                  <Link
                    to={`/tasks/${task.id}/edit`}
                    className="btn btn-secondary"
                  >
                    Edit task
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={openDeleteConfirm}
                  >
                    Delete task
                  </button>
                </div>
              }
            />

            <div className={styles.columns}>
              <section className={styles.panel}>
                <h2>Description</h2>
                <p className={styles.description}>
                  {task.description || "No description provided."}
                </p>

                <dl className={styles.details}>
                  <div>
                    <dt>Course</dt>
                    <dd>
                      {course ? (
                        <Link to={`/courses/${course.id}`}>{course.name}</Link>
                      ) : (
                        "Unknown course"
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Due date</dt>
                    <dd>
                      {formatDate(task.dueDate)}
                      {task.status !== "completed" && (
                        <span className={styles.dueHint}>
                          {" "}
                          &middot; {describeDueDate(task.dueDate)}
                        </span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Priority</dt>
                    <dd>
                      <Badge tone={priority.tone}>{priority.label}</Badge>
                    </dd>
                  </div>
                </dl>
              </section>

              <section className={styles.panel}>
                <h2>Status</h2>
                <p className={styles.statusHint}>
                  Change the status here to update it straight away.
                </p>
                <StatusSelect task={task} />
              </section>
            </div>
          </>
        )}
      </LoadStatus>

      {showDeleteConfirm && task && (
        <ConfirmModal
          title="Delete task?"
          message={describeTaskDelete(task)}
          confirmLabel="Delete task"
          isBusy={isDeleting}
          errorMessage={deleteError}
          onConfirm={confirmDelete}
          onCancel={closeDeleteConfirm}
        />
      )}
    </>
  );
}
