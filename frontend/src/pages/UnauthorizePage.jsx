
import { Link } from "react-router-dom";

const UnauthorizedPage = () => {
  return (
    <main>
      <h1>403 - Access Denied</h1>

      <p>
        You do not have permission to access this page.
      </p>

      <Link to="/">Back to Home</Link>
    </main>
  );
};

export default UnauthorizedPage;
