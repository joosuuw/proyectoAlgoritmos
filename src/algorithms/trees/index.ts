import type { TreeAlgorithmName, TreeIndexFactory } from "./types";
import { createAvlIndex } from "./avl";
import { createRedBlackIndex } from "./redBlack";

export const TREE_ALGORITHMS: Record<TreeAlgorithmName, TreeIndexFactory> = {
  avl: createAvlIndex,
  redBlack: createRedBlackIndex,
};

export { AvlIndex, createAvlIndex } from "./avl";
export { RedBlackIndex, createRedBlackIndex } from "./redBlack";
export { buildClientes, crearClienteDemo } from "./clientes";
export type { ClienteDemoInput } from "./clientes";
export type {
  Cliente,
  IndexKey,
  TreeAlgorithmName,
  TreeCounters,
  TreeIndex,
  TreeIndexFactory,
  TreeMetrics,
  TreeOperationMetric,
  TreeSnapshot,
  TreeNodeView,
} from "./types";
export {
  INDEX_KEYS,
  TREE_ALGORITHM_NAMES,
  indexValue,
} from "./types";
