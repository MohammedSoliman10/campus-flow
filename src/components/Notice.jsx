import { useEffect } from "react";

import styles from "./Notice.module.css";

const NOTICE_DURATION_MS = 4000;

/*
  Green success message shown at the top of the page after an action
  succeeds ("Course ... was created."). It disappears by itself after a few
  seconds, or when the user closes it.
*/
export default function Notice({ message, onDismiss }) {
  useEffect(() => {
    if (!message) return undefined;

    const timer = setTimeout(onDismiss, NOTICE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className={styles.notice} role="status">
      <span>{message}</span>
      <button
        type="button"
        className={styles.dismiss}
        onClick={onDismiss}
        aria-label="Dismiss message"
      >
        &times;
      </button>
    </div>
  );
}
