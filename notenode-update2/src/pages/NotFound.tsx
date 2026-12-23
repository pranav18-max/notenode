import { Link } from "react-router-dom";
import { pageCopy } from "../data/siteContent";

export default function NotFound() {
  return (
    <div className="container page center-text">
      <h1>{pageCopy.common.notFoundTitle}</h1>
      <p className="muted">{pageCopy.common.notFoundBody}</p>
      <Link to="/feed" className="btn btn-primary">{pageCopy.common.goFeed}</Link>
    </div>
  );
}
