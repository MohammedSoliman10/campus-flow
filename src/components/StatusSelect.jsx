import { useState } from "react";

import { TASK_STATUS_OPTIONS } from "../constants/taskOptions.js";
import { useCampus } from "../context/useCampus.js";
import styles from "./StatusSelect.module.css";

/*
  Dropdown that changes a task's status straight away.

  It is used on the task list (quick status update) and on the task detail
  page. Choosing a new option sends PATCH /tasks/:id/status through the
  shared context, so the whole app updates without a full form submit.
*/
export default function StatusSelect({ task }) {
  const { changeTaskStatus, showNotice } = useCampus();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(event) {
    const newStatus = event.target.value;

    if (newStatus === task.status) return;

    setIsSaving(true);
    setError("");

    try {
      const savedTask = await changeTaskStatus(task.id, newStatus);
      const label = TASK_STATUS_OPTIONS.find(
        (option) => option.value === savedTask.status
      ).label;
      showNotice(`"${savedTask.title}" is now ${label}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <span className={styles.wrapper}>
      <label className="visually-hidden" htmlFor={`status-${task.id}`}>
        Status of {task.title}
      </label>
      <select
        id={`status-${task.id}`}
        className={styles.select}
        value={task.status}
        onChange={handleChange}
        disabled={isSaving}
      >
        {TASK_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
