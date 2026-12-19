import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { CampusProvider } from "./context/CampusProvider.jsx";
import router from "./router.jsx";
import "./index.css";

const rootElement = document.getElementById("root");

// CampusProvider wraps the router, so every page can use useCampus().
ReactDOM.createRoot(rootElement).render(
  <CampusProvider>
    <RouterProvider router={router} />
  </CampusProvider>
);
