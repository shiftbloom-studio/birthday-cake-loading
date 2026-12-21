import React from "react";

const isEqual = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every((key) => key in right && isEqual(left[key], right[key]))
  );
};

/** Keeps the previous reference while a plain-data prop (config, strategy) has the same content. */
export const useStableValue = <T>(value: T): T => {
  const [stable, setStable] = React.useState<{ value: T }>({ value });
  if (isEqual(stable.value, value)) {
    return stable.value;
  }
  setStable({ value });
  return value;
};

type Loader<P extends object> = () => Promise<{ default: React.ComponentType<P> }>;

type LazyEntry<P extends object> = {
  loader: Loader<P>;
  load: Loader<P>;
  Component: React.LazyExoticComponent<React.ComponentType<P>>;
};

const createEntry = <P extends object>(loader: Loader<P>, first: Loader<P> = loader): LazyEntry<P> => {
  let promise: ReturnType<Loader<P>> | undefined;
  const load = () => (promise ??= first());
  return { loader, load, Component: React.lazy(load) };
};

/**
 * `React.lazy` that survives inline loaders. A new loader function does not remount the
 * component; it is swapped only when that loader resolves to a different component.
 * Returns null, and loads nothing, while `active` is false.
 */
export const useCakeLazy = <P extends object>(loader: Loader<P>, active: boolean) => {
  const [state, setState] = React.useState(() => ({
    active,
    entry: active ? createEntry(loader) : null
  }));

  let entry = state.entry;
  if (state.active !== active) {
    entry = active ? createEntry(loader) : null;
    setState({ active, entry });
  }

  React.useEffect(() => {
    if (!entry || entry.loader === loader) {
      return;
    }
    let stale = false;
    const compare = async () => {
      const [current, next] = await Promise.all([entry.load(), loader()]);
      if (!stale && current.default !== next.default) {
        setState({ active: true, entry: createEntry(loader, () => Promise.resolve(next)) });
      }
    };
    // If either load fails, keep what is mounted: a failed first load already reached the
    // error boundary through React.lazy.
    compare().catch(() => undefined);
    return () => {
      stale = true;
    };
  }, [entry, loader]);

  return entry?.Component ?? null;
};
