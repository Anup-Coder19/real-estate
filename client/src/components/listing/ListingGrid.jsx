import ListingCard from './ListingCard.jsx';

export default function ListingGrid({ listings, showFavorite = true }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((l) => (
        <ListingCard key={l._id} listing={l} showFavorite={showFavorite} />
      ))}
    </div>
  );
}
