import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import Logo from "./logo.jsx";
import useAuth from "../../hooks/useAuth.js";

export default function Footer() {
  const { user, canList } = useAuth();
  return (
    <footer className="mt-16 border-t border-white/10 bg-brand">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-6 text-sm text-white/70 lg:flex-row lg:justify-between">
        <Logo size="size-8" />
        <p className="text-white/50">Luxury • Heritage • Modern Real Estate</p>
        <a
          href="mailto:info.basobasnepal@gmail.com"
          className="inline-flex items-center gap-2 text-white/80 hover:text-marigold"
        >
          <Mail className="size-4" aria-hidden /> info.basobasnepal@gmail.com
        </a>
        <nav className="flex gap-5" aria-label="Footer">
          <Link to="/listings?listingType=sale" className="hover:text-marigold">
            Buy
          </Link>
          <Link to="/listings?listingType=rent" className="hover:text-marigold">
            Rent
          </Link>
          {(!user || canList) && (
            <Link
              to={user ? "/dashboard/listings/new" : "/register"}
              className="hover:text-marigold"
            >
              List your property
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
