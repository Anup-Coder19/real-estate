import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-muted" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden />
      <span>{label}...</span>
    </div>
  );
}

export const PageSpinner = () => (
  <div className="grid min-h-[50vh] place-items-center">
    <Spinner />
  </div>
);
