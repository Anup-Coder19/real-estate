import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * const { data, meta, loading, error, reload } = useFetch(() => searchApi.search(params), [paramsKey]);
 * `fn` must return the API envelope ({ data, meta }). Re-runs when `deps` change or reload() is called.
 */
export default function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef
      .current()
      .then((res) => !cancelled && setState({ data: res.data, meta: res.meta ?? null, loading: false, error: null }))
      .catch((err) => !cancelled && setState({ data: null, meta: null, loading: false, error: err.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
