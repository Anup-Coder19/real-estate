import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
import * as listingApi from '../../api/listing.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import { PageSpinner } from '../../components/common/Spinner.jsx';
import { ErrorState } from '../../components/common/EmptyState.jsx';
import StepType from '../../components/wizard/StepType.jsx';
import StepDetails from '../../components/wizard/StepDetails.jsx';
import StepLocation from '../../components/wizard/StepLocation.jsx';
import StepPhotos from '../../components/wizard/StepPhotos.jsx';
import { emptyForm, fromListing, toPayload, validateStep } from '../../components/wizard/listingForm.js';

const STEPS = ['Type', 'Details', 'Location', 'Photos'];

// Steps 1-3 collect the data and save a DRAFT; step 4 uploads photos and submits for admin review.
// Works for both "post new" (/listings/new) and "edit" (/listings/:id/edit).
export default function PostListing() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [listingId, setListingId] = useState(id || null);
  const [listing, setListing] = useState(null);
  const [images, setImages] = useState([]);
  const [problems, setProblems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    listingApi
      .getById(id)
      .then((res) => {
        setListing(res.data.listing);
        setForm(fromListing(res.data.listing));
        setImages(res.data.listing.images || []);
        setStep(1); // type is locked when editing
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  if (loading) return <PageSpinner />;
  if (loadError) return <ErrorState message={loadError} />;

  const saveDraft = async () => {
    const payload = toPayload(form, { isEdit: Boolean(listingId) });
    const res = listingId ? await listingApi.update(listingId, payload) : await listingApi.create(payload);
    setListingId(res.data.listing._id);
    setListing(res.data.listing);
    setImages(res.data.listing.images || []);
  };

  const next = async () => {
    const errors = validateStep(step, form);
    setProblems(errors);
    if (errors.length) return;

    if (step === 2) {
      setBusy(true);
      try {
        await saveDraft();
        setStep(3);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setProblems(err.errors?.length ? err.errors.map((e) => `${e.field}: ${e.message}`) : [err.message]);
      } finally {
        setBusy(false);
      }
      return;
    }
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const back = () => {
    setProblems([]);
    setStep((s) => Math.max(s - 1, isEdit ? 1 : 0));
  };

  const submitForReview = async () => {
    if (!images.length) return setProblems(['Add at least one photo before submitting.']);
    setBusy(true);
    try {
      await listingApi.submit(listingId);
      toast.success('Submitted. An admin will review it soon.');
      navigate('/dashboard/listings');
    } catch (err) {
      setProblems([err.message]);
    } finally {
      setBusy(false);
    }
  };

  const canSubmit = !listing || ['draft', 'rejected'].includes(listing.status);

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit property' : 'Post a property'} subtitle={isEdit && listing?.status === 'verified' ? 'Saving changes sends this listing back for admin review.' : undefined} />

      <ol className="mb-6 flex gap-2 overflow-x-auto" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? 'step' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${
              i === step ? 'bg-brand text-white' : i < step ? 'bg-brand-soft text-brand-dark' : 'bg-line text-muted'
            }`}
          >
            <span className="grid size-5 place-items-center rounded-full bg-white/25 text-xs">{i < step ? <Check className="size-3" /> : i + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      <div className="rounded-lg border border-line bg-white p-5 sm:p-6">
        {step === 0 && <StepType form={form} setForm={setForm} locked={isEdit} />}
        {step === 1 && <StepDetails form={form} setForm={setForm} />}
        {step === 2 && <StepLocation form={form} setForm={setForm} />}
        {step === 3 && <StepPhotos listingId={listingId} images={images} setImages={setImages} />}

        {problems.length > 0 && (
          <ul className="mt-5 space-y-1 rounded-md bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-line pt-5">
          <Button variant="secondary" onClick={back} disabled={step === (isEdit ? 1 : 0) || busy}>Back</Button>
          {step < 3 ? (
            <Button onClick={next} loading={busy}>{step === 2 ? 'Save and add photos' : 'Continue'}</Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => navigate('/dashboard/listings')}>Save as draft</Button>
              {canSubmit && <Button onClick={submitForReview} loading={busy}>Submit for review</Button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
