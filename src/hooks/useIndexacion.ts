import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  TREE_ALGORITHMS,
  TREE_ALGORITHM_NAMES,
  buildClientes,
  indexValue,
  type Cliente,
  type IndexKey,
  type TreeAlgorithmName,
  type TreeIndex,
  type TreeMetrics,
  type TreeOperationMetric,
  type TreeSnapshot,
} from "../algorithms/trees";
import type { Credito } from "../algorithms/types";

export const INDEX_KEY_LABELS: Record<IndexKey, string> = {
  id: "Número de cliente (id)",
  personIncome: "Ingreso anual (person_income)",
  loanAmt: "Monto del préstamo (loan_amnt)",
  cbPersonCredHistLength: "Historial crediticio",
};

export const TREE_ALGORITHM_LABELS: Record<TreeAlgorithmName, string> = {
  avl: "Árbol AVL",
  redBlack: "Árbol Rojo-Negro",
};

/** Repeticiones por búsqueda para que el tiempo medido sea menos ruidoso. */
export const SEARCH_REPETITIONS = 200;

type TreeIndexes = Record<TreeAlgorithmName, TreeIndex>;

export interface IndexReport {
  algorithm: TreeAlgorithmName;
  buildDurationMs: number;
  searchDurationMs: number;
  searchComparisons: number;
  found: Cliente[];
  snapshot: TreeSnapshot;
  /** Contadores antes de la última búsqueda (construcción + mutaciones). */
  metrics: TreeMetrics;
  lastOperation: TreeOperationMetric | null;
}

export interface IndexState {
  reports: Record<TreeAlgorithmName, IndexReport>;
}

export interface UseIndexacionResult {
  keyName: IndexKey;
  setKeyName: (key: IndexKey) => void;
  target: string;
  setTarget: (value: string) => void;
  clientes: Cliente[];
  repetitions: number;
  state: IndexState | null;
  busy: boolean;
  error: string | null;
  message: string | null;
  search: (valueOverride?: string) => void;
  insertCliente: (cliente: Cliente) => void;
  removeCliente: (cliente: Cliente) => void;
  reset: () => void;
}

function collectReports(
  indexes: TreeIndexes,
  buildTimes: Record<TreeAlgorithmName, number>,
  target: number | null,
  repetitions: number,
): IndexState {
  const reports = {} as Record<TreeAlgorithmName, IndexReport>;

  for (const name of TREE_ALGORITHM_NAMES) {
    const index = indexes[name];
    // Se guarda antes de buscar: así "última operación" sigue siendo la
    // inserción o eliminación que hizo el usuario.
    const metrics = index.metrics();
    let found: Cliente[] = [];
    let searchDurationMs = 0;
    let searchComparisons = 0;

    if (target !== null) {
      const before = metrics.comparisons;
      const start = performance.now();
      for (let repetition = 0; repetition < repetitions; repetition++) {
        found = index.search(target);
      }
      searchDurationMs = (performance.now() - start) / repetitions;
      searchComparisons = (index.metrics().comparisons - before) / repetitions;
    }

    reports[name] = {
      algorithm: name,
      buildDurationMs: buildTimes[name],
      searchDurationMs,
      searchComparisons,
      found,
      snapshot: index.snapshot(),
      metrics,
      lastOperation: metrics.lastOperation,
    };
  }

  return { reports };
}

