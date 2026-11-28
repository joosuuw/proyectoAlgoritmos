import type { Credito } from "../types";
import type {
  TextField,
  TextMatch,
  TextScanResult,
  TextSearchAlgorithmName,
  TextSearchResult,
} from "./types";

interface FieldSearchOptions {
  algorithm: TextSearchAlgorithmName;
  field: TextField;
  pattern: string;
  caseSensitive: boolean;
  prefixTable: number[];
  preprocessingComparisons: number;
  scan: (text: string, pattern: string) => TextScanResult;
}

/**
 * Aplica un escáner textual al campo elegido de todos los créditos y acumula
 * las métricas. Es el código compartido por KMP y la búsqueda ingenua para que
 * la comparación use exactamente el mismo recorrido del dataset.
 */
export function searchField(
  items: readonly Credito[],
  options: FieldSearchOptions,
): TextSearchResult {
  const start = performance.now();
  const needle = options.caseSensitive
    ? options.pattern
    : options.pattern.toLowerCase();

  const matches: TextMatch[] = [];
  let comparisons = 0;
  let occurrences = 0;
  let totalCharacters = 0;

  for (const credito of items) {
    const raw = String(credito[options.field]);
    const text = options.caseSensitive ? raw : raw.toLowerCase();

    totalCharacters += raw.length;

    const scan = options.scan(text, needle);
    comparisons += scan.comparisons;

    if (scan.occurrences > 0) {
      occurrences += scan.occurrences;
      matches.push({
        credito,
        value: raw,
        occurrences: scan.occurrences,
        firstIndex: scan.firstIndex,
      });
    }
  }

  return {
    algorithm: options.algorithm,
    field: options.field,
    query: options.pattern,
    caseSensitive: options.caseSensitive,
    matches,
    metrics: {
      comparisons,
      preprocessingComparisons: options.preprocessingComparisons,
      occurrences,
      matchedRecords: matches.length,
      durationMs: performance.now() - start,
      totalCharacters,
    },
    prefixTable: options.prefixTable,
  };
}
