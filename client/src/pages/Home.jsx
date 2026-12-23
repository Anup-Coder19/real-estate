import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CalendarDays, MapPin, MessageSquare, Search, ShieldCheck } from 'lucide-react';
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
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-4 text-ink shadow-xl sm:p-6" aria-label="Search properties">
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
        <Button type="submit" size="lg" variant="accent" className="lg:mt-6.5">Search</Button>
      </div>
    </form>
  );
}

// Words shown on the page: edit these freely
const TRUST = [
  { icon: ShieldCheck, text: 'Admin-checked listings' },
  { icon: MessageSquare, text: 'Chat with the owner' },
  { icon: CalendarDays, text: 'Book a visit online' },
];
const STEPS = [
  { icon: Search, title: 'Search', text: 'Filter by property type, district and budget to find places that suit you.' },
  { icon: MessageSquare, title: 'Talk to the owner', text: 'Send a message, ask for a call back or choose a day to visit.' },
  { icon: BadgeCheck, title: 'Visit and decide', text: 'See the property yourself and check the papers before you pay.' },
];
const PLACES = ['Kailali', 'Kanchanpur', 'Banke', 'Rupandehi', 'Kaski', 'Chitwan', 'Kathmandu', 'Lalitpur'];

// Small gold label + big heading used above each section
function SectionTitle({ eyebrow, title }) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-widest text-gold-text">{eyebrow}</p>
      <h2 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h2>
    </div>
  );
}

export default function Home() {
  const { data, loading, error, reload } = useFetch(() => searchApi.search({ sort: 'newest', limit: 6 }), []);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div aria-hidden className="absolute -right-32 -top-40 size-120 rounded-full bg-marigold/20 blur-3xl" />
        {/* mountain outline */}
        <svg aria-hidden viewBox="0 0 1200 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-56 w-full text-marigold">
          <path d="M0 190 L150 110 L250 160 L420 40 L540 140 L650 90 L760 170 L930 30 L1060 130 L1200 80 V220 H0 Z" fill="currentColor" opacity="0.08" />
          <path d="M0 190 L150 110 L250 160 L420 40 L540 140 L650 90 L760 170 L930 30 L1060 130 L1200 80" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 pb-32 pt-16 text-center sm:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-marigold/40 px-4 py-1.5 text-sm font-semibold text-marigold">
            <MapPin className="size-4" aria-hidden /> Property in Nepal
          </p>
                  <h1
            className="mx-auto mt-6 max-w-3xl text-4xl font-bold sm:text-6xl"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Find a place you can <span className="whitespace-nowrap text-marigold">call home</span>
          </h1>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm font-semibold text-white/85">
            {TRUST.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-4 text-marigold" aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Search card, overlapping the hero */}
      <div className="relative z-10 mx-auto -mt-16 max-w-5xl px-4">
        <HeroSearch />
      </div>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <SectionTitle eyebrow="Explore" title="What are you looking for?" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map(({ value, label, icon: Icon, hint }) => (
            <Link key={value} to={`/listings?category=${value}`} className="group rounded-2xl border border-line bg-white p-6 transition hover:-translate-y-1 hover:border-marigold hover:shadow-lg">
              <span className="grid size-14 place-items-center rounded-xl bg-marigold-soft text-gold-text transition-colors group-hover:bg-brand group-hover:text-marigold">
                <Icon className="size-7" aria-hidden />
              </span>
              <span className="mt-5 block font-display text-xl font-bold">{label}s</span>
              <span className="mt-1 block text-sm text-muted">{hint}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-gold-text">
                Browse <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Newest listings */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <SectionTitle eyebrow="Fresh on the market" title="Newly listed" />
          <Link to="/listings" className="inline-flex items-center gap-1 font-bold text-gold-text hover:underline">
            See all properties <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {loading && <Spinner />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && data.listings.length > 0 && <ListingGrid listings={data.listings} />}
        {data && data.listings.length === 0 && (
          <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">
            No properties have been verified yet. Landlords and agents can{' '}
            <Link to="/register" className="font-semibold text-gold-text">create an account</Link> and post the first one.
          </p>
        )}
      </section>

      {/* How it works */}
      <section className="mt-20 border-y border-line bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle eyebrow="Simple steps" title="How it works" />
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="border-t-2 border-marigold pt-5">
                <div className="flex items-center justify-between">
                  <Icon className="size-7 text-gold-text" aria-hidden />
                  <span className="font-display text-4xl font-bold text-line">0{i + 1}</span>
                </div>
                <h3 className="mt-3 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Places */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <SectionTitle eyebrow="By location" title="Browse by district" />
        <div className="mt-6 flex flex-wrap gap-3">
          {PLACES.map((d) => (
            <Link key={d} to={`/listings?district=${d}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 font-semibold transition-colors hover:border-brand hover:bg-brand hover:text-marigold">
              <MapPin className="size-4" aria-hidden /> {d}
            </Link>
          ))}
        </div>
      </section>

      {/* Call to action for owners */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Have a property to rent or sell?</h2>
            <p className="mt-2 max-w-lg text-white/75">Post it with photos and details. It goes live after our admin checks it.</p>
          </div>
          <Button to="/register" size="lg">List your property</Button>
        </div>
      </section>
    </>
  );
}