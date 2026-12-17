import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch.js';
import * as adminApi from '../../api/admin.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { titleCase, timeAgo } from '../../utils/format.js';

const TABS = ['open', 'resolved', 'dismissed'];

export default function AdminReports() {
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => adminApi.reports({ status, page, limit: 10 }), [status, page]);

  const resolve = async (id, newStatus) => {
    try {
      await adminApi.resolveReport(id, { status: newStatus });
      toast.success(newStatus === 'resolved' ? 'Marked as resolved' : 'Report dismissed');
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Reported listings" subtitle="Flagged by users. Check the listing, then resolve or dismiss." />
      <div className="mb-4 flex gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={status === t} onClick={() => { setStatus(t); setPage(1); }} className={`rounded-full border px-3 py-1.5 text-sm font-semibold capitalize ${status === t ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>{t}</button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.reports.length === 0 && <EmptyState title={`No ${status} reports`} />}
      <ul className="space-y-3">
        {data?.reports.map((r) => (
          <li key={r._id} className="rounded-lg border border-line bg-white p-4">
            <p className="text-sm font-semibold text-danger">{titleCase(r.reason.replace(/_/g, ' '))}</p>
            {r.listing ? (
              <Link to={`/listings/${r.listing._id}`} className="mt-1 block font-display text-lg font-bold hover:text-brand">{r.listing.title}</Link>
            ) : <p className="mt-1 italic text-muted">Listing was deleted</p>}
            {r.description && <p className="mt-1 text-sm">"{r.description}"</p>}
            <p className="mt-1 text-xs text-muted">Reported by {r.reporter?.name} ({r.reporter?.email}), {timeAgo(r.createdAt)}</p>
            {status === 'open' && (
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => resolve(r._id, 'resolved')}>Mark resolved</Button>
                <Button size="sm" variant="secondary" onClick={() => resolve(r._id, 'dismissed')}>Dismiss</Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
