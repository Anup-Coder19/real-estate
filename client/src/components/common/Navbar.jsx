import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import { APP_NAME } from '../../utils/constants.js';
import Button from './Button.jsx';

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-[15px] font-semibold transition-colors ${isActive ? 'text-brand' : 'text-ink hover:text-brand'}`;

export default function Navbar() {
  const { user, logout, canList } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate('/');
  };

  const postTo = user ? (canList ? '/dashboard/listings/new' : '/dashboard/profile') : '/register';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="font-display text-xl font-bold text-brand" onClick={close}>
          {APP_NAME}
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/listings?listingType=sale" className={linkClass}>Buy</NavLink>
          <NavLink to="/listings?listingType=rent" className={linkClass}>Rent</NavLink>
          {(!user || canList) && (
            <NavLink to={postTo} className={linkClass}>Post a property</NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button to="/dashboard" variant="secondary" size="sm">{user.name.split(' ')[0]}</Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>Log out</Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">Log in</Button>
              <Button to="/register" size="sm">Sign up</Button>
            </>
          )}
        </div>

        <button className="rounded-md p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-line bg-white px-4 py-3 md:hidden">
          <NavLink to="/listings?listingType=sale" className={linkClass} onClick={close}>Buy</NavLink>
          <NavLink to="/listings?listingType=rent" className={linkClass} onClick={close}>Rent</NavLink>
          {(!user || canList) && <NavLink to={postTo} className={linkClass} onClick={close}>Post a property</NavLink>}
          <div className="flex gap-2 pt-2">
            {user ? (
              <>
                <Button to="/dashboard" variant="secondary" size="sm" onClick={close}>Dashboard</Button>
                <Button variant="ghost" size="sm" onClick={handleLogout}>Log out</Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="secondary" size="sm" onClick={close}>Log in</Button>
                <Button to="/register" size="sm" onClick={close}>Sign up</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
