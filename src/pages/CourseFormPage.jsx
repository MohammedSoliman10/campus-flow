import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import FormField from "../components/FormField.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import NotFoundMessage from "../components/NotFoundMessage.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useCampus } from "../context/useCampus.js";
import styles from "./CourseFormPage.module.css";

/*
  One form for two routes:
    /courses/new            -> create a course
    /courses/:courseId/edit -> edit an existing course

  This outer component handles the two things that differ between the routes:
  which page title to show, and what to do when the course to edit is missing.
*/
export default function CourseFormPage() {
  const { courseId } = useParams();
  const { isLoading, loadError, reload, findCourse } = useCampus();

  const isEditing = Boolean(courseId);
  const course = isEditing ? findCourse(courseId) : undefined;

  return (
    <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
      {isEditing && !course ? (
        <NotFoundMessage
          title="Course not found"
          message={`There is no course with id ${courseId} in your list. It may have been deleted.`}
          backTo="/courses"
          backLabel="Back to courses"
        />
      ) : (
        <>
          <PageHeader
            title={isEditing ? "Edit course" : "New course"}
            subtitle={
              isEditing
                ? "Update the details of this course."
                : "Add a course to your semester."
            }
          />
          <CourseForm key={course?.id ?? "new"} course={course} />
        </>
      )}
    </LoadStatus>
  );
}

/* ---------- The form itself ---------- */

// Used when creating a course. When editing, the course values replace these.
const EMPTY_FORM = {
  name: "",
  code: "",
  instructor: "",
  description: "",
};

function CourseForm({ course }) {
  const { addCourse, editCourse, showNotice } = useCampus();
  const navigate = useNavigate();
  const isEditing = Boolean(course);

  const [formValues, setFormValues] = useState(() =>
    isEditing
      ? {
          name: course.name,
          code: course.code,
          instructor: course.instructor,
          description: course.description,
        }
      : EMPTY_FORM
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Automatic focus on the first field when the form opens (useRef bonus).
  const nameInputRef = useRef(null);
  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormValues((current) => ({ ...current, [name]: value }));
    // Typing in a field clears its error message.
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  }

  function findValidationErrors() {
    const errors = {};

    if (!formValues.name.trim()) {
      errors.name = "Course name is required.";
    }
    if (!formValues.code.trim()) {
      errors.code = "Course code is required.";
    }
    if (!formValues.instructor.trim()) {
      errors.instructor = "Instructor name is required.";
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = findValidationErrors();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    const payload = {
      name: formValues.name.trim(),
      code: formValues.code.trim(),
      instructor: formValues.instructor.trim(),
      description: formValues.description.trim(),
    };

    setIsSaving(true);
    setSubmitError("");

    try {
      const savedCourse = isEditing
        ? await editCourse(course.id, payload)
        : await addCourse(payload);

      showNotice(
        isEditing
          ? `Course "${savedCourse.name}" was updated.`
          : `Course "${savedCourse.name}" was created.`
      );
      navigate(`/courses/${savedCourse.id}`);
    } catch (error) {
      // The API refused the save (for example a validation message).
      setSubmitError(error.message);
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitError && (
        <p className={styles.formError} role="alert">
          Could not save the course: {submitError}
        </p>
      )}

      <FormField htmlFor="course-name" label="Course name" error={fieldErrors.name}>
        <input
          id="course-name"
          name="name"
          type="text"
          ref={nameInputRef}
          value={formValues.name}
          onChange={handleChange}
          placeholder="e.g. Human Computer Interaction"
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "course-name-error" : undefined}
        />
      </FormField>

      <div className={styles.row}>
        <FormField htmlFor="course-code" label="Course code" error={fieldErrors.code}>
          <input
            id="course-code"
            name="code"
            type="text"
            value={formValues.code}
            onChange={handleChange}
            placeholder="e.g. HCI301"
            aria-invalid={Boolean(fieldErrors.code)}
            aria-describedby={fieldErrors.code ? "course-code-error" : undefined}
          />
        </FormField>

        <FormField
          htmlFor="course-instructor"
          label="Instructor"
          error={fieldErrors.instructor}
        >
          <input
            id="course-instructor"
            name="instructor"
            type="text"
            value={formValues.instructor}
            onChange={handleChange}
            placeholder="e.g. Dr. Mona Adel"
            aria-invalid={Boolean(fieldErrors.instructor)}
            aria-describedby={
              fieldErrors.instructor ? "course-instructor-error" : undefined
            }
          />
        </FormField>
      </div>

      <FormField
        htmlFor="course-description"
        label="Description (optional)"
        error={fieldErrors.description}
      >
        <textarea
          id="course-description"
          name="description"
          rows={4}
          value={formValues.description}
          onChange={handleChange}
          placeholder="What is this course about?"
        />
      </FormField>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Create course"}
        </button>
        <Link
          to={isEditing ? `/courses/${course.id}` : "/courses"}
          className="btn btn-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
