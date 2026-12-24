import { Checkbox, Input, Select, Textarea } from '../common/Field.jsx';
import { AREA_REQUIRED, AREA_UNITS, TYPE_FIELDS } from '../../utils/constants.js';
import { formatPriceShort } from '../../utils/format.js';

export default function StepDetails({ form, setForm }) {
  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));
  const setField = (name, value) => setForm((f) => ({ ...f, fields: { ...f.fields, [name]: value } }));
  const areaRequired = AREA_REQUIRED[form.category];

  return (
    <div className="space-y-5">
      <Input label="Title" required maxLength={120} value={form.title} onChange={set('title')} hint="e.g. Two bedroom flat near Campus Road, Dhangadhi" />
      <Textarea label="Description" required rows={5} value={form.description} onChange={set('description')} hint="Water, road access, neighbourhood, who it suits. At least 20 characters." />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={form.listingType === 'rent' ? 'Rent (Rs)' : 'Price (Rs)'}
          type="number"
          min="0"
          required
          inputMode="numeric"
          value={form.price}
          onChange={set('price')}
          hint={form.price ? `= ${formatPriceShort(Number(form.price))}` : undefined}
        />
        {form.listingType === 'rent' && (
          <Select label="Rent is paid" options={[{ value: 'month', label: 'Every month' }, { value: 'year', label: 'Every year' }]} value={form.rentPeriod} onChange={set('rentPeriod')} />
        )}
      </div>
      <Checkbox label="Price is negotiable" checked={form.priceNegotiable} onChange={(e) => setForm((f) => ({ ...f, priceNegotiable: e.target.checked }))} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={areaRequired ? 'Area' : 'Area (optional)'} type="number" min="0" step="any" required={areaRequired} value={form.areaValue} onChange={set('areaValue')} />
        <Select label="Unit" options={AREA_UNITS} value={form.areaUnit} onChange={set('areaUnit')} />
      </div>

      <div>
        <h3 className="mb-3 text-lg font-bold capitalize">{form.category} details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {(TYPE_FIELDS[form.category] || []).map((field) => {
            const value = form.fields[field.name] ?? (field.type === 'boolean' ? false : '');
            if (field.type === 'boolean') {
              return <Checkbox key={field.name} className="self-end pb-2" label={field.label} checked={Boolean(value)} onChange={(e) => setField(field.name, e.target.checked)} />;
            }
            if (field.type === 'select') {
              return <Select key={field.name} label={field.label} required={field.required} placeholder="Choose" options={field.options} value={value} onChange={(e) => setField(field.name, e.target.value)} />;
            }
            return <Input key={field.name} label={field.label} required={field.required} type="number" min="0" value={value} onChange={(e) => setField(field.name, e.target.value)} />;
          })}
        </div>
      </div>

      <Input label="Amenities" value={form.amenities} onChange={set('amenities')} hint="Separate with commas, e.g. water, internet, parking, balcony" />
    </div>
  );
}
