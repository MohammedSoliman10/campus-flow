import styles from "./Badge.module.css";

/*
  Small coloured label used for task status and priority.
  tone: "neutral" | "info" | "warning" | "success" | "danger" | "primary"
*/
export default function Badge({ tone = "neutral", children }) {
  return (
    <span className={`${styles.badge} ${styles[tone] ?? styles.neutral}`}>
      {children}
    </span>
  );
}
