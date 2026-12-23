
import { Link, useNavigate } from "react-router-dom";
import "../styles/pages/not-found.css";

export default function NotFoundPage() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <main className="not-found-page">
      <div className="not-found-container">
        <div className="not-found-illustration" aria-hidden="true">
          <div className="not-found-orbit orbit-one" />
          <div className="not-found-orbit orbit-two" />

          <div className="not-found-planet">
            <span className="planet-crater crater-one" />
            <span className="planet-crater crater-two" />
            <span className="planet-crater crater-three" />
          </div>

          <div className="not-found-floating-star star-one">✦</div>
          <div className="not-found-floating-star star-two">✧</div>
          <div className="not-found-floating-star star-three">✦</div>

          <span className="not-found-number">404</span>
        </div>

        <div className="not-found-content">
          <span className="not-found-eyebrow">
            OOPS! PAGE NOT FOUND
          </span>

          <h1>
            Looks like you're
            <span> lost in space.</span>
          </h1>

          <p>
            The page you're looking for doesn't exist or may have
            been moved. Don't worry, let's get you back on track!
          </p>

          <div className="not-found-actions">
            <Link to="/" className="not-found-home-button">
              <span aria-hidden="true">⌂</span>
              Back to Home
            </Link>

            <button
              type="button"
              className="not-found-back-button"
              onClick={handleGoBack}
            >
              <span aria-hidden="true">←</span>
              Go Back
            </button>
          </div>

          <div className="not-found-footer">
            <span className="not-found-footer-dot" />
            <span>Let's find something delicious instead.</span>
          </div>
        </div>
      </div>
    </main>
  );
}
