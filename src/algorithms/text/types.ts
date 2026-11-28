import type { Credito } from "../types";

/** Campos categóricos del dataset sobre los que se puede buscar texto. */
export type TextField =
  | "loanIntent"
  | "personHomeOwnership"
  | "loanGrade"
  | "cbPersonDefaultOnFile";

export type TextSearchAlgorithmName = "kmp" | "naive";

/** Resultado de buscar un patrón dentro de una sola cadena. */
export interface TextScanResult {
  occurrences: number;
  firstIndex: number;
  comparisons: number;
}

/** Una fila del dataset cuyo campo contiene al menos una coincidencia. */
export interface TextMatch {
  credito: Credito;
  value: string;
  occurrences: number;
  firstIndex: number;
}

export interface TextSearchMetrics {
  /** Comparaciones de caracteres durante el recorrido del texto. */
  comparisons: number;
  /** Comparaciones dedicadas a construir la tabla LPS (0 en el ingenuo). */
  preprocessingComparisons: number;
  /** Total de ocurrencias encontradas, incluidas las superpuestas. */
  occurrences: number;
  matchedRecords: number;
  durationMs: number;
  totalCharacters: number;
}

export interface TextSearchResult {
  algorithm: TextSearchAlgorithmName;
  field: TextField;
  query: string;
  caseSensitive: boolean;
  matches: TextMatch[];
  metrics: TextSearchMetrics;
  /** Tabla LPS usada por KMP; vacía para la búsqueda ingenua. */
  prefixTable: number[];
}

/**
 * Contrato común de las búsquedas textuales. Recorre el campo elegido de cada
 * crédito y devuelve las coincidencias junto con el costo de la búsqueda.
 */
export type TextSearchFn = (
  items: readonly Credito[],
  field: TextField,
  pattern: string,
  caseSensitive: boolean,
) => TextSearchResult;
