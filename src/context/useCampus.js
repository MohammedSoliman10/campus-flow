import { useContext } from "react";

import { CampusContext } from "./campusContext.js";

/*
  useCampus() gives any component access to the shared campus data:
  courses, tasks, profile, loading/error flags and all the actions.

    const { courses, addCourse, isLoading } = useCampus();
*/
export function useCampus() {
  const sharedState = useContext(CampusContext);

  if (!sharedState) {
    throw new Error("useCampus must be used inside a CampusProvider");
  }

  return sharedState;
}
