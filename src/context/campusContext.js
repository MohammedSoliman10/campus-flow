import { createContext } from "react";

/*
  The context object itself. CampusProvider fills it with data,
  and the useCampus() hook reads it. Keeping it in its own file keeps the
  provider and the hook easy to find.
*/
export const CampusContext = createContext(null);
