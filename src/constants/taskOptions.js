/*
  The fixed choices for a task, with their display labels and the colour
  tone used by badges and stat cards. Forms, filters, badges and the mock
  backend all read from this one file, so labels and colours never drift
  apart.
*/

export const TASK_STATUS_OPTIONS = [
  { value: "todo", label: "To Do", tone: "neutral" },
  { value: "in-progress", label: "In Progress", tone: "info" },
  { value: "completed", label: "Completed", tone: "success" },
];

export const TASK_PRIORITY_OPTIONS = [
  { value: "low", label: "Low", tone: "neutral" },
  { value: "medium", label: "Medium", tone: "warning" },
  { value: "high", label: "High", tone: "danger" },
];

export const TASK_SORT_OPTIONS = [
  { value: "due-date", label: "Due date (soonest)" },
  { value: "priority", label: "Priority (highest)" },
];

export function getStatusOption(value) {
  return (
    TASK_STATUS_OPTIONS.find((option) => option.value === value) ?? {
      value,
      label: value,
      tone: "neutral",
    }
  );
}

export function getPriorityOption(value) {
  return (
    TASK_PRIORITY_OPTIONS.find((option) => option.value === value) ?? {
      value,
      label: value,
      tone: "neutral",
    }
  );
}
