import styles from "./FormField.module.css";

/*
  One labelled form control: the label, the input/select/textarea passed as
  children, and the error message underneath when validation fails.

  The control should use the same id as htmlFor and point
  aria-describedby to `${htmlFor}-error` so screen readers read the error.
*/
export default function FormField({ htmlFor, label, error, hint, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
