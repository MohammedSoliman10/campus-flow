import { Link } from "react-router-dom";

import PageHeader from "../components/PageHeader.jsx";

export default function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="Page not found"
        subtitle="The address you opened does not match any page in Campus Flow."
      />
      <p>
        <Link to="/">Go back to the dashboard</Link>
      </p>
    </>
  );
}
