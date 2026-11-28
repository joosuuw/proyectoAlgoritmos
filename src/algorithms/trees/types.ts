import type { Credito } from "../types";

/** Campos numéricos del dataset que pueden servir como clave de índice. */
export type IndexKey =
  | "id"
  | "personIncome"
  | "loanAmt"
  | "cbPersonCredHistLength";

export type TreeAlgorithmName = "avl" | "redBlack";

export const INDEX_KEYS: readonly IndexKey[] = [
  "id",
  "personIncome",
  "loanAmt",
  "cbPersonCredHistLength",
];

export const TREE_ALGORITHM_NAMES: readonly TreeAlgorithmName[] = [
  "avl",
  "redBlack",
];

/** Registro indexado: una fila del dataset representada como cliente. */
export interface Cliente {
  id: number;
  nombre: string;
  credito: Credito;
}

/** Contadores acumulados por cada árbol. */
export interface TreeCounters {
  /** Comparaciones entre claves numéricas. */
  comparisons: number;
  /** Rotaciones simples o dobles aplicadas para reequilibrar. */
  rotations: number;
  /**
   * Cambios de color en el árbol Rojo-Negro. En AVL siempre es 0 porque no
   * existe el concepto de color.
   */
  recolorings: number;
}

export interface TreeOperationMetric extends TreeCounters {
  kind: "insert" | "remove" | "search";
  key: number;
  found: boolean;
  durationMs: number;
}

export interface TreeMetrics extends TreeCounters {
  /** Última operación explícita del usuario, no incluye la construcción. */
  lastOperation: TreeOperationMetric | null;
}

/** Nodo serializado para dibujar el árbol en la interfaz. */
export interface TreeNodeView {
  key: number;
  /** Clientes almacenados en esa clave (puede haber varios). */
  count: number;
  depth: number;
  height: number;
  balance: number;
  color: "red" | "black" | null;
  left: TreeNodeView | null;
  right: TreeNodeView | null;
}

export interface TreeSnapshot {
  /** Cantidad de claves distintas, es decir, de nodos reales. */
  nodeCount: number;
  /** Cantidad total de clientes, contando los agrupados en el mismo nodo. */
  clientCount: number;
  height: number;
  minKey: number;
  maxKey: number;
  /** Recorrido in-order; sirve para comprobar que está ordenado. */
  nodes: TreeNodeView[];
}

/** Contrato común para ambos índices dinámicos. */
export interface TreeIndex {
  insert(key: number, cliente: Cliente): void;
  remove(key: number, clienteId: number): boolean;
  search(key: number): Cliente[];
  snapshot(): TreeSnapshot;
  metrics(): TreeMetrics;
  /** Evita que la construcción aparezca como "última operación". */
  clearLastOperation(): void;
}

export type TreeIndexFactory = () => TreeIndex;

/** Devuelve la clave numérica elegida para un crédito. */
export function indexValue(credito: Credito, key: IndexKey): number {
  return credito[key];
}
