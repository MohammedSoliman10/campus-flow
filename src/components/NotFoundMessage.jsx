import { Link } from "react-router-dom";

import styles from "./NotFoundMessage.module.css";

/*
  Friendly "not found" block for a detail page or a form whose record does
  not exist (any more): a title, a short explanation and a link back.
*/
export default function NotFoundMessage({ title, message, backTo, backLabel }) {
  return (
    <div className={styles.box}>
      <h1 className={styles.title}>{title}</h1>
      <p>{message}</p>
      <Link to={backTo} className="btn btn-secondary">
        {backLabel}
      </Link>
    </div>
  );
}
