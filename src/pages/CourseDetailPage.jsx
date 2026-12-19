import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Badge from "../components/Badge.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import NotFoundMessage from "../components/NotFoundMessage.jsx";
import PageHeader from "../components/PageHeader.jsx";
import {
  getPriorityOption,
  getStatusOption,
} from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import { describeDueDate, formatDate } from "../utils/dateHelpers.js";
import { describeCourseDelete } from "../utils/messages.js";
import styles from "./CourseDetailPage.module.css";

/*
  The page of one course (/courses/:courseId): its details, its tasks, and
  the buttons to edit or delete it.
*/
export default function CourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const {
    isLoading,
    loadError,
    reload,
    findCourse,
    getTasksForCourse,
    removeCourse,
    showNotice,
  } = useCampus();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const course = findCourse(courseId);
  const courseTasks = course ? getTasksForCourse(course.id) : [];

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
      await removeCourse(course.id);
      showNotice(`Course "${course.name}" was deleted.`);
      navigate("/courses");
    } catch (error) {
      setDeleteError(error.message);
      setIsDeleting(false);
    }
  }

  return (
    <>
      <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
        {!course ? (
          <NotFoundMessage
            title="Course not found"
            message={`There is no course with id ${courseId} in your list. It may have been deleted.`}
            backTo="/courses"
            backLabel="Back to courses"
          />
        ) : (
          <>
            <Link to="/courses" className={styles.backLink}>
              &larr; All courses
            </Link>

            <PageHeader
              title={course.name}
              subtitle={`${course.code} · ${course.instructor}`}
              action={
                <div className={styles.headerActions}>
                  <Link
                    to={`/courses/${course.id}/edit`}
                    className="btn btn-secondary"
                  >
                    Edit course
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={openDeleteConfirm}
                  >
                    Delete course
                  </button>
                </div>
              }
            />

            <div className={styles.columns}>
              <section className={styles.panel}>
                <h2>About this course</h2>
                <p className={styles.description}>
                  {course.description || "No description provided."}
                </p>

                <dl className={styles.details}>
                  <div>
                    <dt>Course code</dt>
                    <dd>{course.code}</dd>
                  </div>
                  <div>
                    <dt>Instructor</dt>
                    <dd>{course.instructor}</dd>
                  </div>
                  <div>
                    <dt>Tasks</dt>
                    <dd>{courseTasks.length}</dd>
                  </div>
                </dl>
              </section>

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <h2>Tasks in this course ({courseTasks.length})</h2>
                  <Link
                    to={`/tasks/new?courseId=${course.id}`}
                    className="btn btn-small btn-primary"
                  >
                    Add task
                  </Link>
                </div>

                {courseTasks.length === 0 ? (
                  <p className={styles.empty}>
                    No tasks in this course yet. Use "Add task" to create the
                    first one.
                  </p>
                ) : (
                  <ul>
                    {courseTasks.map((task) => {
                      const status = getStatusOption(task.status);
                      const priority = getPriorityOption(task.priority);

                      return (
                        <li key={task.id} className={styles.taskItem}>
                          <div>
                            <Link
                              to={`/tasks/${task.id}`}
                              className={styles.taskTitle}
                            >
                              {task.title}
                            </Link>
                            <p className={styles.taskMeta}>
                              {formatDate(task.dueDate)}
                              {task.status !== "completed" &&
                                ` · ${describeDueDate(task.dueDate)}`}
                            </p>
                          </div>

                          <div className={styles.taskBadges}>
                            <Badge tone={priority.tone}>{priority.label}</Badge>
                            <Badge tone={status.tone}>{status.label}</Badge>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </LoadStatus>

      {showDeleteConfirm && course && (
        <ConfirmModal
          title="Delete course?"
          message={describeCourseDelete(course, courseTasks.length)}
          confirmLabel="Delete course"
          isBusy={isDeleting}
          errorMessage={deleteError}
          onConfirm={confirmDelete}
          onCancel={closeDeleteConfirm}
        />
      )}
    </>
  );
}
