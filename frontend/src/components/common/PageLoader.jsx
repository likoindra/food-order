export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="page-loader__spinner" />
      <p>Preparing your experience...</p>
    </div>
  );
}