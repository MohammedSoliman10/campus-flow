import {
  TASK_PRIORITY_OPTIONS,
  TASK_SORT_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "../constants/taskOptions.js";
import styles from "./TaskFilters.module.css";

/*
  The search, filter and sort bar on the Tasks page.

  It has no state of its own: the current choices come in as `filters`,
  and every change is reported through onChange({ [name]: value }).
  The page turns that into URL query parameters.
*/
export default function TaskFilters({
  filters,
  courses,
  visibleCount,
  totalCount,
  onChange,
  onClear,
}) {
  function handleChange(event) {
    const { name, value } = event.target;
    onChange({ [name]: value });
  }

  const hasActiveFilters =
    filters.search !== "" ||
    filters.status !== "all" ||
    filters.priority !== "all" ||
    filters.course !== "all";

  return (
    <section className={styles.panel} aria-label="Search, filter and sort tasks">
      <div className={styles.grid}>
        <div className={styles.field}>
          <label htmlFor="task-search">Search</label>
          <input
            id="task-search"
            name="search"
            type="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search tasks by title"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="filter-status">Status</label>
          <select
            id="filter-status"
            name="status"
            value={filters.status}
            onChange={handleChange}
          >
            <option value="all">All statuses</option>
            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="filter-priority">Priority</label>
          <select
            id="filter-priority"
            name="priority"
            value={filters.priority}
            onChange={handleChange}
          >
            <option value="all">All priorities</option>
            {TASK_PRIORITY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="filter-course">Course</label>
          <select
            id="filter-course"
            name="course"
            value={filters.course}
            onChange={handleChange}
          >
            <option value="all">All courses</option>
            {courses.map((course) => (
              <option key={course.id} value={String(course.id)}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="sort-tasks">Sort by</label>
          <select
            id="sort-tasks"
            name="sort"
            value={filters.sort}
            onChange={handleChange}
          >
            {TASK_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.footer}>
        <p className={styles.count} aria-live="polite">
          Showing {visibleCount} of {totalCount}{" "}
          {totalCount === 1 ? "task" : "tasks"}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-small btn-secondary"
            onClick={onClear}
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
