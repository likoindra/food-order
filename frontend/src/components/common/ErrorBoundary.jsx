
import { Component } from "react";
import { Link } from "react-router-dom";
import "../../styles/components/error-boundary.css";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Application rendering error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary-page">
          <div className="error-boundary-card">
            <div className="error-boundary-icon" aria-hidden="true">
              !
            </div>

            <span className="error-boundary-eyebrow">
              SOMETHING WENT WRONG
            </span>

            <h1>Oops! Something went wrong.</h1>

            <p>
              We encountered an unexpected problem while displaying
              this page. Please try again or return to the homepage.
            </p>

            <div className="error-boundary-actions">
              <button
                type="button"
                className="error-boundary-retry"
                onClick={this.handleRetry}
              >
                Try Again
              </button>

              <Link to="/" className="error-boundary-home">
                Back to Home
              </Link>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
