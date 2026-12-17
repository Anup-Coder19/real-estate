import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch.js';
import * as listingApi from '../../api/listing.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { CATEGORY_LABEL, STATUS_LABEL } from '../../utils/constants.js';
import { formatLocation, priceLabel } from '../../utils/format.js';

const TABS = ['', 'draft', 'pending', 'verified', 'rejected'];

export default function MyListings() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(
    () => listingApi.mine({ status: status || undefined, page, limit: 10 }),
    [status, page]
  );

  const run = async (fn, message) => {
    try {
      await fn();
      toast.success(message);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };
  const remove = (l) => {
    if (window.confirm(`Delete "${l.title}"? This cannot be undone.`)) run(() => listingApi.remove(l._id), 'Listing deleted');
  };

  return (
    <div>
      <PageHeader title="My listings" action={<Button to="/dashboard/listings/new">Post a property</Button>} />

      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t || 'all'}
            role="tab"
            aria-selected={status === t}
            onClick={() => { setStatus(t); setPage(1); }}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${status === t ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}
          >
            {t ? STATUS_LABEL[t] : 'All'}
          </button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.listings.length === 0 && (
        <EmptyState title="No listings here yet" text="Post your first property. It goes live after an admin checks it." actionLabel="Post a property" actionTo="/dashboard/listings/new" />
      )}

      <ul className="space-y-3">
        {data?.listings.map((l) => (
          <li key={l._id} className="flex flex-col gap-4 rounded-lg border border-line bg-white p-4 sm:flex-row">
            <div className="h-28 w-full shrink-0 overflow-hidden rounded-md bg-brand-soft sm:w-40">
              {l.images?.[0] && <img src={l.images[0].url} alt="" className="size-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={l.status} />
                <span className="text-sm text-muted">{CATEGORY_LABEL[l.category]} for {l.listingType}</span>
              </div>
              <Link to={`/listings/${l._id}`} className="mt-1 block truncate font-display text-lg font-bold hover:text-brand">{l.title}</Link>
              <p className="text-sm text-muted">{formatLocation(l.location)}</p>
              <p className="mt-1 font-semibold">{priceLabel(l)}</p>
              {l.status === 'rejected' && l.rejectionReason && (
                <p className="mt-2 rounded bg-danger-soft px-3 py-1.5 text-sm text-danger">Admin note: {l.rejectionReason}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button to={`/dashboard/listings/${l._id}/edit`} variant="secondary" size="sm">Edit</Button>
                {['draft', 'rejected'].includes(l.status) && (
                  <Button size="sm" onClick={() => run(() => listingApi.submit(l._id), 'Submitted for review')}>Submit for review</Button>
                )}
                {l.status === 'verified' && (
                  <select
                    aria-label="Availability"
                    value={l.availability}
                    onChange={(e) => run(() => listingApi.setAvailability(l._id, e.target.value), 'Availability updated')}
                    className="rounded-md border border-line bg-white px-2 py-1.5 text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="rented">Rented</option>
                  </select>
                )}
                <Button variant="ghost" size="sm" className="text-danger" onClick={() => remove(l)}>Delete</Button>
                {l.status === 'verified' && <span className="ml-auto text-sm text-muted">{l.views} views</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
