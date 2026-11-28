import type { TextScanResult, TextSearchFn } from "./types";
import { searchField } from "./searchField";

/**
 * Búsqueda textual ingenua (fuerza bruta).
 *
 * Para cada posición del texto intenta comparar el patrón completo desde cero.
 * Si un carácter falla, avanza una posición y vuelve a empezar. No necesita
 * memoria extra, pero puede repetir comparaciones: O(n·m) en el peor caso y
 * O(n) cuando el primer carácter ya descarta cada posición.
 */
export function naiveSearchInText(
  text: string,
  pattern: string,
): TextScanResult {
  const textLength = text.length;
  const patternLength = pattern.length;

  if (patternLength === 0) {
    return { occurrences: 0, firstIndex: -1, comparisons: 0 };
  }

  let occurrences = 0;
  let firstIndex = -1;
  let comparisons = 0;

  for (let start = 0; start + patternLength <= textLength; start++) {
    let offset = 0;

    while (offset < patternLength) {
      comparisons++;

      if (text[start + offset] !== pattern[offset]) break;

      offset++;
    }

    if (offset === patternLength) {
      occurrences++;
      if (firstIndex === -1) firstIndex = start;
    }
  }

  return { occurrences, firstIndex, comparisons };
}

/**
 * Búsqueda textual ingenua sobre el campo categórico seleccionado.
 *
 * Ventaja: es la versión más directa y no gasta memoria adicional.
 * Costo: O(N·m) en el peor caso y O(1) espacio extra.
 */
export const naiveSearch: TextSearchFn = (
  items,
  field,
  pattern,
  caseSensitive,
) => {
  return searchField(items, {
    algorithm: "naive",
    field,
    pattern,
    caseSensitive,
    prefixTable: [],
    preprocessingComparisons: 0,
    scan: naiveSearchInText,
  });
};
