import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import styles from "./ConfirmModal.module.css";

/*
  Reusable confirmation dialog for destructive actions (deleting a course
  or a task).

  It is rendered with createPortal into document.body, which puts it on top
  of the whole page no matter where the button that opened it lives. While it
  is open it shows a title, a message explaining the consequence, an optional
  error message, a Cancel button and a red confirm button.

  Points for keyboard users:
  - focus moves to Cancel when the dialog opens (useRef), so pressing Enter
    by accident does not delete anything;
  - Escape closes the dialog;
  - clicking the dark backdrop closes it too.
*/
export default function ConfirmModal({
  title,
  message,
  confirmLabel = "Delete",
  busyLabel = "Deleting...",
  isBusy = false,
  errorMessage = "",
  onConfirm,
  onCancel,
}) {
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isBusy) {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isBusy, onCancel]);

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={isBusy ? undefined : onCancel}
      data-testid="confirm-backdrop"
    >
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-modal-title">{title}</h2>
        <p id="confirm-modal-message" className={styles.message}>
          {message}
        </p>

        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-secondary"
            ref={cancelButtonRef}
            onClick={onCancel}
            disabled={isBusy}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isBusy}
          >
            {isBusy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
