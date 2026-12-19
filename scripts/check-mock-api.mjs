/*
  Checks the mock backend without a browser.

  Run with:  node scripts/check-mock-api.mjs

  It gives the backend a small in-memory localStorage stand-in, then sends
  real requests and verifies the status codes and data that come back.
*/

const memoryStore = new Map();

globalThis.localStorage = {
  getItem: (key) => (memoryStore.has(key) ? memoryStore.get(key) : null),
  setItem: (key, value) => memoryStore.set(key, String(value)),
  removeItem: (key) => memoryStore.delete(key),
};

const { handleRequest } = await import("../src/api/mockBackend.js");

let failureCount = 0;

function check(name, condition, details = "") {
  if (condition) {
    console.log(`PASS  ${name}`);
  } else {
    failureCount += 1;
    console.log(`FAIL  ${name} ${details}`);
  }
}

function request(method, url, body) {
  return handleRequest({ method, url, body });
}

/* Seed data is created on first use */
check("GET /courses returns 4 seed courses", request("get", "/courses").data.length === 4);
check("GET /tasks returns 9 seed tasks", request("get", "/tasks").data.length === 9);
check("GET /profile returns a profile", request("get", "/profile").data.name.length > 0);

/* Courses CRUD */
const courseDraft = {
  name: "Operating Systems",
  code: "CS320",
  instructor: "Dr. Hana Farouk",
  description: "Processes, threads and memory.",
};

const createdCourse = request("post", "/courses", courseDraft);
check("POST /courses returns 201 with id 5", createdCourse.status === 201 && createdCourse.data.id === 5);

const updatedCourse = request("put", "/courses/5", { ...courseDraft, name: "Operating Systems II" });
check("PUT /courses/5 updates the name", updatedCourse.status === 200 && updatedCourse.data.name === "Operating Systems II");

check("GET /courses/999 returns 404", request("get", "/courses/999").status === 404);
check("POST /courses without a name returns 400", request("post", "/courses", { code: "X", instructor: "Y" }).status === 400);

/* Tasks CRUD and status PATCH */
const createdTask = request("post", "/tasks", {
  title: "Lab 1",
  description: "Process scheduling",
  courseId: 5,
  dueDate: "2026-12-30",
  priority: "high",
});
check("POST /tasks returns 201 and defaults to todo", createdTask.status === 201 && createdTask.data.status === "todo");

const patchedTask = request("patch", "/tasks/10/status", { status: "completed" });
check("PATCH /tasks/10/status updates the status", patchedTask.status === 200 && patchedTask.data.status === "completed");

check("PATCH with an unknown status returns 400", request("patch", "/tasks/10/status", { status: "done" }).status === 400);
check("POST /tasks with a missing course returns 400", request("post", "/tasks", { ...createdTask.data, courseId: 999 }).status === 400);
check("GET /tasks/999 returns 404", request("get", "/tasks/999").status === 404);

/* Deleting a course also removes its tasks */
check("DELETE /courses/5 returns 204", request("delete", "/courses/5").status === 204);
check("Course 5 is gone after delete", request("get", "/courses/5").status === 404);
check("Tasks of course 5 are gone after delete", request("get", "/tasks").data.every((task) => task.courseId !== 5));

/* Data is kept in localStorage, so it survives a reload */
const saved = JSON.parse(memoryStore.get("campus-flow-db"));
check("localStorage holds the updated data", saved.courses.length === 4 && saved.tasks.length === 9);

if (failureCount > 0) {
  console.log(`\n${failureCount} check(s) failed`);
  process.exit(1);
}

console.log("\nAll mock API checks passed");
