import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import useFetch from '../hooks/useFetch.js';
import * as searchApi from '../api/search.api.js';
import SearchFilters from '../components/listing/SearchFilters.jsx';
import ListingGrid from '../components/listing/ListingGrid.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Spinner from '../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../components/common/EmptyState.jsx';
import { Select } from '../components/common/Field.jsx';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'popular', label: 'Most viewed' },
];

export default function Listings() {
  const [params, setParams] = useSearchParams();
  const values = useMemo(() => Object.fromEntries(params), [params]);
  const key = params.toString();
  const [open, setOpen] = useState(false); // is the search panel showing?

  // how many filters are in use (shown as a number on the button)
  const activeCount = Object.keys(values).filter((k) => k !== 'sort' && k !== 'page' && values[k]).length;

  // while the panel is open: Esc closes it and the page behind does not scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const { data, meta, loading, error, reload } = useFetch(() => searchApi.search({ limit: 12, ...values }), [key]);

  const update = (next) => {
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v != null));
    setParams(clean);
  };
  const setPage = (page) => {
    update({ ...values, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // filters changed -> back to page 1
  const applyFilters = (form) => {
    update({ ...form, sort: values.sort });
    setOpen(false); // show the results
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section aria-live="polite">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold sm:text-2xl">
            {meta ? `${meta.total} ${meta.total === 1 ? 'property' : 'properties'}` : 'Properties'}
          </h1>
          <div className="flex w-full gap-3 sm:w-auto">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark sm:flex-none"
            >
              <SlidersHorizontal className="size-4 text-marigold" aria-hidden />
              Search &amp; filters
              {activeCount > 0 && (
                <span className="grid size-5 place-items-center rounded-full bg-marigold text-xs font-bold text-brand">{activeCount}</span>
              )}
            </button>
            <Select
              aria-label="Sort by"
              options={SORTS}
              value={values.sort || 'newest'}
              onChange={(e) => update({ ...values, sort: e.target.value, page: '' })}
              className="flex-1 sm:w-48 sm:flex-none"
            />
          </div>
        </div>

          {loading && <Spinner label="Searching" />}
          {error && <ErrorState message={error} onRetry={reload} />}
          {data && data.listings.length === 0 && (
            <EmptyState
              title="No properties match these filters"
              text="Try a wider price range, remove the district, or clear the filters."
              actionLabel="Clear filters"
              onAction={() => setParams({})}
            />
          )}
          {data && data.listings.length > 0 && (
            <>
              <ListingGrid listings={data.listings} />
              <Pagination meta={meta} onPage={setPage} />
            </>
          )}
      </section>

      {/* Search panel: full width on phones, side drawer on bigger screens */}
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Search and filters">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-full flex-col bg-paper shadow-2xl sm:w-96">
            <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3">
              <h2 className="text-lg font-bold">Search &amp; filters</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-md p-2 hover:bg-brand-soft">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4">
              <SearchFilters values={values} onApply={applyFilters} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}