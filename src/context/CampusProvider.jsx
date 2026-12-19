import { useCallback, useEffect, useState } from "react";

import * as coursesApi from "../api/coursesApi.js";
import * as tasksApi from "../api/tasksApi.js";
import * as profileApi from "../api/profileApi.js";
import { applyTheme, rememberTheme } from "../utils/theme.js";
import { CampusContext } from "./campusContext.js";

/*
  CampusProvider is the shared data of the app.

  - On start-up it loads courses, tasks and the profile once from the API.
  - Pages read data with useCampus() instead of calling the API themselves.
  - Every action (addCourse, addTask, ...) sends the change to the API first
    and then updates the shared state, so all pages see the new data at once.
*/
export function CampusProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Short success message shown after an action, e.g. "Course ... was saved."
  const [notice, setNotice] = useState("");

  // Fetches all three lists. Used on start-up and by "Try again".
  async function fetchEverything() {
    try {
      const [loadedCourses, loadedTasks, loadedProfile] = await Promise.all([
        coursesApi.getCourses(),
        tasksApi.getTasks(),
        profileApi.getProfile(),
      ]);

      setCourses(loadedCourses);
      setTasks(loadedTasks);
      setProfile(loadedProfile);
      setLoadError("");
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function reload() {
    setIsLoading(true);
    return fetchEverything();
  }

  useEffect(() => {
    // Fetching from the API is a real side effect. The state updates happen
    // after the request finishes, so this does not cause a synchronous
    // re-render loop; the lint rule cannot see across the async call.
    // eslint-disable-next-line react/set-state-in-effect
    fetchEverything();
  }, []);

  // Keep the page theme in sync with the saved profile (for example after
  // saving new settings). Before the profile arrives, the theme cached by
  // main.jsx stays in place.
  useEffect(() => {
    if (profile) {
      applyTheme(profile.theme);
    }
  }, [profile]);

  /* ---------- Success notice ---------- */

  function showNotice(message) {
    setNotice(message);
  }

  const clearNotice = useCallback(() => setNotice(""), []);

  /* ---------- Course actions ---------- */

  async function addCourse(course) {
    const savedCourse = await coursesApi.createCourse(course);
    setCourses((current) => [...current, savedCourse]);
    return savedCourse;
  }

  async function editCourse(id, course) {
    const savedCourse = await coursesApi.updateCourse(id, course);
    setCourses((current) =>
      current.map((item) => (item.id === id ? savedCourse : item))
    );
    return savedCourse;
  }

  async function removeCourse(id) {
    await coursesApi.deleteCourse(id);
    setCourses((current) => current.filter((course) => course.id !== id));
    setTasks((current) => current.filter((task) => task.courseId !== id));
  }

  /* ---------- Task actions ---------- */

  async function addTask(task) {
    const savedTask = await tasksApi.createTask(task);
    setTasks((current) => [...current, savedTask]);
    return savedTask;
  }

  async function editTask(id, task) {
    const savedTask = await tasksApi.updateTask(id, task);
    setTasks((current) =>
      current.map((item) => (item.id === id ? savedTask : item))
    );
    return savedTask;
  }

  async function removeTask(id) {
    await tasksApi.deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  async function changeTaskStatus(id, status) {
    const savedTask = await tasksApi.updateTaskStatus(id, status);
    setTasks((current) =>
      current.map((item) => (item.id === id ? savedTask : item))
    );
    return savedTask;
  }

  /* ---------- Profile action ---------- */

  async function saveProfile(changes) {
    const savedProfile = await profileApi.updateProfile({
      ...profile,
      ...changes,
    });
    rememberTheme(savedProfile.theme);
    setProfile(savedProfile);
    return savedProfile;
  }

  /* ---------- Lookup helpers ---------- */

  function findCourse(courseId) {
    return courses.find((course) => course.id === Number(courseId));
  }

  function findTask(taskId) {
    return tasks.find((task) => task.id === Number(taskId));
  }

  function getTasksForCourse(courseId) {
    return tasks.filter((task) => task.courseId === Number(courseId));
  }

  const sharedState = {
    courses,
    tasks,
    profile,
    isLoading,
    loadError,
    reload,
    notice,
    showNotice,
    clearNotice,
    addCourse,
    editCourse,
    removeCourse,
    addTask,
    editTask,
    removeTask,
    changeTaskStatus,
    saveProfile,
    findCourse,
    findTask,
    getTasksForCourse,
  };

  return (
    <CampusContext.Provider value={sharedState}>
      {children}
    </CampusContext.Provider>
  );
}
