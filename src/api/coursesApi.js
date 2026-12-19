import httpClient from "./httpClient.js";

/*
  Course endpoints. Each function returns only the response body, so pages
  never have to unwrap Axios's response object themselves.
*/

export async function getCourses() {
  const response = await httpClient.get("/courses");
  return response.data;
}

export async function getCourse(id) {
  const response = await httpClient.get(`/courses/${id}`);
  return response.data;
}

export async function createCourse(course) {
  const response = await httpClient.post("/courses", course);
  return response.data;
}

export async function updateCourse(id, course) {
  const response = await httpClient.put(`/courses/${id}`, course);
  return response.data;
}

export async function deleteCourse(id) {
  await httpClient.delete(`/courses/${id}`);
}
