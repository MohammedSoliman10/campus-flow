import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar.jsx";
import styles from "./RootLayout.module.css";

/*
  RootLayout is the frame of the app: a fixed sidebar on the left and
  the current page on the right. <Outlet /> is the placeholder where
  React Router renders the matched child page.
*/
export default function RootLayout() {
  return (
    <div className={styles.layout}>
      <Sidebar />

      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
