import type { TextScanResult, TextSearchFn } from "./types";
import { searchField } from "./searchField";

export interface LpsTable {
  table: number[];
  comparisons: number;
}

/**
 * Construye la tabla LPS (Longest Proper Prefix that is also a Suffix) del
 * patrón. Para cada posición guarda la longitud del prefijo propio más largo
 * que también es sufijo de esa parte del patrón.
 *
 * Es el preprocesamiento de KMP: cuesta O(m) y permite saber cuántos
 * caracteres del patrón ya coinciden cuando aparece un fallo.
 */
export function buildLpsTable(pattern: string): LpsTable {
  const table = new Array<number>(pattern.length).fill(0);
  let comparisons = 0;
  let length = 0;
  let index = 1;

  while (index < pattern.length) {
    comparisons++;

    if (pattern[index] === pattern[length]) {
      length++;
      table[index] = length;
      index++;
    } else if (length > 0) {
      // Reutiliza el prefijo anterior sin retroceder en el patrón.
      length = table[length - 1];
    } else {
      table[index] = 0;
      index++;
    }
  }

  return { table, comparisons };
}

/**
 * Busca todas las ocurrencias del patrón en un texto con KMP.
 *
 * Nunca retrocede el índice del texto: cuando falla, salta dentro del patrón
 * usando la tabla LPS. Por eso el recorrido es O(n + m) y no O(n·m).
 */
export function kmpSearchInText(
  text: string,
  pattern: string,
  lps: readonly number[],
): TextScanResult {
  if (pattern.length === 0) {
    return { occurrences: 0, firstIndex: -1, comparisons: 0 };
  }

  let textIndex = 0;
  let patternIndex = 0;
  let occurrences = 0;
  let firstIndex = -1;
  let comparisons = 0;

  while (textIndex < text.length) {
    comparisons++;

    if (text[textIndex] === pattern[patternIndex]) {
      textIndex++;
      patternIndex++;

      if (patternIndex === pattern.length) {
        occurrences++;
        if (firstIndex === -1) firstIndex = textIndex - patternIndex;
        // Permite encontrar coincidencias superpuestas.
        patternIndex = lps[patternIndex - 1];
      }
    } else if (patternIndex > 0) {
      patternIndex = lps[patternIndex - 1];
    } else {
      textIndex++;
    }
  }

  return { occurrences, firstIndex, comparisons };
}

/**
 * Búsqueda textual KMP sobre el campo categórico seleccionado.
 *
 * Ventaja: el texto se recorre una sola vez y los fallos se resuelven con la
 * tabla LPS. Costo total: O(N + m) tiempo y O(m) espacio, donde N es la suma
 * de caracteres de todos los registros y m la longitud del patrón.
 */
export const kmpSearch: TextSearchFn = (
  items,
  field,
  pattern,
  caseSensitive,
) => {
  const needle = caseSensitive ? pattern : pattern.toLowerCase();
  const { table, comparisons } = buildLpsTable(needle);

  return searchField(items, {
    algorithm: "kmp",
    field,
    pattern,
    caseSensitive,
    prefixTable: table,
    preprocessingComparisons: comparisons,
    scan: (text, currentPattern) =>
      kmpSearchInText(text, currentPattern, table),
  });
};
