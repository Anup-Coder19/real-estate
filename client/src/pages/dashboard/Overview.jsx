import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import * as dashboardApi from '../../api/dashboard.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import { ErrorState } from '../../components/common/EmptyState.jsx';

function Stat({ label, value, to }) {
  const body = (
    <>
      <p className="font-display text-3xl font-bold">{value ?? 0}</p>
      <p className="text-sm text-muted">{label}</p>
    </>
  );
  const cls = 'block rounded-lg border border-line bg-white p-4';
  return to ? <Link to={to} className={`${cls} transition-colors hover:border-brand`}>{body}</Link> : <div className={cls}>{body}</div>;
}

// Which numbers to show for each role (the backend returns different `stats` per role)
const statsFor = (role, s) => {
  if (role === 'admin') {
    return [
      { label: 'Waiting for verification', value: s.pendingVerification, to: '/dashboard/admin/listings' },
      { label: 'Open reports', value: s.openReports, to: '/dashboard/admin/reports' },
      { label: 'Live listings', value: s.listings?.verified },
      { label: 'Users', value: s.totalUsers, to: '/dashboard/admin/users' },
    ];
  }
  if (role === 'seeker') {
    return [
      { label: 'Saved properties', value: s.favorites, to: '/dashboard/favorites' },
      { label: 'Upcoming visits', value: s.upcomingVisits, to: '/dashboard/visits' },
      { label: 'Contact requests sent', value: s.contactRequestsSent, to: '/dashboard/contact-requests' },
    ];
  }
  return [
    { label: 'Live listings', value: s.listings?.verified, to: '/dashboard/listings' },
    { label: 'Waiting for review', value: s.listings?.pending, to: '/dashboard/listings' },
    { label: 'Drafts', value: s.listings?.draft, to: '/dashboard/listings' },
    { label: 'Need changes', value: s.listings?.rejected, to: '/dashboard/listings' },
    { label: 'Total views', value: s.totalViews },
    { label: 'Visit requests to answer', value: s.pendingVisits, to: '/dashboard/visits' },
    { label: 'New contact requests', value: s.newContactRequests, to: '/dashboard/contact-requests' },
  ];
};

export default function Overview() {
  const { user, canList } = useAuth();
  const { data, loading, error, reload } = useFetch(() => dashboardApi.get(), []);

  return (
    <div>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]}`}
        action={canList ? <Button to="/dashboard/listings/new">Post a property</Button> : <Button to="/listings" variant="secondary">Browse properties</Button>}
      />
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && (
        <>
          {data.unreadNotifications > 0 && (
            <Link to="/dashboard/notifications" className="mb-4 block rounded-lg border border-marigold bg-marigold-soft px-4 py-3 font-semibold">
              You have {data.unreadNotifications} unread {data.unreadNotifications === 1 ? 'notification' : 'notifications'}
            </Link>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statsFor(data.role, data.stats).map((s) => <Stat key={s.label} {...s} />)}
          </div>
        </>
      )}
    </div>
  );
}
