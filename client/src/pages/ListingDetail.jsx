import { Link, useParams } from "react-router-dom";
import { ExternalLink, MapPin } from "lucide-react";
import useFetch from "../hooks/useFetch.js";
import useAuth from "../hooks/useAuth.js";
import * as listingApi from "../api/listing.api.js";
import ImageGallery from "../components/listing/ImageGallery.jsx";
import ContactPanel from "../components/listing/ContactPanel.jsx";
import FavoriteButton from "../components/listing/FavoriteButton.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import { PageSpinner } from "../components/common/Spinner.jsx";
import { ErrorState } from "../components/common/EmptyState.jsx";
import { CATEGORY_LABEL, TYPE_FIELDS } from "../utils/constants.js";
import {
  formatArea,
  formatDate,
  formatLocation,
  priceLabel,
  timeAgo,
  titleCase,
} from "../utils/format.js";

const display = (field, value) => {
  if (field.type === "boolean") return value ? "Yes" : "No";
  if (field.type === "select") return titleCase(String(value));
  return value;
};

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(
    () => listingApi.getById(id),
    [id, user?._id],
  );

  if (loading) return <PageSpinner />;
  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState message={error} onRetry={reload} />
        <p className="mt-4 text-center">
          <Link to="/listings" className="font-semibold text-brand">
            Back to all properties
          </Link>
        </p>
      </div>
    );
  }

  const l = data.listing;
  const coords = l.location?.coordinates?.coordinates; // [lng, lat]
  const specs = (TYPE_FIELDS[l.category] || []).filter(
    (f) => l[f.name] != null && l[f.name] !== "",
  );
  const isOwnerOrAdmin =
    user && (user._id === l.owner?._id || user.role === "admin");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {l.status !== "verified" && isOwnerOrAdmin && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-marigold bg-marigold-soft px-4 py-3">
          <StatusBadge status={l.status} />
          <span>Only you and admins can see this listing right now.</span>
          {l.rejectionReason && (
            <span className="font-semibold">Reason: {l.rejectionReason}</span>
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <ImageGallery
            images={l.images}
            category={l.category}
            title={l.title}
          />

          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-brand">
                {CATEGORY_LABEL[l.category]} for {l.listingType}
              </p>
              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{l.title}</h1>
              <p className="mt-2 flex items-center gap-1 text-muted">
                <MapPin className="size-4" aria-hidden />{" "}
                {formatLocation(l.location)}
                {l.location?.ward && <span>, Ward {l.location.ward}</span>}
              </p>
            </div>
            <FavoriteButton listingId={l._id} className="border border-line" />
          </div>

          <p className="mt-4 font-display text-3xl font-bold">
            {priceLabel(l)}
            {l.priceNegotiable && (
              <span className="ml-3 rounded bg-marigold-soft px-2 py-0.5 align-middle font-sans text-sm font-semibold text-[#7a5600]">
                Negotiable
              </span>
            )}
          </p>

          <dl className="mt-6 grid gap-x-8 gap-y-3 rounded-lg border border-line bg-white p-5 sm:grid-cols-2">
            {l.area?.value && (
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-muted">Area</dt>
                <dd className="text-right font-semibold">
                  {formatArea(l.area)}
                  {l.area.unit !== "sqft" && l.areaSqFt ? (
                    <span className="block text-sm font-normal text-muted">
                      about {Math.round(l.areaSqFt).toLocaleString("en-IN")} sq
                      ft
                    </span>
                  ) : null}
                </dd>
              </div>
            )}
            {specs.map((f) => (
              <div
                key={f.name}
                className="flex justify-between gap-4 border-b border-line pb-2"
              >
                <dt className="text-muted">{f.label}</dt>
                <dd className="font-semibold">{display(f, l[f.name])}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Availability</dt>
              <dd className="font-semibold capitalize">{l.availability}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="text-muted">Posted</dt>
              <dd className="font-semibold" title={formatDate(l.createdAt)}>
                {timeAgo(l.createdAt)}
              </dd>
            </div>
          </dl>

          <h2 className="mt-8 text-xl font-bold">About this property</h2>
          <p className="mt-2 max-w-prose whitespace-pre-line">
            {l.description}
          </p>

          {l.amenities?.length > 0 && (
            <>
              <h2 className="mt-8 text-xl font-bold">Amenities</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {l.amenities.map((a) => (
                  <li
                    key={a}
                    className="rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand-dark"
                  >
                    {titleCase(a)}
                  </li>
                ))}
              </ul>
            </>
          )}

          {coords && (
            <a
              className="mt-8 inline-flex items-center gap-2 font-semibold text-brand hover:underline"
              href={`https://www.google.com/maps?q=${coords[1]},${coords[0]}`}
              target="_blank"
              rel="noreferrer"
            >
              Open location in Google Maps{" "}
              <ExternalLink className="size-4" aria-hidden />
            </a>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          {l.availability === "available" ? (
            <ContactPanel listing={l} />
          ) : (
            <div className="rounded-lg border border-line bg-white p-5 text-center font-semibold uppercase text-red-600">
              This property has been {l.availability}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
