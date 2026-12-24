import { NavLink, Outlet } from 'react-router-dom';
import {
  Bell, Building, CalendarDays, Heart, LayoutDashboard, MessageSquare, PhoneCall, PlusCircle, ShieldCheck, User, Users, Flag,
} from 'lucide-react';
import Navbar from '../components/common/Navbar.jsx';
import useAuth from '../hooks/useAuth.js';

// The sidebar changes with the user's role (same idea as the backend's role-aware /dashboard).
const linksFor = (user, canList, isAdmin) => [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  ...(canList
    ? [
        { to: '/dashboard/listings', label: 'My listings', icon: Building, end: true },
        { to: '/dashboard/listings/new', label: 'Post a property', icon: PlusCircle },
      ]
    : []),
  ...(isAdmin
    ? [
        { to: '/dashboard/admin/listings', label: 'Verify listings', icon: ShieldCheck },
        { to: '/dashboard/admin/reports', label: 'Reports', icon: Flag },
        { to: '/dashboard/admin/users', label: 'Users', icon: Users },
      ]
    : []),
  { to: '/dashboard/favorites', label: 'Saved', icon: Heart },
  { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { to: '/dashboard/visits', label: 'Visits', icon: CalendarDays },
  { to: '/dashboard/contact-requests', label: 'Contact requests', icon: PhoneCall },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
];

export default function DashboardLayout() {
  const { user, canList, isAdmin } = useAuth();
  const links = linksFor(user, canList, isAdmin);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-[15px] font-semibold transition-colors ${
                  isActive ? 'bg-brand text-white' : 'text-ink hover:bg-brand-soft'
                }`
              }
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
