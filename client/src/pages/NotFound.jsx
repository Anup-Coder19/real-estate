import Button from '../components/common/Button.jsx';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-3 text-muted">The page you are looking for does not exist or has moved.</p>
      <Button to="/listings" className="mt-6">Browse properties</Button>
    </div>
  );
}
