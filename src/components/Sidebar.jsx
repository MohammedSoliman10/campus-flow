import { NavLink } from "react-router-dom";

import styles from "./Sidebar.module.css";

/*
  The navigation items of the app. Each one is a NavLink, which is a normal
  <a> element that also knows when its own route is the active one, so we can
  highlight it for the user.
*/
const NAV_ITEMS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/courses", label: "Courses" },
  { to: "/tasks", label: "Tasks" },
  { to: "/profile", label: "Profile & Settings" },
];

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.logo} aria-hidden="true">
          CF
        </span>
        <div>
          <p className={styles.brandName}>Campus Flow</p>
          <p className={styles.brandTagline}>Student productivity</p>
        </div>
      </div>

      <nav aria-label="Main navigation">
        <ul className={styles.navList}>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? `${styles.link} ${styles.active}` : styles.link
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
