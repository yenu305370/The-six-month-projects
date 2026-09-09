import { useState, useEffect } from "react";

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);

      const [basePath, searchParams] = url.split("?");
      const params = new URLSearchParams(searchParams || "");
      const categoryFilter = params.get("category");

      fetch(basePath, { signal })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json();
        })
        .then((result) => {
          if (categoryFilter && categoryFilter !== "all") {
            const filtered = result.filter(
              (item) => item.category === categoryFilter
            );
            setData(filtered);
          } else {
            setData(result);
          }
          setLoading(false);
        })
        .catch((err) => {
          if (err.name !== "AbortError") {
            setError(err.message || "Failed to load dishes");
            setLoading(false);
          }
        });
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url]);

  return { data, loading, error };
}

export default useFetch;