import { createOperationRunner } from "./operation";
import type {
  Cliente,
  TreeCounters,
  TreeIndex,
  TreeMetrics,
  TreeSnapshot,
  TreeNodeView,
} from "./types";

interface AvlNode {
  key: number;
  values: Cliente[];
  left: AvlNode | null;
  right: AvlNode | null;
  height: number;
}

function height(node: AvlNode | null): number {
  return node === null ? 0 : node.height;
}

function balance(node: AvlNode | null): number {
  return node === null ? 0 : height(node.left) - height(node.right);
}

function refresh(node: AvlNode): void {
  node.height = 1 + Math.max(height(node.left), height(node.right));
}

/**
 * Árbol AVL: para cada nodo, la altura de sus subárboles difiere como máximo
 * en 1. Esa restricción más estricta que la de Rojo-Negro produce árboles más
 * bajos, a cambio de más rotaciones al insertar o eliminar.
 */
export class AvlIndex implements TreeIndex {
  private root: AvlNode | null = null;
  private counters: TreeCounters = {
    comparisons: 0,
    rotations: 0,
    recolorings: 0,
  };
  private runner = createOperationRunner(this.counters);

  private rotateRight(y: AvlNode): AvlNode {
    const x = y.left!;
    y.left = x.right;
    x.right = y;
    refresh(y);
    refresh(x);
    this.counters.rotations++;
    return x;
  }

  private rotateLeft(x: AvlNode): AvlNode {
    const y = x.right!;
    x.right = y.left;
    y.left = x;
    refresh(x);
    refresh(y);
    this.counters.rotations++;
    return y;
  }

  private rebalance(node: AvlNode): AvlNode {
    refresh(node);
    const factor = balance(node);

    if (factor > 1) {
      // Caso LR: primero se rota el hijo izquierdo.
      if (balance(node.left) < 0) node.left = this.rotateLeft(node.left!);
      return this.rotateRight(node);
    }

    if (factor < -1) {
      // Caso RL: primero se rota el hijo derecho.
      if (balance(node.right) > 0) node.right = this.rotateRight(node.right!);
      return this.rotateLeft(node);
    }

    return node;
  }

  private insertNode(
    node: AvlNode | null,
    key: number,
    cliente: Cliente,
  ): AvlNode {
    if (node === null) {
      return { key, values: [cliente], left: null, right: null, height: 1 };
    }

    this.counters.comparisons++;

    if (key < node.key) {
      node.left = this.insertNode(node.left, key, cliente);
    } else if (key > node.key) {
      node.right = this.insertNode(node.right, key, cliente);
    } else {
      // Varios clientes pueden compartir la misma clave: se agrupan en el nodo.
      if (!node.values.some((item) => item.id === cliente.id)) {
        node.values.push(cliente);
      }
      return node;
    }

    return this.rebalance(node);
  }

  /** Extrae el nodo de clave mínima sin dejar otro nodo con la misma clave. */
  private takeMin(node: AvlNode): {
    key: number;
    values: Cliente[];
    node: AvlNode | null;
  } {
    if (node.left === null) {
      return { key: node.key, values: node.values, node: node.right };
    }

    const taken = this.takeMin(node.left);
    node.left = taken.node;
    return {
      key: taken.key,
      values: taken.values,
      node: this.rebalance(node),
    };
  }

  private removeNode(
    node: AvlNode | null,
    key: number,
    clienteId: number,
  ): { node: AvlNode | null; removed: boolean } {
    if (node === null) return { node: null, removed: false };

    this.counters.comparisons++;

    if (key < node.key) {
      const result = this.removeNode(node.left, key, clienteId);
      node.left = result.node;
      if (!result.removed) return { node, removed: false };
    } else if (key > node.key) {
      const result = this.removeNode(node.right, key, clienteId);
      node.right = result.node;
      if (!result.removed) return { node, removed: false };
    } else {
      const index = node.values.findIndex((item) => item.id === clienteId);
      if (index === -1) return { node, removed: false };

      node.values.splice(index, 1);
      if (node.values.length > 0) return { node, removed: true };

      if (node.left === null) return { node: node.right, removed: true };
      if (node.right === null) return { node: node.left, removed: true };

      const successor = this.takeMin(node.right);
      node.key = successor.key;
      node.values = successor.values;
      node.right = successor.node;
    }

    return { node: this.rebalance(node), removed: true };
  }

  insert(key: number, cliente: Cliente): void {
    this.runner.run("insert", key, () => {
      this.root = this.insertNode(this.root, key, cliente);
      return { result: undefined, found: true };
    });
  }

  remove(key: number, clienteId: number): boolean {
    return this.runner.run("remove", key, () => {
      const result = this.removeNode(this.root, key, clienteId);
      this.root = result.node;
      return { result: result.removed, found: result.removed };
    });
  }

  search(key: number): Cliente[] {
    return this.runner.run("search", key, () => {
      let current = this.root;

      while (current !== null) {
        this.counters.comparisons++;

        if (key === current.key) {
          return { result: current.values.slice(), found: true };
        }

        current = key < current.key ? current.left : current.right;
      }

      return { result: [], found: false };
    });
  }

  snapshot(): TreeSnapshot {
    const nodes: TreeNodeView[] = [];
    let clientCount = 0;

    const visit = (node: AvlNode | null, depth: number): TreeNodeView | null => {
      if (node === null) return null;

      const view: TreeNodeView = {
        key: node.key,
        count: node.values.length,
        depth,
        height: node.height,
        balance: balance(node),
        color: null,
        left: null,
        right: null,
      };
      clientCount += node.values.length;

      view.left = visit(node.left, depth + 1);
      nodes.push(view);
      view.right = visit(node.right, depth + 1);
      return view;
    };

    const root = visit(this.root, 0);

    return {
      nodeCount: nodes.length,
      clientCount,
      height: root?.height ?? 0,
      minKey: nodes[0]?.key ?? 0,
      maxKey: nodes[nodes.length - 1]?.key ?? 0,
      nodes,
    };
  }

  metrics(): TreeMetrics {
    return this.runner.metrics();
  }

  clearLastOperation(): void {
    this.runner.clear();
  }
}

export const createAvlIndex = (): TreeIndex => new AvlIndex();
