export function formatEtb(santim: number): string {
  const birr = santim / 100;
  return `${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(birr)} ETB`;
}
