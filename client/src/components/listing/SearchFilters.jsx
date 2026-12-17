import { useEffect, useState } from 'react';
import Button from '../common/Button.jsx';
import { Input, Select } from '../common/Field.jsx';
import { CATEGORIES, DISTRICTS, FURNISHING, LISTING_TYPES } from '../../utils/constants.js';

const EMPTY = { q: '', listingType: '', category: '', district: '', municipality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '' };

// `values` come from the URL; the form edits a local copy and applies it on submit.
export default function SearchFilters({ values, onApply }) {
  const [form, setForm] = useState({ ...EMPTY, ...values });
  useEffect(() => setForm({ ...EMPTY, ...values }), [values]);

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));
  const pick = (name, value) => setForm((f) => ({ ...f, [name]: f[name] === value ? '' : value }));

  const submit = (e) => {
    e.preventDefault();
    onApply(form);
  };

  const chip = (active) =>
    `rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
      active ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'
    }`;

  return (
    <form onSubmit={submit} className="space-y-5 rounded-lg border border-line bg-white p-4" aria-label="Filter properties">
      <Input label="Keyword" placeholder="e.g. near campus, ring road" value={form.q} onChange={set('q')} />

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">I want to</legend>
        <div className="flex gap-2">
          {LISTING_TYPES.map((t) => (
            <button type="button" key={t.value} className={chip(form.listingType === t.value)} onClick={() => pick('listingType', t.value)}>
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold">Property type</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button type="button" key={c.value} className={chip(form.category === c.value)} onClick={() => pick('category', c.value)}>
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <Input label="District" list="districts" placeholder="Kailali" value={form.district} onChange={set('district')} />
      <datalist id="districts">{DISTRICTS.map((d) => <option key={d} value={d} />)}</datalist>
      <Input label="Municipality" placeholder="Dhangadhi" value={form.municipality} onChange={set('municipality')} />

      <div className="grid grid-cols-2 gap-3">
        <Input label="Min price (Rs)" type="number" min="0" inputMode="numeric" value={form.minPrice} onChange={set('minPrice')} />
        <Input label="Max price (Rs)" type="number" min="0" inputMode="numeric" value={form.maxPrice} onChange={set('maxPrice')} />
      </div>

      <Select
        label="Bedrooms (at least)"
        placeholder="Any"
        options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}+` }))}
        value={form.bedrooms}
        onChange={set('bedrooms')}
      />
      <Select label="Furnishing" placeholder="Any" options={FURNISHING} value={form.furnishing} onChange={set('furnishing')} />

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">Show results</Button>
        <Button type="button" variant="secondary" onClick={() => onApply(EMPTY)}>Clear</Button>
      </div>
    </form>
  );
}
