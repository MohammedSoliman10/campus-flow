import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { CampusProvider } from "./context/CampusProvider.jsx";
import router from "./router.jsx";
import { applyStoredTheme } from "./utils/theme.js";
import "./index.css";

// Apply the last chosen theme before the first paint, so a dark theme does
// not flash light while the profile loads.
applyStoredTheme();

const rootElement = document.getElementById("root");

// CampusProvider wraps the router, so every page can use useCampus().
ReactDOM.createRoot(rootElement).render(
  <CampusProvider>
    <RouterProvider router={router} />
  </CampusProvider>
);
