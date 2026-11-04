import { useCallback, useMemo, useRef, useSyncExternalStore, type DependencyList } from "react";

type Subscribe = (onChange: () => void) => () => void;

export function useRepositoryQuery<T>(
  subscribe: Subscribe,
  query: () => T,
  deps: DependencyList = [],
): T {
  const version = useRef(0);
  const subscribeWithVersion = useCallback(
    (onChange: () => void) =>
      subscribe(() => {
        version.current += 1;
        onChange();
      }),
    [subscribe],
  );
  const current = useSyncExternalStore(subscribeWithVersion, () => version.current);
  const depsKey = JSON.stringify(deps);
  return useMemo(() => query(), [current, depsKey]);
}
