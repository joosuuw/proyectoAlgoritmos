import { createOperationRunner } from "./operation";
import type {
  Cliente,
  TreeCounters,
  TreeIndex,
  TreeMetrics,
  TreeSnapshot,
  TreeNodeView,
} from "./types";

type Color = "red" | "black";

interface RbNode {
  key: number;
  values: Cliente[];
  color: Color;
  left: RbNode;
  right: RbNode;
  parent: RbNode | null;
}

function createNil(): RbNode {
  // Nodo centinela: todas las hojas apuntan aquí y siempre es negro.
  const nil = {
    key: 0,
    values: [] as Cliente[],
    color: "black" as Color,
    parent: null,
  } as unknown as RbNode;
  nil.left = nil;
  nil.right = nil;
  return nil;
}

/**
 * Árbol Rojo-Negro: cada nodo tiene un color y cumple que la raíz es negra,
 * ningún nodo rojo tiene hijos rojos y todos los caminos hasta una hoja tienen
 * la misma cantidad de nodos negros. Es más laxo que AVL, así que suele hacer
 * menos rotaciones al insertar o eliminar.
 */
export class RedBlackIndex implements TreeIndex {
  private readonly nil: RbNode = createNil();
  private root: RbNode = this.nil;
  private counters: TreeCounters = {
    comparisons: 0,
    rotations: 0,
    recolorings: 0,
  };
  private runner = createOperationRunner(this.counters);

  private paint(node: RbNode, color: Color): void {
    if (node.color !== color) {
      node.color = color;
      this.counters.recolorings++;
    }
  }

  private rotateLeft(x: RbNode): void {
    const y = x.right;
    x.right = y.left;
    if (y.left !== this.nil) y.left.parent = x;

    y.parent = x.parent;
    if (x.parent === null) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;

    y.left = x;
    x.parent = y;
    this.counters.rotations++;
  }

  private rotateRight(y: RbNode): void {
    const x = y.left;
    y.left = x.right;
    if (x.right !== this.nil) x.right.parent = y;

    x.parent = y.parent;
    if (y.parent === null) this.root = x;
    else if (y === y.parent.right) y.parent.right = x;
    else y.parent.left = x;

    x.right = y;
    y.parent = x;
    this.counters.rotations++;
  }

  private insertFixup(z: RbNode): void {
    while (z.parent !== null && z.parent.color === "red") {
      const parent = z.parent;
      const grandparent = parent.parent;
      if (grandparent === null) break;

      if (parent === grandparent.left) {
        let uncle = grandparent.right;

        if (uncle.color === "red") {
          // Caso 1: tío rojo; se recolorea y el problema sube un nivel.
          this.paint(parent, "black");
          this.paint(uncle, "black");
          this.paint(grandparent, "red");
          z = grandparent;
        } else {
          if (z === parent.right) {
            // Caso 2: zig-zag; se convierte en zig-zig.
            z = parent;
            this.rotateLeft(z);
          }
          // Caso 3: zig-zig.
          const zParent = z.parent!;
          const zGrandparent = zParent.parent!;
          this.paint(zParent, "black");
          this.paint(zGrandparent, "red");
          this.rotateRight(zGrandparent);
        }
      } else {
        let uncle = grandparent.left;

        if (uncle.color === "red") {
          this.paint(parent, "black");
          this.paint(uncle, "black");
          this.paint(grandparent, "red");
          z = grandparent;
        } else {
          if (z === parent.left) {
            z = parent;
            this.rotateRight(z);
          }
          const zParent = z.parent!;
          const zGrandparent = zParent.parent!;
          this.paint(zParent, "black");
          this.paint(zGrandparent, "red");
          this.rotateLeft(zGrandparent);
        }
      }
    }

    this.paint(this.root, "black");
  }

  private findNode(key: number): RbNode | null {
    let current = this.root;

    while (current !== this.nil) {
      this.counters.comparisons++;

      if (key === current.key) return current;
      current = key < current.key ? current.left : current.right;
    }

    return null;
  }

  private minimum(node: RbNode): RbNode {
    let current = node;
    while (current.left !== this.nil) current = current.left;
    return current;
  }

  private transplant(u: RbNode, v: RbNode): void {
    if (u.parent === null) this.root = v;
    else if (u === u.parent.left) u.parent.left = v;
    else u.parent.right = v;

    v.parent = u.parent;
  }

