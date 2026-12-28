const ROUND_STEPS = [1, 2, 5, 10];

/** The top of the chart: the first round number (1, 2 or 5 with zeros) that is at least `value`. */
export function getAxisMax(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = ROUND_STEPS.find((candidate) => candidate * magnitude >= value) ?? 10;
  return step * magnitude;
}
