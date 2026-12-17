import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Phone } from 'lucide-react';
import useFetch from '../../hooks/useFetch.js';
import * as contactApi from '../../api/contact.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';
import { timeAgo } from '../../utils/format.js';

export default function ContactRequests() {
  const [box, setBox] = useState('received');
  const { data, loading, error, reload } = useFetch(() => contactApi.list(box), [box]);

  const update = async (id, status) => {
    try {
      await contactApi.updateStatus(id, status);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Contact requests" subtitle="People who asked for a call back or sent an inquiry." />
      <div className="mb-4 inline-flex rounded-md bg-white p-1 ring-1 ring-line" role="tablist">
        {['received', 'sent'].map((b) => (
          <button key={b} role="tab" aria-selected={box === b} onClick={() => setBox(b)} className={`rounded px-4 py-1.5 text-sm font-semibold capitalize ${box === b ? 'bg-brand text-white' : 'text-muted'}`}>
            {b}
          </button>
        ))}
      </div>

      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && data.requests.length === 0 && <EmptyState title={`No ${box} requests`} />}
      <ul className="space-y-3">
        {data?.requests.map((r) => (
          <li key={r._id} className="rounded-lg border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{r.name}</p>
              <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold capitalize">{r.status}</span>
            </div>
            <a href={`tel:${r.phone}`} className="mt-1 inline-flex items-center gap-1 font-semibold text-brand"><Phone className="size-4" aria-hidden />{r.phone}</a>
            {r.email && <p className="text-sm text-muted">{r.email}</p>}
            <p className="mt-1 text-sm">{r.type === 'call_back' ? 'Asked for a call back' : 'Inquiry'} about <Link to={`/listings/${r.listing?._id}`} className="font-semibold text-brand">{r.listing?.title}</Link></p>
            {r.message && <p className="mt-1 text-sm text-muted">"{r.message}"</p>}
            <p className="mt-1 text-xs text-muted">{timeAgo(r.createdAt)}</p>
            {box === 'received' && r.status !== 'closed' && (
              <div className="mt-3 flex gap-2">
                {r.status === 'new' && <Button size="sm" onClick={() => update(r._id, 'contacted')}>Mark as contacted</Button>}
                <Button size="sm" variant="secondary" onClick={() => update(r._id, 'closed')}>Close</Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
