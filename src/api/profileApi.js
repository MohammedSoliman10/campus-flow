import httpClient from "./httpClient.js";

/*
  Profile endpoints: the student's personal details and chosen theme.
*/

export async function getProfile() {
  const response = await httpClient.get("/profile");
  return response.data;
}

export async function updateProfile(profile) {
  const response = await httpClient.put("/profile", profile);
  return response.data;
}
