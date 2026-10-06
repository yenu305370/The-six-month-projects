export const fetcher = async (url, options = {}) => {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    let errorInfo = null;

    try {
      errorInfo = await res.json();
    } catch {
      errorInfo = null;
    }

    const message =
      errorInfo?.error ||
      errorInfo?.message ||
      'An error occurred while fetching the data.';

    const error = new Error(message);
    error.status = res.status;
    error.info = errorInfo;

    throw error;
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
};