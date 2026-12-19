/*
  Date helpers for task due dates.

  A due date is stored as plain text "YYYY-MM-DD" (no time, no time zone).
  Comparing dates as text works for sorting; for "how many days left" we
  convert them to local dates at midnight so the answer is always whole days.
*/

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// "2026-12-20" -> Date at local midnight
export function parseDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Date -> "YYYY-MM-DD" using the local calendar day
export function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayAsDateString() {
  return toDateString(new Date());
}

// Number of days from today to the due date: 0 = today, -2 = two days late.
export function daysUntil(dateString) {
  const today = parseDate(todayAsDateString());
  const dueDate = parseDate(dateString);
  return Math.round((dueDate - today) / ONE_DAY_MS);
}

// "2026-12-20" -> "20 Dec 2026"
export function formatDate(dateString) {
  return parseDate(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Short human sentence for a due date: "Due today", "2 days overdue", ...
export function describeDueDate(dateString) {
  const days = daysUntil(dateString);

  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return "1 day overdue";
  return `${Math.abs(days)} days overdue`;
}
