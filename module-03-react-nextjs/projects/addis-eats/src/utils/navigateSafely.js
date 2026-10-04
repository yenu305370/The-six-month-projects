export function navigateSafely(navigate, path, options) {
  Promise.resolve(navigate(path, options)).catch((error) => {
    console.error('Navigation failed:', error);
  });
}