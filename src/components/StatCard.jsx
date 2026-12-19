import styles from "./StatCard.module.css";

/*
  One number from the dashboard with its label.
  tone colours the left border and the number.
*/
export default function StatCard({ label, value, tone = "primary" }) {
  return (
    <div className={`${styles.card} ${styles[tone] ?? styles.primary}`}>
      <p className={styles.value}>{value}</p>
      <p className={styles.label}>{label}</p>
    </div>
  );
}
