import styles from "./PageHeader.module.css";

/*
  Shared heading for every page: a title, an optional one-line subtitle and
  an optional action (usually a "New ..." link or button) on the right.
*/
export default function PageHeader({ title, subtitle, action }) {
  return (
    <header className={styles.header}>
      <div>
        <h1>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      {action && <div className={styles.action}>{action}</div>}
    </header>
  );
}
