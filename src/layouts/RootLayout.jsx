import { Outlet } from "react-router-dom";

import Notice from "../components/Notice.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useCampus } from "../context/useCampus.js";
import styles from "./RootLayout.module.css";

/*
  RootLayout is the frame of the app: a fixed sidebar on the left and
  the current page on the right. The success notice sits above the page
  content so every page can use it by calling showNotice().
*/
export default function RootLayout() {
  const { notice, clearNotice } = useCampus();

  return (
    <div className={styles.layout}>
      <Sidebar />

      <main className={styles.content}>
        <Notice message={notice} onDismiss={clearNotice} />
        <Outlet />
      </main>
    </div>
  );
}
