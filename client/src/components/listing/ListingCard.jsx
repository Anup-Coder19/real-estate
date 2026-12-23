import { Link } from "react-router-dom";
import FavoriteButton from "./FavoriteButton.jsx";
import { CATEGORY_ICON, CATEGORY_LABEL } from "../../utils/constants.js";
import { formatLocation, keyFacts, priceLabel } from "../../utils/format.js";
import { MapPin, Tag } from "lucide-react";

export default function ListingCard({ listing, showFavorite = true }) {
  const Icon = CATEGORY_ICON[listing.category];
  const image = listing.images?.[0]?.url;
  const facts = keyFacts(listing);
  const closed =
    listing.availability === "sold" || listing.availability === "rented";

  return (
    <Link
      to={`/listings/${listing._id}`}
      className="group block overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-brand"
    >
      <div className="relative aspect-4/3 bg-brand-soft">
        {image ? (
          <img
            src={image}
            alt=""
            loading="lazy"
            className={`size-full object-cover ${closed ? "opacity-60 grayscale" : ""}`}
          />
        ) : (
          <div className="grid size-full place-items-center text-brand/50">
            {Icon && <Icon className="size-12" aria-hidden />}
          </div>
        )}
        <span className="absolute left-2 top-2 rounded bg-ink/85 px-2 py-0.5 text-xs font-semibold text-white">
          {CATEGORY_LABEL[listing.category]} for {listing.listingType}
        </span>
        {closed && (
          <span className="absolute left-2 top-9 inline-flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-xs font-bold uppercase text-white">
            <Tag className="size-3" aria-hidden /> {listing.availability}
          </span>
        )}
        {showFavorite && (
          <FavoriteButton
            listingId={listing._id}
            className="absolute right-2 top-2"
          />
        )}
      </div>
      <div className="p-4">
        <p className="font-display text-xl font-bold text-ink">
          {priceLabel(listing)}
          {listing.priceNegotiable && (
            <span className="ml-2 align-middle text-xs font-semibold text-[#7a5600]">
              negotiable
            </span>
          )}
        </p>
        <h3 className="mt-1 line-clamp-1 font-sans text-[15px] font-semibold group-hover:text-brand">
          {listing.title}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="line-clamp-1">
            {formatLocation(listing.location)}
          </span>
        </p>
        {facts.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            {facts.slice(0, 4).join("  |  ")}
          </p>
        )}
      </div>
    </Link>
  );
}
