import useFetch from '../../hooks/useFetch.js';
import useFavorites from '../../hooks/useFavorites.js';
import * as favoriteApi from '../../api/favorite.api.js';
import PageHeader from '../../components/common/PageHeader.jsx';
import ListingGrid from '../../components/listing/ListingGrid.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState, { ErrorState } from '../../components/common/EmptyState.jsx';

export default function Favorites() {
  const { isFavorite } = useFavorites();
  const { data, loading, error, reload } = useFetch(() => favoriteApi.list({ limit: 50 }), []);
  // hide a card as soon as its heart is un-filled
  const listings = data?.listings.filter((l) => isFavorite(l._id)) ?? [];

  return (
    <div>
      <PageHeader title="Saved properties" />
      {loading && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && listings.length === 0 && (
        <EmptyState title="Nothing saved yet" text="Tap the heart on any property to keep it here." actionLabel="Browse properties" actionTo="/listings" />
      )}
      {listings.length > 0 && <ListingGrid listings={listings} />}
    </div>
  );
}
