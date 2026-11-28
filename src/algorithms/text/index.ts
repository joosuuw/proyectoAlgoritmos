import type { TextSearchAlgorithmName, TextSearchFn } from "./types";
import { kmpSearch } from "./kmp";
import { naiveSearch } from "./naiveSearch";

export const TEXT_ALGORITHMS: Record<TextSearchAlgorithmName, TextSearchFn> = {
  kmp: kmpSearch,
  naive: naiveSearch,
};

export { buildLpsTable, kmpSearch, kmpSearchInText } from "./kmp";
export { naiveSearch, naiveSearchInText } from "./naiveSearch";
export type {
  TextField,
  TextMatch,
  TextScanResult,
  TextSearchAlgorithmName,
  TextSearchFn,
  TextSearchMetrics,
  TextSearchResult,
} from "./types";
