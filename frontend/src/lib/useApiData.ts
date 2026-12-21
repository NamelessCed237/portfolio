import { useEffect, useState } from "react";
import { api } from "./api";

/**
 * One request per path for the whole page: several sections read the same
 * endpoint (settings, projects, skills...) without fetching it again.
 * A failed request is dropped at once so the next mount retries.
 */
const cache = new Map<string, Promise<unknown>>();

function load<T>(path: string): Promise<T> {
  let p = cache.get(path) as Promise<T> | undefined;
  if (!p) {
    p = api.get<T>(path);
    cache.set(path, p);
    // Keep it briefly so edits made in the admin show up on the next visit.
    p.then(
      () => setTimeout(() => cache.delete(path), 30_000),
      () => cache.delete(path),
    );
  }
  return p;
}

/**
 * Fetches `path` from the API. `initial` is only the empty value shown while
 * loading or when the API is unreachable: the site never shows made-up data.
 * `loaded` turns true only once the API has answered: on failure it stays false,
 * so pages never conclude "not found" (or noindex themselves) during an outage.
 */
export function useApiState<T>(path: string, initial: T): { data: T; loaded: boolean } {
  const [state, setState] = useState<{ data: T; loaded: boolean }>({ data: initial, loaded: false });

  useEffect(() => {
    let active = true;
    load<T>(path)
      .then((d) => {
        if (active) setState({ data: d ?? initial, loaded: true });
      })
      .catch(() => {
        /* API unreachable: keep the empty value, loaded stays false */
      });
    return () => {
      active = false;
    };
    // `initial` is a fresh literal on every render; only the path matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return state;
}

export function useApiData<T>(path: string, initial: T): T {
  return useApiState(path, initial).data;
}
