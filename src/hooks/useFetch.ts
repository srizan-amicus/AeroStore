import { useCallback, useEffect, useRef, useState } from "react";

type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

export default function useFetch<T>(fetcher: Fetcher<T>) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const hasFetched = useRef(false);

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const isInitialRequest = !hasFetched.current;

    if (isInitialRequest) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }

    setError(null);

    async function executeFetch() {
      try {
        const result = await fetcher(controller.signal);

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while fetching data.";

        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
          hasFetched.current = true;
        }
      }
    }

    executeFetch();

    return () => {
      controller.abort();
    };
  }, [fetcher, refreshKey]);

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh,
  };
}
