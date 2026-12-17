import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  const applyFilters = (form) => update({ ...form, sort: values.sort });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside>
          <SearchFilters values={values} onApply={applyFilters} />
        </aside>

        <section aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-bold sm:text-2xl">
              {meta ? `${meta.total} ${meta.total === 1 ? 'property' : 'properties'}` : 'Properties'}
            </h1>
            <Select
              aria-label="Sort by"
              options={SORTS}
              value={values.sort || 'newest'}
              onChange={(e) => update({ ...values, sort: e.target.value, page: '' })}
              className="w-48"
            />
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
      </div>
    </div>
  );
}
