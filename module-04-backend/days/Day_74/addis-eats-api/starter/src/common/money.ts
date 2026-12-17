export type Santim = number;

export function santimsToBirr(valueSantim: Santim): number {
  return valueSantim / 100;
}
