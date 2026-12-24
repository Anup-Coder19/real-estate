import { useContext } from 'react';
import { FavoritesContext } from '../context/FavoritesContext.jsx';

export default function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return ctx;
}
