import type {
  TreeCounters,
  TreeMetrics,
  TreeOperationMetric,
} from "./types";

export interface OperationRunner {
  run<T>(
    kind: TreeOperationMetric["kind"],
    key: number,
    fn: () => { result: T; found: boolean },
  ): T;
  metrics(): TreeMetrics;
  clear(): void;
}

/**
 * Mide cada operación y guarda el costo de la última. Los contadores los
 * actualizan los algoritmos; aquí solo se calculan deltas y tiempos.
 */
export function createOperationRunner(counters: TreeCounters): OperationRunner {
  let last: TreeOperationMetric | null = null;

  return {
    run(kind, key, fn) {
      const start = performance.now();
      const before: TreeCounters = { ...counters };
      const { result, found } = fn();

      last = {
        kind,
        key,
        found,
        durationMs: performance.now() - start,
        comparisons: counters.comparisons - before.comparisons,
        rotations: counters.rotations - before.rotations,
        recolorings: counters.recolorings - before.recolorings,
      };

      return result;
    },
    metrics() {
      return { ...counters, lastOperation: last };
    },
    clear() {
      last = null;
    },
  };
}
