import { CATEGORIES, LISTING_TYPES } from '../../utils/constants.js';

export default function StepType({ form, setForm, locked }) {
  const tile = (active, disabled) =>
    `rounded-lg border p-4 text-left transition-colors ${active ? 'border-brand bg-brand-soft' : 'border-line bg-white hover:border-brand'} ${disabled ? 'cursor-not-allowed opacity-60' : ''}`;

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-lg font-bold">What are you listing?</legend>
        {locked && <p className="mt-1 text-sm text-muted">The property type cannot be changed after posting. Create a new listing to switch.</p>}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {CATEGORIES.map(({ value, label, icon: Icon, hint }) => (
            <button
              key={value}
              type="button"
              disabled={locked}
              aria-pressed={form.category === value}
              onClick={() => setForm((f) => ({ ...f, category: value, fields: {} }))}
              className={tile(form.category === value, locked && form.category !== value)}
            >
              <Icon className="size-6 text-brand" aria-hidden />
              <span className="mt-2 block font-display text-lg font-bold">{label}</span>
              <span className="text-sm text-muted">{hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-lg font-bold">Sell it or rent it out?</legend>
        <div className="mt-3 grid max-w-md grid-cols-2 gap-3">
          {LISTING_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={form.listingType === t.value}
              onClick={() => setForm((f) => ({ ...f, listingType: t.value }))}
              className={tile(form.listingType === t.value)}
            >
              <span className="font-display text-lg font-bold">{t.value === 'sale' ? 'For sale' : 'For rent'}</span>
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