function parseTarget(raw: string): number | null {
  const value = raw.trim();
  if (value === "") return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

/**
 * Construye un índice AVL y otro Rojo-Negro con los mismos clientes y clave.
 * Todas las mediciones se repiten sobre los mismos datos para que la
 * comparación sea válida.
 */
export function useIndexacion(creditos: Credito[]): UseIndexacionResult {
  const [keyName, setKeyNameState] = useState<IndexKey>("personIncome");
  const [target, setTargetState] = useState("");
  const [state, setState] = useState<IndexState | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const indexesRef = useRef<TreeIndexes | null>(null);
  const buildTimesRef = useRef<Record<TreeAlgorithmName, number>>({
    avl: 0,
    redBlack: 0,
  });
  const targetRef = useRef(target);
  targetRef.current = target;

  const clientes = useMemo(() => buildClientes(creditos), [creditos]);

  useEffect(() => {
    if (clientes.length === 0) {
      indexesRef.current = null;
      setState(null);
      setBusy(false);
      return;
    }

    let cancelled = false;
    setBusy(true);
    setError(null);
    setMessage(null);

    // Un tick permite pintar el estado "Construyendo…" antes del trabajo.
    const timer = window.setTimeout(() => {
      if (cancelled) return;

      const indexes = {} as TreeIndexes;
      const buildTimes = {} as Record<TreeAlgorithmName, number>;

      for (const name of TREE_ALGORITHM_NAMES) {
        const index = TREE_ALGORITHMS[name]();
        const start = performance.now();

        for (const cliente of clientes) {
          index.insert(indexValue(cliente.credito, keyName), cliente);
        }

        buildTimes[name] = performance.now() - start;
        index.clearLastOperation();
        indexes[name] = index;
      }

      indexesRef.current = indexes;
      buildTimesRef.current = buildTimes;
      setState(
        collectReports(
          indexes,
          buildTimes,
          parseTarget(targetRef.current),
          SEARCH_REPETITIONS,
        ),
      );
      setBusy(false);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [clientes, keyName]);

  const setKeyName = useCallback((next: IndexKey) => {
    setKeyNameState(next);
    setMessage(null);
  }, []);

  const setTarget = useCallback((next: string) => {
    setTargetState(next);
    setError(null);
  }, []);

  const search = useCallback(
    (valueOverride?: string) => {
      const raw = valueOverride ?? target;
      const numeric = parseTarget(raw);
      setTargetState(raw);

      if (numeric === null) {
        setError("Escribe una clave numérica válida para buscar.");
        return;
      }

      const indexes = indexesRef.current;
      if (indexes === null) {
        setError("Todavía no hay índices construidos.");
        return;
      }

      setError(null);
      setMessage(null);
      setState(
        collectReports(
          indexes,
          buildTimesRef.current,
          numeric,
          SEARCH_REPETITIONS,
        ),
      );
    },
    [target],
  );

  const refreshAfterMutation = useCallback(() => {
    const indexes = indexesRef.current;
    if (indexes === null) return;
    setState(
      collectReports(
        indexes,
        buildTimesRef.current,
        parseTarget(targetRef.current),
        SEARCH_REPETITIONS,
      ),
    );
  }, []);

  const insertCliente = useCallback(
    (cliente: Cliente) => {
      const indexes = indexesRef.current;
      if (indexes === null) return;

      const key = indexValue(cliente.credito, keyName);
      for (const name of TREE_ALGORITHM_NAMES) {
        indexes[name].insert(key, cliente);
      }

      setError(null);
      setMessage(
        `Cliente ${cliente.id} insertado en ambos índices con clave ${key}.`,
      );
      refreshAfterMutation();
    },
    [keyName, refreshAfterMutation],
  );

  const removeCliente = useCallback(
    (cliente: Cliente) => {
      const indexes = indexesRef.current;
      if (indexes === null) return;

      const key = indexValue(cliente.credito, keyName);
      const removed = TREE_ALGORITHM_NAMES.map((name) =>
        indexes[name].remove(key, cliente.id),
      );
      const ok = removed.every((result) => result === removed[0]);

      if (!ok) {
        setError("Los índices no coinciden al eliminar; recarga la página.");
        setMessage(null);
        return;
      }

      setError(null);
      setMessage(
        removed[0]
          ? `Cliente ${cliente.id} eliminado de ambos índices (clave ${key}).`
          : `No existe el cliente ${cliente.id} con clave ${key} en los índices.`,
      );
      refreshAfterMutation();
    },
    [keyName, refreshAfterMutation],
  );

  const reset = useCallback(() => {
    setTargetState("");
    setError(null);
    setMessage(null);

    const indexes = indexesRef.current;
    if (indexes !== null) {
      setState(
        collectReports(
          indexes,
          buildTimesRef.current,
          null,
          SEARCH_REPETITIONS,
        ),
      );
    }
  }, []);

  return {
    keyName,
    setKeyName,
    target,
    setTarget,
    clientes,
    repetitions: SEARCH_REPETITIONS,
    state,
    busy,
    error,
    message,
    search,
    insertCliente,
    removeCliente,
    reset,
  };
}
