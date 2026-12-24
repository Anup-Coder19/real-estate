import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch.js';
import * as adminApi from '../../api/admin.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { Textarea } from '../../components/common/Field.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { CATEGORY_LABEL } from '../../utils/constants.js';
import { formatLocation, priceLabel, timeAgo } from '../../utils/format.js';

const TABS = [
  { value: 'pending', label: 'To review' },
  { value: 'verified', label: 'Live' },
  { value: 'rejected', label: 'Rejected' },
];

export default function AdminListings() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [rejecting, setRejecting] = useState(null); // { id, reason }
  const { data, meta, loading, error, reload } = useFetch(() => adminApi.listings({ status, page, limit: 10 }), [status, page]);

  const approve = async (id) => {
    try {
      await adminApi.approve(id);
      toast.success('Approved. The listing is now public.');
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };
  const reject = async (e) => {
    e.preventDefault();
    try {
      await adminApi.reject(rejecting.id, rejecting.reason);
      toast.success('Rejected. The owner has been told why.');
      setRejecting(null);
      reload();
    } catch (err) {
      toast.error(err.errors?.[0]?.message || err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Verify listings" subtitle="Check photos, price and details before a listing goes public." />
      <div className="mb-4 flex gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.value} role="tab" aria-selected={status === t.value} onClick={() => { setStatus(t.value); setPage(1); }} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${status === t.value ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.listings.length === 0 && <EmptyState title="Nothing here" text={status === 'pending' ? 'No listings are waiting for review.' : undefined} />}

      <ul className="space-y-3">
        {data?.listings.map((l) => (
          <li key={l._id} className="rounded-lg border border-line bg-white p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="h-28 w-full shrink-0 overflow-hidden rounded-md bg-brand-soft sm:w-40">
                {l.images?.[0] && <img src={l.images[0].url} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={l.status} />
                  <span className="text-sm text-muted">{CATEGORY_LABEL[l.category]} for {l.listingType}, updated {timeAgo(l.updatedAt)}</span>
                </div>
                <Link to={`/listings/${l._id}`} className="mt-1 block font-display text-lg font-bold hover:text-brand">{l.title}</Link>
                <p className="text-sm text-muted">{formatLocation(l.location)}</p>
                <p className="font-semibold">{priceLabel(l)}</p>
                <p className="mt-1 text-sm text-muted">Posted by {l.owner?.name} ({l.owner?.role}), {l.owner?.email}{l.owner?.phone ? `, ${l.owner.phone}` : ''}</p>
                {l.status === 'rejected' && <p className="mt-1 text-sm text-danger">Reason: {l.rejectionReason}</p>}

                {status === 'pending' && (rejecting?.id === l._id ? (
                  <form onSubmit={reject} className="mt-3 space-y-2">
                    <Textarea label="Why is it being rejected? The owner will see this." required minLength={5} rows={2} value={rejecting.reason} onChange={(e) => setRejecting({ ...rejecting, reason: e.target.value })} />
                    <div className="flex gap-2">
                      <Button type="submit" variant="danger" size="sm">Reject listing</Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setRejecting(null)}>Cancel</Button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" onClick={() => approve(l._id)}>Approve</Button>
                    <Button size="sm" variant="secondary" onClick={() => setRejecting({ id: l._id, reason: '' })}>Reject</Button>
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
