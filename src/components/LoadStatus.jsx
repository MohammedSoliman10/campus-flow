import styles from "./LoadStatus.module.css";

/*
  Wraps page content and shows the right state while the shared data loads:

    <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
      ...the page content...
    </LoadStatus>

  - loading -> a small spinner and "Loading your campus data..."
  - error   -> a message and a "Try again" button
  - ready   -> the children
*/
export default function LoadStatus({ isLoading, error, onRetry, children }) {
  if (isLoading) {
    return (
      <p className={styles.loading} role="status">
        Loading your campus data...
      </p>
    );
  }

  if (error) {
    return (
      <div className={styles.errorBox} role="alert">
        <p>Could not load your data: {error}</p>
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  return children;
}
