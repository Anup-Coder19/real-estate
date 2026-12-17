import toast from 'react-hot-toast';
import { LocateFixed } from 'lucide-react';
import Button from '../common/Button.jsx';
import { Input } from '../common/Field.jsx';
import { DISTRICTS } from '../../utils/constants.js';

export default function StepLocation({ form, setForm }) {
  const set = (name) => (e) => setForm((f) => ({ ...f, location: { ...f.location, [name]: e.target.value } }));
  const loc = form.location;

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error('Your browser cannot share its location.');
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setForm((f) => ({
          ...f,
          location: { ...f.location, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) },
        })),
      () => toast.error('Could not get your location. Allow location access or type the coordinates.')
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Province" value={loc.province} onChange={set('province')} placeholder="Sudurpashchim" />
        <div>
          <Input label="District" required list="wizard-districts" value={loc.district} onChange={set('district')} placeholder="Kailali" />
          <datalist id="wizard-districts">{DISTRICTS.map((d) => <option key={d} value={d} />)}</datalist>
        </div>
        <Input label="Municipality" required value={loc.municipality} onChange={set('municipality')} placeholder="Dhangadhi" />
        <Input label="Ward no." type="number" min="1" max="35" value={loc.ward} onChange={set('ward')} />
        <Input label="Locality / tole" value={loc.locality} onChange={set('locality')} placeholder="Campus Road" />
        <Input label="Street address" value={loc.address} onChange={set('address')} />
      </div>

      <div className="rounded-lg border border-line bg-white p-4">
        <h3 className="font-bold">Map location (optional)</h3>
        <p className="text-sm text-muted">Lets people search "within 5 km". Stand at the property and use your location, or paste coordinates from Google Maps.</p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Input label="Latitude" type="number" step="any" value={loc.latitude} onChange={set('latitude')} />
          <Input label="Longitude" type="number" step="any" value={loc.longitude} onChange={set('longitude')} />
        </div>
        <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={useMyLocation}>
          <LocateFixed className="size-4" aria-hidden /> Use my current location
        </Button>
      </div>
    </div>
  );
}
