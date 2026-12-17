import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth.js';
import useFetch from '../../hooks/useFetch.js';
import * as visitApi from '../../api/visit.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/format.js';

const STATUS_STYLE = {
  pending: 'bg-marigold-soft text-[#7a5600]',
  confirmed: 'bg-brand-soft text-brand-dark',
  declined: 'bg-danger-soft text-danger',
  cancelled: 'bg-line text-muted',
  completed: 'bg-line text-ink',
};

export default function Visits() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => visitApi.mine(), []);

  const update = async (id, status) => {
    try {
      await visitApi.updateStatus(id, status);
      toast.success(`Visit ${status}`);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Property visits" />
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.visits.length === 0 && (
        <EmptyState title="No visits yet" text="Use Book a visit on a property page to ask the owner for a time." actionLabel="Browse properties" actionTo="/listings" />
      )}
      <ul className="space-y-3">
        {data?.visits.map((v) => {
          const iAmOwner = v.owner?._id === user._id;
          const other = iAmOwner ? v.seeker : v.owner;
          const open = ['pending', 'confirmed'].includes(v.status);
          return (
            <li key={v._id} className="rounded-lg border border-line bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[v.status]}`}>{v.status}</span>
                <span className="text-sm text-muted">{iAmOwner ? 'Requested by' : 'Owner'}: {other?.name}{other?.phone ? `, ${other.phone}` : ''}</span>
              </div>
              <Link to={`/listings/${v.listing?._id}`} className="mt-1 block font-display text-lg font-bold hover:text-brand">{v.listing?.title}</Link>
              <p className="text-sm">{formatDate(v.preferredDate)}{v.preferredTime ? `, ${v.preferredTime}` : ''}</p>
              {v.note && <p className="mt-1 text-sm text-muted">Note: {v.note}</p>}
              {open && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {iAmOwner && v.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => update(v._id, 'confirmed')}>Confirm</Button>
                      <Button size="sm" variant="secondary" onClick={() => update(v._id, 'declined')}>Decline</Button>
                    </>
                  )}
                  {iAmOwner && v.status === 'confirmed' && <Button size="sm" onClick={() => update(v._id, 'completed')}>Mark as done</Button>}
                  {!iAmOwner && <Button size="sm" variant="secondary" onClick={() => update(v._id, 'cancelled')}>Cancel request</Button>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
