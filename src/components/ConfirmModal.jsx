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
  - Tab and Shift+Tab stay inside the dialog;
  - Escape or a click on the dark backdrop closes the dialog;
  - when it closes, focus returns to the button that opened it.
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
  const confirmButtonRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    cancelButtonRef.current?.focus();

    // When the dialog closes, put focus back on the button that opened it.
    return () => {
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, []);

  // If deleting fails both buttons were disabled while busy; when they are
  // enabled again, move focus back into the dialog so keyboard users can
  // retry or cancel.
  useEffect(() => {
    if (!isBusy && errorMessage) {
      confirmButtonRef.current?.focus();
    }
  }, [isBusy, errorMessage]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isBusy) {
        onCancel();
        return;
      }

      if (event.key !== "Tab") return;

      const buttons = dialogRef.current?.querySelectorAll(
        "button:not(:disabled)"
      );
      if (!buttons || buttons.length === 0) return;

      const firstButton = buttons[0];
      const lastButton = buttons[buttons.length - 1];

      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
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
        ref={dialogRef}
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
            ref={confirmButtonRef}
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
