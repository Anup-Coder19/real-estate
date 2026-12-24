import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch.js';
import * as notificationApi from '../../api/notification.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { timeAgo } from '../../utils/format.js';

export default function Notifications() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => notificationApi.list({ limit: 30 }), []);

  const open = async (n) => {
    try {
      if (!n.isRead) await notificationApi.markRead(n._id);
    } catch {
      /* not critical */
    }
    if (n.listing) navigate(`/listings/${n.listing}`);
    else reload();
  };
  const readAll = async () => {
    try {
      await notificationApi.markAllRead();
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Notifications" action={data?.unreadCount > 0 && <Button variant="secondary" size="sm" onClick={readAll}>Mark all as read</Button>} />
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.notifications.length === 0 && <EmptyState title="You are all caught up" text="Updates about your listings, messages and visits show up here." />}
      <ul className="space-y-2">
        {data?.notifications.map((n) => (
          <li key={n._id}>
            <button onClick={() => open(n)} className={`w-full rounded-lg border p-4 text-left ${n.isRead ? 'border-line bg-white' : 'border-brand bg-brand-soft'}`}>
              <p className="font-semibold">{n.title}</p>
              {n.message && <p className="text-sm text-muted">{n.message}</p>}
              <p className="mt-1 text-xs text-muted">{timeAgo(n.createdAt)}</p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
