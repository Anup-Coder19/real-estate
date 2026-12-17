import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import { Input, Select } from '../components/common/Field.jsx';
import ListingGrid from '../components/listing/ListingGrid.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { ErrorState } from '../components/common/EmptyState.jsx';
import useFetch from '../hooks/useFetch.js';
import * as searchApi from '../api/search.api.js';
import { CATEGORIES, DISTRICTS, LISTING_TYPES } from '../utils/constants.js';
import { formatPriceShort } from '../utils/format.js';

function HeroSearch() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ listingType: 'rent', category: '', district: '', maxPrice: '' });
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(Object.entries(form).filter(([, v]) => v));
    navigate(`/listings?${params}`);
  };

  return (
    <form onSubmit={submit} className="rounded-lg bg-white p-4 text-ink sm:p-5" aria-label="Search properties">
      <div className="mb-4 inline-flex rounded-md bg-paper p-1" role="group" aria-label="Buy or rent">
        {LISTING_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            aria-pressed={form.listingType === t.value}
            onClick={() => setForm((f) => ({ ...f, listingType: t.value }))}
            className={`rounded px-5 py-1.5 text-sm font-semibold ${form.listingType === t.value ? 'bg-brand text-white' : 'text-muted'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-start">
        <Select label="Property type" placeholder="Any type" options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))} value={form.category} onChange={set('category')} />
        <div>
          <Input label="District" list="hero-districts" placeholder="Kailali" value={form.district} onChange={set('district')} />
          <datalist id="hero-districts">{DISTRICTS.map((d) => <option key={d} value={d} />)}</datalist>
        </div>
        <Input
          label="Highest price (Rs)"
          type="number"
          min="0"
          inputMode="numeric"
          placeholder={form.listingType === 'rent' ? '15000' : '5000000'}
          value={form.maxPrice}
          onChange={set('maxPrice')}
          hint={form.maxPrice ? `= ${formatPriceShort(Number(form.maxPrice))}` : 'Type a number, see it in lakh or crore'}
        />
        <Button type="submit" size="lg" variant="accent" className="lg:mt-[26px]">Search</Button>
      </div>
    </form>
  );
}

export default function Home() {
  const { data, loading, error, reload } = useFetch(() => searchApi.search({ sort: 'newest', limit: 6 }), []);

  return (
    <>
      <section className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:pt-16">
          <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">Rooms, flats, houses and plots from owners near you.</h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">
            Every listing is checked by an admin before it goes live, so what you see is real.
          </p>
          <div className="mt-8">
            <HeroSearch />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-2xl font-bold">What are you looking for?</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map(({ value, label, icon: Icon, hint }) => (
            <Link
              key={value}
              to={`/listings?category=${value}`}
              className="flex items-start gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-brand"
            >
              <Icon className="mt-0.5 size-6 shrink-0 text-brand" aria-hidden />
              <span>
                <span className="block font-display text-lg font-bold">{label}s</span>
                <span className="text-sm text-muted">{hint}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Newly listed</h2>
          <Link to="/listings" className="font-semibold text-brand hover:underline">See all properties</Link>
        </div>
        {loading && <Spinner />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && data.listings.length > 0 && <ListingGrid listings={data.listings} />}
        {data && data.listings.length === 0 && (
          <p className="rounded-lg border border-dashed border-line bg-white p-8 text-center text-muted">
            No properties have been verified yet. Landlords and agents can <Link to="/register" className="font-semibold text-brand">create an account</Link> and post the first one.
          </p>
        )}
      </section>
    </>
  );
}
