import { useState } from "react";
import { Link } from "react-router-dom";

import ConfirmModal from "../components/ConfirmModal.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useCampus } from "../context/useCampus.js";
import { describeCourseDelete } from "../utils/messages.js";
import styles from "./CoursesPage.module.css";

/*
  All courses as cards. Each card links to the course page and its edit
  form, and has a Delete button that opens the confirmation modal.
*/
export default function CoursesPage() {
  const {
    courses,
    isLoading,
    loadError,
    reload,
    getTasksForCourse,
    removeCourse,
    showNotice,
  } = useCampus();

  // The course the user asked to delete. null means the modal is closed.
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  function askToDelete(course) {
    setDeleteError("");
    setCourseToDelete(course);
  }

  function closeModal() {
    if (isDeleting) return;
    setCourseToDelete(null);
    setDeleteError("");
  }

  async function confirmDelete() {
    setIsDeleting(true);
    setDeleteError("");

    try {
      await removeCourse(courseToDelete.id);
      showNotice(`Course "${courseToDelete.name}" was deleted.`);
      setCourseToDelete(null);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Courses"
        subtitle="All the courses you are taking this semester."
        action={
          <Link to="/courses/new" className="btn btn-primary">
            New course
          </Link>
        }
      />

      <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
        {courses.length === 0 ? (
          <div className={styles.empty}>
            <p>
              No courses yet. Add your first course to start planning your
              semester.
            </p>
            <Link to="/courses/new" className="btn btn-primary">
              Add a course
            </Link>
          </div>
        ) : (
          <ul className={styles.grid}>
            {courses.map((course) => {
              const taskCount = getTasksForCourse(course.id).length;

              return (
                <li key={course.id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <h2>{course.name}</h2>
                    <span className={styles.code}>{course.code}</span>
                  </div>

                  <p className={styles.instructor}>{course.instructor}</p>
                  <p className={styles.description}>
                    {course.description || "No description provided."}
                  </p>

                  <div className={styles.cardFooter}>
                    <span className={styles.taskCount}>
                      {taskCount === 1 ? "1 task" : `${taskCount} tasks`}
                    </span>

                    <div className={styles.cardActions}>
                      <Link
                        to={`/courses/${course.id}`}
                        className="btn btn-small btn-secondary"
                      >
                        View
                      </Link>
                      <Link
                        to={`/courses/${course.id}/edit`}
                        className="btn btn-small btn-secondary"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => askToDelete(course)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </LoadStatus>

      {courseToDelete && (
        <ConfirmModal
          title="Delete course?"
          message={describeCourseDelete(
            courseToDelete,
            getTasksForCourse(courseToDelete.id).length
          )}
          confirmLabel="Delete course"
          isBusy={isDeleting}
          errorMessage={deleteError}
          onConfirm={confirmDelete}
          onCancel={closeModal}
        />
      )}
    </>
  );
}
