import { Link } from "react-router-dom";

import Badge from "../components/Badge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import {
  TASK_STATUS_OPTIONS,
  getPriorityOption,
  getStatusOption,
} from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import {
  daysUntil,
  describeDueDate,
  formatDate,
} from "../utils/dateHelpers.js";
import styles from "./DashboardPage.module.css";

// How many tasks each dashboard list shows before "View all tasks" takes over.
const MAX_LIST_ITEMS = 5;

export default function DashboardPage() {
  const {
    courses,
    tasks,
    profile,
    isLoading,
    loadError,
    reload,
    findCourse,
  } = useCampus();

  const firstName = profile ? profile.name.split(" ")[0] : "there";

  // One number per status: To Do, In Progress, Completed.
  const statusCounts = TASK_STATUS_OPTIONS.map((option) => ({
    ...option,
    count: tasks.filter((task) => task.status === option.value).length,
  }));

  // Not finished and due today or later, nearest deadline first.
  const upcomingDeadlines = tasks
    .filter((task) => task.status !== "completed" && daysUntil(task.dueDate) >= 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, MAX_LIST_ITEMS);

  // Most recently changed first.
  const recentlyUpdated = [...tasks]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, MAX_LIST_ITEMS);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome back, ${firstName}. Here is your semester at a glance.`}
      />

      {isLoading && <p>Loading your campus data...</p>}

      {loadError && (
        <div className={styles.errorBox} role="alert">
          <p>Could not load your data: {loadError}</p>
          <button type="button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !loadError && (
        <>
          <section className={styles.statsGrid} aria-label="Summary">
            <StatCard label="Total courses" value={courses.length} />
            <StatCard label="Total tasks" value={tasks.length} />
            {statusCounts.map((option) => (
              <StatCard
                key={option.value}
                label={option.label}
                value={option.count}
                tone={option.tone}
              />
            ))}
          </section>

          <div className={styles.columns}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <h2>Upcoming deadlines</h2>
                <Link to="/tasks">View all tasks</Link>
              </div>

              {upcomingDeadlines.length === 0 ? (
                <p className={styles.empty}>
                  Nothing is due right now. Enjoy the free time!
                </p>
              ) : (
                <ul className={styles.list}>
                  {upcomingDeadlines.map((task) => {
                    const priority = getPriorityOption(task.priority);

                    return (
                      <li key={task.id} className={styles.item}>
                        <div>
                          <Link
                            to={`/tasks/${task.id}`}
                            className={styles.itemTitle}
                          >
                            {task.title}
                          </Link>
                          <p className={styles.itemMeta}>
                            {findCourse(task.courseId)?.name ?? "Unknown course"}
                            {" · "}
                            {formatDate(task.dueDate)}
                          </p>
                        </div>

                        <div className={styles.itemSide}>
                          <Badge tone={priority.tone}>{priority.label}</Badge>
                          <span className={styles.dueText}>
                            {describeDueDate(task.dueDate)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <h2>Recently updated</h2>
                <Link to="/tasks">View all tasks</Link>
              </div>

              {recentlyUpdated.length === 0 ? (
                <p className={styles.empty}>No tasks yet.</p>
              ) : (
                <ul className={styles.list}>
                  {recentlyUpdated.map((task) => {
                    const status = getStatusOption(task.status);

                    return (
                      <li key={task.id} className={styles.item}>
                        <div>
                          <Link
                            to={`/tasks/${task.id}`}
                            className={styles.itemTitle}
                          >
                            {task.title}
                          </Link>
                          <p className={styles.itemMeta}>
                            {findCourse(task.courseId)?.name ?? "Unknown course"}
                          </p>
                        </div>

                        <div className={styles.itemSide}>
                          <Badge tone={status.tone}>{status.label}</Badge>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <section className={styles.quickLinks} aria-label="Go to a section">
            <Link to="/courses" className={styles.quickLink}>
              <span className={styles.quickTitle}>Courses</span>
              <span className={styles.quickText}>
                See every course and its tasks
              </span>
            </Link>
            <Link to="/tasks" className={styles.quickLink}>
              <span className={styles.quickTitle}>Tasks</span>
              <span className={styles.quickText}>
                Search, filter and sort all tasks
              </span>
            </Link>
            <Link to="/profile" className={styles.quickLink}>
              <span className={styles.quickTitle}>Profile &amp; Settings</span>
              <span className={styles.quickText}>
                Update your details and theme
              </span>
            </Link>
          </section>
        </>
      )}
    </>
  );
}
