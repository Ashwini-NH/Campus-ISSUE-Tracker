// Shared loading, error and empty states so every screen handles them the same way.
export default function StateMessage({ type = 'empty', message = '', onRetry }) {
  if (type === 'loading') return <div className="state">Loading…</div>;
  if (type === 'error') {
    return (
      <div className="state error">
        <p>{message || 'Something went wrong.'}</p>
        {onRetry && <button onClick={onRetry}>Retry</button>}
      </div>
    );
  }
  return <div className="state">{message || 'Nothing to show yet.'}</div>;
}
