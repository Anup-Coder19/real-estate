import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, Trash2 } from 'lucide-react';
import * as listingApi from '../../api/listing.api.js';

const MAX = 10;

export default function StepPhotos({ listingId, images, setImages }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const onPick = async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    if (images.length + files.length > MAX) return toast.error(`You can add up to ${MAX} photos.`);
    setBusy(true);
    try {
      const res = await listingApi.uploadImages(listingId, files);
      setImages(res.data.listing.images);
      toast.success(files.length === 1 ? 'Photo added' : `${files.length} photos added`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (publicId) => {
    try {
      const res = await listingApi.deleteImage(listingId, publicId);
      setImages(res.data.listing.images);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <p className="text-muted">Add at least one clear photo. JPG, PNG or WEBP, up to 5 MB each. The first photo is the cover.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {images.map((img, i) => (
          <div key={img.publicId} className="group relative aspect-[4/3] overflow-hidden rounded-md border border-line">
            <img src={img.url} alt={`Uploaded photo ${i + 1}`} className="size-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-ink/85 px-1.5 py-0.5 text-xs font-semibold text-white">Cover</span>}
            <button
              type="button"
              onClick={() => remove(img.publicId)}
              aria-label={`Delete photo ${i + 1}`}
              className="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-white text-danger shadow"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {images.length < MAX && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy}
            className="grid aspect-[4/3] place-items-center rounded-md border-2 border-dashed border-line text-muted transition-colors hover:border-brand hover:text-brand disabled:opacity-60"
          >
            <span className="flex flex-col items-center gap-1 text-sm font-semibold">
              <ImagePlus className="size-6" aria-hidden /> {busy ? 'Uploading...' : 'Add photos'}
            </span>
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onPick} />
    </div>
  );
}
