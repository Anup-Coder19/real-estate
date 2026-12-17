import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants.js';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted">
        <p>{APP_NAME} is a college minor project. Every listing is checked by an admin before it goes live.</p>
        <nav className="flex gap-4" aria-label="Footer">
          <Link to="/listings?listingType=sale" className="hover:text-brand">Buy</Link>
          <Link to="/listings?listingType=rent" className="hover:text-brand">Rent</Link>
          <Link to="/register" className="hover:text-brand">List your property</Link>
        </nav>
      </div>
    </footer>
  );
}
