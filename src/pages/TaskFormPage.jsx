import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import FormField from "../components/FormField.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import NotFoundMessage from "../components/NotFoundMessage.jsx";
import PageHeader from "../components/PageHeader.jsx";
import {
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import styles from "./TaskFormPage.module.css";

/*
  One form for two routes:
    /tasks/new             -> create a task
    /tasks/:taskId/edit    -> edit an existing task

  /tasks/new?courseId=4 (the "Add task" button on a course page) preselects
  that course in the dropdown.
*/
export default function TaskFormPage() {
  const { taskId } = useParams();
  const { isLoading, loadError, reload, findTask } = useCampus();

  const isEditing = Boolean(taskId);
  const task = isEditing ? findTask(taskId) : undefined;

  return (
    <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
      {isEditing && !task ? (
        <NotFoundMessage
          title="Task not found"
          message={`There is no task with id ${taskId} in your list. It may have been deleted.`}
          backTo="/tasks"
          backLabel="Back to tasks"
        />
      ) : (
        <>
          <PageHeader
            title={isEditing ? "Edit task" : "New task"}
            subtitle={
              isEditing
                ? "Update the details of this task."
                : "Add something you need to get done."
            }
          />
          <TaskForm key={task?.id ?? "new"} task={task} />
        </>
      )}
    </LoadStatus>
  );
}

/* ---------- The form itself ---------- */

const EMPTY_FORM = {
  title: "",
  description: "",
  courseId: "",
  dueDate: "",
  priority: "medium",
  status: "todo",
};

function TaskForm({ task }) {
  const { courses, addTask, editTask, showNotice } = useCampus();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isEditing = Boolean(task);

  // From /tasks/new?courseId=4, but only if that course still exists.
  const requestedCourseId = searchParams.get("courseId") ?? "";
  const initialCourseId = courses.some(
    (course) => course.id === Number(requestedCourseId)
  )
    ? requestedCourseId
    : "";

  const [formValues, setFormValues] = useState(() =>
    isEditing
      ? {
          title: task.title,
          description: task.description,
          courseId: String(task.courseId),
          dueDate: task.dueDate,
          priority: task.priority,
          status: task.status,
        }
      : { ...EMPTY_FORM, courseId: initialCourseId }
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Automatic focus on the first field when the form opens (useRef bonus).
  const titleInputRef = useRef(null);
  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormValues((current) => ({ ...current, [name]: value }));
    // Changing a field clears its error message.
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  }

  function findValidationErrors() {
    const errors = {};

    if (!formValues.title.trim()) {
      errors.title = "Task title is required.";
    }
    if (!formValues.courseId) {
      errors.courseId = "Please choose a course for this task.";
    }
    if (!formValues.dueDate) {
      errors.dueDate = "Due date is required.";
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = findValidationErrors();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    const payload = {
      title: formValues.title.trim(),
      description: formValues.description.trim(),
      courseId: Number(formValues.courseId),
      dueDate: formValues.dueDate,
      priority: formValues.priority,
      status: formValues.status,
    };

    setIsSaving(true);
    setSubmitError("");

    try {
      const savedTask = isEditing
        ? await editTask(task.id, payload)
        : await addTask(payload);

      showNotice(
        isEditing
          ? `Task "${savedTask.title}" was updated.`
          : `Task "${savedTask.title}" was created.`
      );
      navigate(`/tasks/${savedTask.id}`);
    } catch (error) {
      // The API refused the save (for example a validation message).
      setSubmitError(error.message);
      setIsSaving(false);
    }
  }

  const canSave = courses.length > 0;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {!canSave && (
        <p className={styles.emptyCourses}>
          You need at least one course before adding a task.{" "}
          <Link to="/courses/new">Add a course first</Link>.
        </p>
      )}

      {submitError && (
        <p className={styles.formError} role="alert">
          Could not save the task: {submitError}
        </p>
      )}

      <FormField
        htmlFor="task-title"
        label="Task title"
        error={fieldErrors.title}
      >
        <input
          id="task-title"
          name="title"
          type="text"
          ref={titleInputRef}
          value={formValues.title}
          onChange={handleChange}
          placeholder="e.g. Write the project proposal"
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? "task-title-error" : undefined}
        />
      </FormField>

      <FormField
        htmlFor="task-description"
        label="Description (optional)"
        error={fieldErrors.description}
      >
        <textarea
          id="task-description"
          name="description"
          rows={4}
          value={formValues.description}
          onChange={handleChange}
          placeholder="What exactly needs to be done?"
        />
      </FormField>

      <div className={styles.row}>
        <FormField
          htmlFor="task-course"
          label="Course"
          error={fieldErrors.courseId}
        >
          <select
            id="task-course"
            name="courseId"
            value={formValues.courseId}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.courseId)}
            aria-describedby={
              fieldErrors.courseId ? "task-course-error" : undefined
            }
          >
            <option value="">Select a course</option>
            {courses.map((course) => (
              <option key={course.id} value={String(course.id)}>
                {course.name} ({course.code})
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          htmlFor="task-due-date"
          label="Due date"
          error={fieldErrors.dueDate}
        >
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={formValues.dueDate}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.dueDate)}
            aria-describedby={
              fieldErrors.dueDate ? "task-due-date-error" : undefined
            }
          />
        </FormField>
      </div>

      <div className={styles.row}>
        <FormField htmlFor="task-priority" label="Priority">
          <select
            id="task-priority"
            name="priority"
            value={formValues.priority}
            onChange={handleChange}
          >
            {TASK_PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField htmlFor="task-status" label="Status">
          <select
            id="task-status"
            name="status"
            value={formValues.status}
            onChange={handleChange}
          >
            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className={styles.actions}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSaving || !canSave}
        >
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Create task"}
        </button>
        <Link
          to={isEditing ? `/tasks/${task.id}` : "/tasks"}
          className="btn btn-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
