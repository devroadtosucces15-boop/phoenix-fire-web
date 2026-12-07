// Points for the form sparkline (original: spark() in club.mjs).
export interface SparkPoint { x: number; y: number }
export const SPARK_W = 220, SPARK_H = 46;
export function sparkPoints(vals: number[]): SparkPoint[] {
  const mx = 10, mn = 5;
  return vals.map((v, i) => ({ x: (i / Math.max(1, vals.length - 1)) * SPARK_W, y: SPARK_H - ((v - mn) / (mx - mn)) * SPARK_H }));
}