  private deleteFixup(x: RbNode): void {
    while (x !== this.root && x.color === "black") {
      const parent = x.parent;
      if (parent === null) break;

      if (x === parent.left) {
        let sibling = parent.right;

        if (sibling.color === "red") {
          this.paint(sibling, "black");
          this.paint(parent, "red");
          this.rotateLeft(parent);
          sibling = parent.right;
        }

        if (sibling.left.color === "black" && sibling.right.color === "black") {
          this.paint(sibling, "red");
          x = parent;
        } else {
          if (sibling.right.color === "black") {
            this.paint(sibling.left, "black");
            this.paint(sibling, "red");
            this.rotateRight(sibling);
            sibling = parent.right;
          }

          this.paint(sibling, parent.color);
          this.paint(parent, "black");
          this.paint(sibling.right, "black");
          this.rotateLeft(parent);
          x = this.root;
        }
      } else {
        let sibling = parent.left;

        if (sibling.color === "red") {
          this.paint(sibling, "black");
          this.paint(parent, "red");
          this.rotateRight(parent);
          sibling = parent.left;
        }

        if (sibling.right.color === "black" && sibling.left.color === "black") {
          this.paint(sibling, "red");
          x = parent;
        } else {
          if (sibling.left.color === "black") {
            this.paint(sibling.right, "black");
            this.paint(sibling, "red");
            this.rotateLeft(sibling);
            sibling = parent.left;
          }

          this.paint(sibling, parent.color);
          this.paint(parent, "black");
          this.paint(sibling.left, "black");
          this.rotateRight(parent);
          x = this.root;
        }
      }
    }

    this.paint(x, "black");
    this.paint(this.root, "black");
    // El centinela se usa para varias operaciones: no conserva su padre.
    this.nil.parent = null;
  }

  insert(key: number, cliente: Cliente): void {
    this.runner.run("insert", key, () => {
      const z: RbNode = {
        key,
        values: [cliente],
        color: "red",
        left: this.nil,
        right: this.nil,
        parent: null,
      };

      let parent: RbNode | null = null;
      let current = this.root;

      while (current !== this.nil) {
        parent = current;
        this.counters.comparisons++;

        if (key < current.key) {
          current = current.left;
        } else if (key > current.key) {
          current = current.right;
        } else {
          // Clave repetida: se agrupa en el mismo nodo, sin rotaciones.
          if (!current.values.some((item) => item.id === cliente.id)) {
            current.values.push(cliente);
          }
          return { result: undefined, found: true };
        }
      }

      z.parent = parent;
      if (parent === null) {
        this.root = z;
      } else if (key < parent.key) {
        parent.left = z;
      } else {
        parent.right = z;
      }

      this.insertFixup(z);
      return { result: undefined, found: true };
    });
  }

  remove(key: number, clienteId: number): boolean {
    return this.runner.run("remove", key, () => {
      const z = this.findNode(key);
      if (z === null) return { result: false, found: false };

      const index = z.values.findIndex((item) => item.id === clienteId);
      if (index === -1) return { result: false, found: false };

      z.values.splice(index, 1);
      if (z.values.length > 0) return { result: true, found: true };

      let y = z;
      const originalColor = y.color;
      let x: RbNode;

      if (z.left === this.nil) {
        x = z.right;
        this.transplant(z, z.right);
      } else if (z.right === this.nil) {
        x = z.left;
        this.transplant(z, z.left);
      } else {
        y = this.minimum(z.right);
        const yColor = y.color;
        x = y.right;

        if (y.parent === z) {
          x.parent = y;
        } else {
          this.transplant(y, y.right);
          y.right = z.right;
          y.right.parent = y;
        }

        this.transplant(z, y);
        y.left = z.left;
        y.left.parent = y;
        this.paint(y, z.color);

        if (yColor === "black") this.deleteFixup(x);
        return { result: true, found: true };
      }

      if (originalColor === "black") this.deleteFixup(x);
      return { result: true, found: true };
    });
  }

  search(key: number): Cliente[] {
    return this.runner.run("search", key, () => {
      const node = this.findNode(key);
      if (node === null) return { result: [], found: false };
      return { result: node.values.slice(), found: true };
    });
  }

  snapshot(): TreeSnapshot {
    const nodes: TreeNodeView[] = [];
    let clientCount = 0;

    const heightOf = (node: RbNode): number => {
      if (node === this.nil) return 0;
      return (
        1 + Math.max(heightOf(node.left), heightOf(node.right))
      );
    };

    const visit = (node: RbNode, depth: number): TreeNodeView | null => {
      if (node === this.nil) return null;

      const view: TreeNodeView = {
        key: node.key,
        count: node.values.length,
        depth,
        height: heightOf(node),
        balance: heightOf(node.left) - heightOf(node.right),
        color: node.color,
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

export const createRedBlackIndex = (): TreeIndex => new RedBlackIndex();
