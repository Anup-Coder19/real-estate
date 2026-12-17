import Button from './Button.jsx';

// An empty screen should tell people what to do next.
export default function EmptyState({ title, text, actionLabel, actionTo, onAction }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center">
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mx-auto mt-1 max-w-md text-muted">{text}</p>}
      {actionLabel && (
        <Button className="mt-5" to={actionTo} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-lg border border-danger/30 bg-danger-soft px-6 py-8 text-center" role="alert">
      <p className="font-semibold text-danger">{message || 'Something went wrong.'}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
