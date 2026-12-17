import { useEffect, useState } from 'react';

// Waits until the value stops changing for `delay` ms - used so typing in a search box doesn't fire a request per key.
export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
