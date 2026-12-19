import PageHeader from "../components/PageHeader.jsx";
import { useCampus } from "../context/useCampus.js";

/*
  Temporary step 2 view: it proves that the mock API and the shared context
  load the seed data. The full dashboard is built in step 3.
*/
export default function DashboardPage() {
  const { courses, tasks, isLoading, loadError, reload } = useCampus();

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="An overview of your courses, tasks and upcoming deadlines."
      />

      {isLoading && <p>Loading your campus data...</p>}

      {loadError && (
        <div role="alert">
          <p>Could not load your data: {loadError}</p>
          <button onClick={reload}>Try again</button>
        </div>
      )}

      {!isLoading && !loadError && (
        <p>
          {courses.length} courses and {tasks.length} tasks loaded from the
          API.
        </p>
      )}
    </>
  );
}
