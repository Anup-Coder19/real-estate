import { Link } from "react-router-dom";
import { APP_NAME } from "../../utils/constants.js";
import Logo from "./logo.jsx";
import { Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-brand">
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 text-sm text-white/70">
        <Logo size="size-8" />
        <p className="text-white/50">Luxury • Heritage • Modern Real Estate</p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>
            {APP_NAME} is a college minor project. Every listing is checked by
            an admin before it goes live.
          </p>
          <a
            href="mailto:info.basobasnepal@gmail.com"
            className="mt-3 inline-flex items-center gap-2 text-sm text-white/80 hover:text-marigold"
          >
            <Mail className="size-4" aria-hidden /> info.basobasnepal@gmail.com
          </a>
          <nav className="flex gap-4" aria-label="Footer">
            <Link
              to="/listings?listingType=sale"
              className="hover:text-marigold"
            >
              Buy
            </Link>
            <Link
              to="/listings?listingType=rent"
              className="hover:text-marigold"
            >
              Rent
            </Link>
            <Link to="/register" className="hover:text-marigold">
              List your property
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
