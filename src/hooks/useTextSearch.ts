import { useCallback, useMemo, useState } from "react";
import {
  TEXT_ALGORITHMS,
  type TextField,
  type TextSearchAlgorithmName,
  type TextSearchResult,
} from "../algorithms/text";
import type { Credito } from "../algorithms/types";

export const TEXT_FIELD_LABELS: Record<TextField, string> = {
  loanIntent: "Propósito del préstamo (loan_intent)",
  personHomeOwnership: "Tipo de vivienda (person_home_ownership)",
  loanGrade: "Grado crediticio (loan_grade)",
  cbPersonDefaultOnFile: "Default registrado (cb_person_default_on_file)",
};

export const TEXT_ALGORITHM_LABELS: Record<TextSearchAlgorithmName, string> = {
  kmp: "KMP (Knuth-Morris-Pratt)",
  naive: "Búsqueda ingenua",
};

export interface CategoryCount {
  value: string;
  count: number;
}

export interface UseTextSearchResult {
  field: TextField;
  setField: (field: TextField) => void;
  algorithm: TextSearchAlgorithmName;
  setAlgorithm: (algorithm: TextSearchAlgorithmName) => void;
  query: string;
  setQuery: (query: string) => void;
  caseSensitive: boolean;
  setCaseSensitive: (caseSensitive: boolean) => void;
  /** Resultado del algoritmo seleccionado. */
  result: TextSearchResult | null;
  /** Ambos resultados para la comparación de rendimiento. */
  comparison: Record<TextSearchAlgorithmName, TextSearchResult | null>;
  error: string | null;
  search: (queryOverride?: string) => void;
  reset: () => void;
  /** Valores únicos del campo elegido, con su frecuencia. */
  categories: CategoryCount[];
}

const EMPTY_COMPARISON: Record<TextSearchAlgorithmName, TextSearchResult | null> =
  { kmp: null, naive: null };

/**
 * Ejecuta KMP y la búsqueda ingenua con el mismo patrón y campo para que sus
 * métricas sean comparables. El resultado visible es el del algoritmo elegido;
 * la comparación conserva ambos.
 */
export function useTextSearch(creditos: Credito[]): UseTextSearchResult {
  const [field, setFieldState] = useState<TextField>("loanIntent");
  const [algorithm, setAlgorithmState] =
    useState<TextSearchAlgorithmName>("kmp");
  const [query, setQueryState] = useState("");
  const [caseSensitive, setCaseSensitiveState] = useState(false);
  const [comparison, setComparison] =
    useState<Record<TextSearchAlgorithmName, TextSearchResult | null>>(
      EMPTY_COMPARISON,
    );
  const [error, setError] = useState<string | null>(null);

  const categories = useMemo<CategoryCount[]>(() => {
    const counts = new Map<string, number>();

    for (const credito of creditos) {
      const value = String(credito[field]);
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }

    return [...counts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => a.value.localeCompare(b.value));
  }, [creditos, field]);

  const setField = useCallback((nextField: TextField) => {
    setFieldState(nextField);
    setComparison(EMPTY_COMPARISON);
    setError(null);
  }, []);

  const setAlgorithm = useCallback((nextAlgorithm: TextSearchAlgorithmName) => {
    // No hace falta recalcular: ambos resultados ya están guardados.
    setAlgorithmState(nextAlgorithm);
  }, []);

  const setQuery = useCallback((nextQuery: string) => {
    setQueryState(nextQuery);
    setComparison(EMPTY_COMPARISON);
    setError(null);
  }, []);

  const setCaseSensitive = useCallback((nextValue: boolean) => {
    setCaseSensitiveState(nextValue);
    setComparison(EMPTY_COMPARISON);
    setError(null);
  }, []);

  const search = useCallback(
    (queryOverride?: string) => {
      const rawQuery = queryOverride ?? query;
      const value = rawQuery.trim();

      if (queryOverride !== undefined) setQueryState(queryOverride);

      if (value === "") {
        setComparison(EMPTY_COMPARISON);
        setError("Escribe una categoría o un fragmento de texto para buscar.");
        return;
      }

      if (creditos.length === 0) {
        setComparison(EMPTY_COMPARISON);
        setError("Todavía no hay datos cargados.");
        return;
      }

      setError(null);
      setComparison({
        kmp: TEXT_ALGORITHMS.kmp(creditos, field, value, caseSensitive),
        naive: TEXT_ALGORITHMS.naive(creditos, field, value, caseSensitive),
      });
    },
    [caseSensitive, creditos, field, query],
  );

  const reset = useCallback(() => {
    setQueryState("");
    setComparison(EMPTY_COMPARISON);
    setError(null);
  }, []);

  return {
    field,
    setField,
    algorithm,
    setAlgorithm,
    query,
    setQuery,
    caseSensitive,
    setCaseSensitive,
    result: comparison[algorithm],
    comparison,
    error,
    search,
    reset,
    categories,
  };
}
