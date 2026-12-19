/*
  Plain-language messages for destructive actions. They are kept together so
  the wording is the same in the list page and the detail page.
*/

// Message shown before deleting a course, including what happens to its tasks.
export function describeCourseDelete(course, taskCount) {
  let taskSentence = "It has no tasks.";
  if (taskCount === 1) taskSentence = "Its 1 task will be deleted too.";
  if (taskCount > 1) taskSentence = `Its ${taskCount} tasks will be deleted too.`;

  return `"${course.name}" (${course.code}) will be removed permanently. ${taskSentence}`;
}

// Message shown before deleting a single task.
export function describeTaskDelete(task) {
  return `"${task.title}" will be removed permanently. This cannot be undone.`;
}
