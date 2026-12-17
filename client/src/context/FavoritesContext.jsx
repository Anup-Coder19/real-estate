import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as favoriteApi from '../api/favorite.api.js';
import useAuth from '../hooks/useAuth.js';

export const FavoritesContext = createContext(null);

// Keeps the ids of saved listings so every card can show a filled/empty heart without extra requests.
export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    if (!user) {
      setIds(new Set());
      return;
    }
    favoriteApi
      .list({ limit: 50 })
      .then((res) => setIds(new Set(res.data.listings.map((l) => l._id))))
      .catch(() => {});
  }, [user]);

  const toggle = useCallback(
    async (listingId) => {
      if (!user) {
        toast('Log in to save properties');
        navigate('/login');
        return;
      }
      const saved = ids.has(listingId);
      // optimistic update, rolled back if the request fails
      setIds((prev) => {
        const next = new Set(prev);
        saved ? next.delete(listingId) : next.add(listingId);
        return next;
      });
      try {
        await (saved ? favoriteApi.remove(listingId) : favoriteApi.add(listingId));
      } catch (err) {
        setIds((prev) => {
          const next = new Set(prev);
          saved ? next.add(listingId) : next.delete(listingId);
          return next;
        });
        toast.error(err.message);
      }
    },
    [user, ids, navigate]
  );

  const value = useMemo(() => ({ ids, toggle, isFavorite: (id) => ids.has(id) }), [ids, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
