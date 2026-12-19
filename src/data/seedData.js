/*
  Seed data for the app.

  These records are written to the local mock backend the first time the app
  runs, so the screens are never empty. Due dates are created relative to
  "today" to keep the dashboard's upcoming deadlines realistic.
*/

function dateFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function timestampDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

export const SEED_COURSES = [
  {
    id: 1,
    name: "Human Computer Interaction",
    code: "HCI301",
    instructor: "Dr. Mona Adel",
    description:
      "Design principles, usability and how to evaluate interfaces with real users.",
  },
  {
    id: 2,
    name: "Data Structures",
    code: "CS201",
    instructor: "Dr. Khaled Sami",
    description:
      "Lists, stacks, queues, trees and graphs, with an emphasis on choosing the right structure.",
  },
  {
    id: 3,
    name: "Database Systems",
    code: "CS305",
    instructor: "Dr. Sara Ibrahim",
    description:
      "Relational modelling, normalization and writing SQL queries that scale.",
  },
  {
    id: 4,
    name: "Web Development",
    code: "CS310",
    instructor: "Dr. Omar Hassan",
    description:
      "Modern front-end development with React, from components to routing and data fetching.",
  },
];

export const SEED_TASKS = [
  {
    id: 1,
    title: "Write the project proposal",
    description:
      "One page describing the problem, the target users and the planned screens.",
    courseId: 1,
    dueDate: dateFromToday(-6),
    priority: "high",
    status: "completed",
    updatedAt: timestampDaysAgo(4),
  },
  {
    id: 2,
    title: "Design low-fidelity wireframes",
    description: "Sketch the dashboard, courses and tasks screens on paper.",
    courseId: 1,
    dueDate: dateFromToday(2),
    priority: "high",
    status: "in-progress",
    updatedAt: timestampDaysAgo(0),
  },
  {
    id: 3,
    title: "Prepare the usability test report",
    description:
      "Summarize the findings from testing the app with five students.",
    courseId: 1,
    dueDate: dateFromToday(9),
    priority: "medium",
    status: "todo",
    updatedAt: timestampDaysAgo(6),
  },
  {
    id: 4,
    title: "Implement a balanced binary search tree",
    description: "Insert, search and delete in O(log n) on average.",
    courseId: 2,
    dueDate: dateFromToday(1),
    priority: "medium",
    status: "in-progress",
    updatedAt: timestampDaysAgo(1),
  },
  {
    id: 5,
    title: "Solve the graph traversal sheet",
    description: "Breadth-first and depth-first search problems, questions 1 to 8.",
    courseId: 2,
    dueDate: dateFromToday(5),
    priority: "low",
    status: "todo",
    updatedAt: timestampDaysAgo(7),
  },
  {
    id: 6,
    title: "Normalize the ER diagram",
    description: "Take the schema to third normal form and list the changes.",
    courseId: 3,
    dueDate: dateFromToday(-2),
    priority: "medium",
    status: "completed",
    updatedAt: timestampDaysAgo(2),
  },
  {
    id: 7,
    title: "Build the SQL queries lab",
    description: "Write joins, group-by queries and one stored procedure.",
    courseId: 3,
    dueDate: dateFromToday(3),
    priority: "high",
    status: "todo",
    updatedAt: timestampDaysAgo(5),
  },
  {
    id: 8,
    title: "React routing exercise",
    description: "Convert the example app to nested routes with a shared layout.",
    courseId: 4,
    dueDate: dateFromToday(-1),
    priority: "low",
    status: "completed",
    updatedAt: timestampDaysAgo(3),
  },
  {
    id: 9,
    title: "Build the courses page",
    description: "List, add, edit and delete courses using the shared API client.",
    courseId: 4,
    dueDate: dateFromToday(4),
    priority: "medium",
    status: "todo",
    updatedAt: timestampDaysAgo(8),
  },
];
export const SEED_PROFILE = {
  name: "Mariam Hassan",
  email: "mariam.hassan@university.edu",
  university: "Menoufia University",
  major: "Computer Science",
  year: "Third year",
  theme: "light",
};
