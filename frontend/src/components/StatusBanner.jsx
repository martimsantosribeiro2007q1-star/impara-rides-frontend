export default function StatusBanner({ type, title, message, onRetry, action }) {
  return (
    <div
      className={`status-banner status-banner--${type}`}
      role={type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      {type === 'loading' && <span className="spinner" aria-hidden="true" />}
      <div className="status-banner__content">
        <h2>{title}</h2>
        {message && <p>{message}</p>}
      </div>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
      {action}
    </div>
  );
}
