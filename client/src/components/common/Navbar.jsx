import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import useAuth from '../../hooks/useAuth.js';
import Button from './Button.jsx';
import Logo from './logo.jsx';

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-[15px] font-semibold transition-colors ${isActive ? 'text-marigold' : 'text-white/85 hover:text-marigold'}`;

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
    <header className="sticky top-0 z-30 border-b border-white/10 bg-brand">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Logo onClick={close} />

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
              <Button to="/dashboard" variant="onDark" size="sm">{user.name.split(' ')[0]}</Button>
              <Button variant="ghostOnDark" size="sm" onClick={handleLogout}>Log out</Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghostOnDark" size="sm">Log in</Button>
              <Button to="/register" size="sm">Sign up</Button>
            </>
          )}
        </div>

        <button className="rounded-md p-2 text-white md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-white/10 bg-brand px-4 py-3 md:hidden">
          <NavLink to="/listings?listingType=sale" className={linkClass} onClick={close}>Buy</NavLink>
          <NavLink to="/listings?listingType=rent" className={linkClass} onClick={close}>Rent</NavLink>
          {(!user || canList) && <NavLink to={postTo} className={linkClass} onClick={close}>Post a property</NavLink>}
          <div className="flex gap-2 pt-2">
            {user ? (
              <>
                <Button to="/dashboard" variant="onDark" size="sm" onClick={close}>Dashboard</Button>
                <Button variant="ghostOnDark" size="sm" onClick={handleLogout}>Log out</Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="onDark" size="sm" onClick={close}>Log in</Button>
                <Button to="/register" size="sm" onClick={close}>Sign up</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}