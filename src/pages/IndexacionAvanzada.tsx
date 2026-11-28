import { useMemo, useState, type FormEvent } from "react";
import {
  INDEX_KEYS,
  TREE_ALGORITHMS,
  TREE_ALGORITHM_NAMES,
  crearClienteDemo,
  indexValue,
  type Cliente,
  type IndexKey,
  type TreeAlgorithmName,
  type TreeNodeView,
  type TreeSnapshot,
} from "../algorithms/trees";
import type { Credito } from "../algorithms/types";
import {
  INDEX_KEY_LABELS,
  TREE_ALGORITHM_LABELS,
  useIndexacion,
  type IndexReport,
} from "../hooks/useIndexacion";

const integer = new Intl.NumberFormat("en-US");
const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const KEY_PLACEHOLDERS: Record<IndexKey, string> = {
  id: "Ej. 1200",
  personIncome: "Ej. 9600",
  loanAmt: "Ej. 5500",
  cbPersonCredHistLength: "Ej. 3",
};

const SAMPLE_SIZE = 12;
const RESULT_LIMIT = 30;

function formatDuration(durationMs: number): string {
  if (durationMs < 1) return `${(durationMs * 1000).toFixed(1)} µs`;
  return `${durationMs.toFixed(2)} ms`;
}

function lowerWinner(a: number, b: number): TreeAlgorithmName | null {
  if (a === b) return null;
  return a < b ? "avl" : "redBlack";
}

interface TreePreviewProps {
  title: string;
  nodes: TreeNodeView[];
  variant: TreeAlgorithmName;
}

function TreePreview({ title, nodes, variant }: TreePreviewProps) {
  const { positions, width, height, maxDepth } = useMemo(() => {
    const map = new Map<TreeNodeView, { x: number; y: number }>();
    let column = 0;
    let deepest = 0;

    const walk = (node: TreeNodeView | null, depth: number): void => {
      if (node === null) return;
      deepest = Math.max(deepest, depth);
      walk(node.left, depth + 1);
      map.set(node, { x: 38 + column++ * 54, y: 34 + depth * 60 });
      walk(node.right, depth + 1);
    };

    for (const node of nodes) {
      if (node.depth === 0) walk(node, 0);
    }

    return {
      positions: map,
      width: Math.max(560, 54 + column * 54),
      height: 64 + (deepest + 1) * 60,
      maxDepth: deepest,
    };
  }, [nodes]);

  return (
    <div className="indexing__tree">
      <div className="indexing__tree-head">
        <h3>{title}</h3>
        <span>
          {nodes.length} claves · altura {maxDepth + 1}
        </span>
      </div>
      <div className="indexing__tree-canvas">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Vista reducida del árbol ${TREE_ALGORITHM_LABELS[variant]} con ${nodes.length} claves.`}
        >
          <g className="indexing__edges">
            {[...positions.entries()].map(([node, position]) => (
              <g key={`edges-${node.key}`}>
                {node.left !== null && positions.has(node.left) && (
                  <line
                    x1={position.x}
                    y1={position.y}
                    x2={positions.get(node.left)!.x}
                    y2={positions.get(node.left)!.y}
                  />
                )}
                {node.right !== null && positions.has(node.right) && (
                  <line
                    x1={position.x}
                    y1={position.y}
                    x2={positions.get(node.right)!.x}
                    y2={positions.get(node.right)!.y}
                  />
                )}
              </g>
            ))}
          </g>

          <g className="indexing__nodes">
            {[...positions.entries()].map(([node, position]) => {
              const classes = [
                "indexing__node",
                variant === "avl" ? "is-avl" : `is-${node.color ?? "black"}`,
                node.depth === 0 ? "is-root" : "",
              ].join(" ");

              return (
                <g key={`node-${node.key}`} className={classes}>
                  <title>
                    Clave {node.key} · {node.count} cliente(s) · profundidad{" "}
                    {node.depth}
                    {variant === "avl"
                      ? ` · balance ${node.balance}`
                      : ` · ${node.color}`}
                  </title>
                  <circle cx={position.x} cy={position.y} r="17" />
                  <text x={position.x} y={position.y + 4} textAnchor="middle">
                    {node.key}
                  </text>
                  {node.count > 1 && (
                    <text
                      className="indexing__node-count"
                      x={position.x}
                      y={position.y + 29}
                      textAnchor="middle"
                    >
                      ×{node.count}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}

interface IndexacionProps {
  creditos: Credito[];
}

export default function IndexacionAvanzada({ creditos }: IndexacionProps) {
  const {
    keyName,
    setKeyName,
    target,
    setTarget,
    clientes,
    repetitions,
    state,
    busy,
    error,
    message,
    search,
    insertCliente,
    removeCliente,
    reset,
  } = useIndexacion(creditos);

  const [demo, setDemo] = useState({
    id: 32583,
    ingreso: 9600,
    monto: 5500,
    historial: 3,
  });

  const examples = useMemo(() => {
    const seen = new Set<number>();
    const values: number[] = [];
    for (const cliente of clientes) {
      const value = indexValue(cliente.credito, keyName);
      if (!seen.has(value)) {
        seen.add(value);
        values.push(value);
        if (values.length === 6) break;
      }
    }
    return values;
  }, [clientes, keyName]);

  const sample = useMemo(() => {
    const seen = new Set<number>();
    const selected: Cliente[] = [];

    for (const cliente of clientes) {
      const value = indexValue(cliente.credito, keyName);
      if (!seen.has(value)) {
        seen.add(value);
        selected.push(cliente);
        if (selected.length === SAMPLE_SIZE) break;
      }
    }

    if (selected.length === 0) return null;

    const snapshots = {} as Record<TreeAlgorithmName, TreeSnapshot>;

    for (const name of TREE_ALGORITHM_NAMES) {
      const index = TREE_ALGORITHMS[name]();
      for (const cliente of selected) {
        index.insert(indexValue(cliente.credito, keyName), cliente);
      }
      snapshots[name] = index.snapshot();
    }

    return snapshots;
  }, [clientes, keyName]);

  const reports = state?.reports;
  const avl = reports?.avl;
  const redBlack = reports?.redBlack;
  const found = avl?.found ?? [];
  const resultsAgree =
    avl !== undefined &&
    redBlack !== undefined &&
    avl.found.length === redBlack.found.length &&
    avl.found.every((cliente, index) => cliente.id === redBlack.found[index].id);

  const maxBuild = Math.max(
    1,
    avl?.buildDurationMs ?? 0,
    redBlack?.buildDurationMs ?? 0,
  );
  const maxSearch = Math.max(
    1,
    avl?.searchDurationMs ?? 0,
    redBlack?.searchDurationMs ?? 0,
  );

  const demoCliente = crearClienteDemo(demo);
  const demoKey = indexValue(demoCliente.credito, keyName);

  const handleInsert = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    insertCliente(demoCliente);
  };

  const comparisonRows = avl && redBlack
    ? ([
        {
          label: "Altura del árbol",
          avl: integer.format(avl.snapshot.height),
          redBlack: integer.format(redBlack.snapshot.height),
          winner: lowerWinner(avl.snapshot.height, redBlack.snapshot.height),
          why: "Menos altura implica menos saltos en el peor caso de búsqueda.",
        },
        {
          label: "Nodos (claves distintas)",
          avl: integer.format(avl.snapshot.nodeCount),
          redBlack: integer.format(redBlack.snapshot.nodeCount),
          winner: null,
          why: "Deben coincidir: ambos indexan exactamente los mismos clientes.",
        },
        {
          label: "Comparaciones acumuladas",
          avl: integer.format(avl.metrics.comparisons),
          redBlack: integer.format(redBlack.metrics.comparisons),
          winner: lowerWinner(avl.metrics.comparisons, redBlack.metrics.comparisons),
          why: "Trabajo lógico de construcción y mutaciones; no depende del reloj.",
        },
        {
          label: "Rotaciones",
          avl: integer.format(avl.metrics.rotations),
          redBlack: integer.format(redBlack.metrics.rotations),
          winner: lowerWinner(avl.metrics.rotations, redBlack.metrics.rotations),
          why: "Reordenan punteros para restaurar el equilibrio tras insertar o borrar.",
        },
        {
          label: "Recoloraciones",
          avl: "—",
          redBlack: integer.format(redBlack.metrics.recolorings),
          winner: null,
          why: "Solo existe en Rojo-Negro: cambiar colores puede sustituir rotaciones.",
        },
        {
          label: "Tiempo de construcción",
          avl: formatDuration(avl.buildDurationMs),
          redBlack: formatDuration(redBlack.buildDurationMs),
          winner: lowerWinner(avl.buildDurationMs, redBlack.buildDurationMs),
          why: "Medido con performance.now() sobre la carga completa del dataset.",
        },
        {
          label: "Comparaciones por búsqueda",
          avl: avl.searchComparisons.toFixed(1),
          redBlack: redBlack.searchComparisons.toFixed(1),
          winner: lowerWinner(avl.searchComparisons, redBlack.searchComparisons),
          why: `Promedio de ${repetitions} búsquedas de la misma clave.`,
        },
        {
          label: "Tiempo por búsqueda",
          avl: formatDuration(avl.searchDurationMs),
          redBlack: formatDuration(redBlack.searchDurationMs),
          winner: lowerWinner(avl.searchDurationMs, redBlack.searchDurationMs),
          why: "Promedio de las mismas repeticiones; puede variar entre ejecuciones.",
        },
        {
          label: "Clientes encontrados",
          avl: integer.format(avl.found.length),
          redBlack: integer.format(redBlack.found.length),
          winner: null,
          why: "Comprueba que ambos índices devuelven el mismo resultado.",
        },
      ])
    : [];

  return (
    <div className="indexing">
      <section className="card panel">
        <header className="card__header">
          <div>
            <h2>Índice de clientes</h2>
            <p>
              Construye dos estructuras de búsqueda dinámicas sobre los mismos
              clientes: un árbol AVL y un árbol Rojo-Negro. Ambos se crean con la
              misma clave y se consultan con el mismo valor para comparar altura,
              trabajo realizado y tiempo.
            </p>
          </div>
        </header>

        <form
          className="indexing__form"
          onSubmit={(event) => {
            event.preventDefault();
            search();
          }}
        >
          <div className="panel__controls indexing__controls">
            <label className="field">
              <span>Clave del índice</span>
              <select
                value={keyName}
                onChange={(event) => setKeyName(event.target.value as IndexKey)}
              >
                {INDEX_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {INDEX_KEY_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Valor buscado</span>
              <input
                type="text"
                inputMode="decimal"
                value={target}
                placeholder={KEY_PLACEHOLDERS[keyName]}
                onChange={(event) => setTarget(event.target.value)}
              />
            </label>
          </div>

          <div className="panel__actions">
            <button type="submit" className="btn btn--primary">
              Buscar en ambos índices
            </button>
            <button type="button" className="btn btn--outline" onClick={reset}>
              Limpiar búsqueda
            </button>
          </div>
        </form>

        <div className="indexing__examples">
          <span>Prueba una clave:</span>
          <div className="indexing__chips">
            {examples.map((value) => (
              <button
                key={value}
                type="button"
                className="textual__chip"
                onClick={() => search(String(value))}
              >
                {integer.format(value)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {busy && <p className="state">Construyendo los dos índices…</p>}

      {error && (
        <div className="search-result search-result--error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="search-result indexing__message" role="status">
          {message}
        </div>
      )}

      {avl && redBlack && (
        <>
          <section className="stats stats--four" aria-label="Estado de los índices">
            <article className="card stat">
              <span className="stat__label">Clientes indexados</span>
              <strong className="stat__value">
                {integer.format(avl.snapshot.clientCount)}
              </strong>
              <span className="stat__hint">en cada árbol</span>
            </article>

            <article className="card stat">
              <span className="stat__label">Claves distintas</span>
              <strong className="stat__value">
                {integer.format(avl.snapshot.nodeCount)}
              </strong>
              <span className="stat__hint">
                rango {integer.format(avl.snapshot.minKey)} –{" "}
                {integer.format(avl.snapshot.maxKey)}
              </span>
            </article>

            <article className="card stat">
              <span className="stat__label">Altura AVL</span>
              <strong className="stat__value">
                {integer.format(avl.snapshot.height)}
              </strong>
              <span className="stat__hint">equilibrio estricto</span>
            </article>

            <article className="card stat">
              <span className="stat__label">Altura Rojo-Negro</span>
              <strong className="stat__value">
                {integer.format(redBlack.snapshot.height)}
              </strong>
              <span className="stat__hint">equilibrio por colores</span>
            </article>
          </section>

          <section className="card panel">
            <header className="card__header">
              <div>
                <h2>Coincidencias</h2>
                <p>
                  {target.trim() === ""
                    ? "Selecciona una clave o escribe un valor para consultar los índices."
                    : `Clave ${INDEX_KEY_LABELS[keyName]} = ${target.trim()}`}
                </p>
              </div>
              {target.trim() !== "" && (
                <span
                  className={
                    resultsAgree ? "tag indexing__agree" : "tag indexing__disagree"
                  }
                >
                  {resultsAgree ? "Resultados idénticos" : "Resultados distintos"}
                </span>
              )}
            </header>

            {target.trim() === "" ? (
              <p className="empty-state">
                Aún no hay una búsqueda activa. Usa los controles o elige una de
                las claves de ejemplo.
              </p>
            ) : found.length === 0 ? (
              <p className="empty-state">
                No hay clientes con esa clave. Prueba con otro valor del campo
                elegido.
              </p>
            ) : (
              <>
                <div className="indexing__table-wrapper">
                  <table className="tabla indexing__table">
                    <thead>
                      <tr>
                        <th scope="col">Cliente</th>
                        <th scope="col">Ingreso</th>
                        <th scope="col">Monto</th>
                        <th scope="col">Historial</th>
                        <th scope="col">Vivienda</th>
                        <th scope="col">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {found.slice(0, RESULT_LIMIT).map((cliente) => (
                        <tr key={cliente.id}>
                          <td>{cliente.nombre}</td>
                          <td>
                            ${decimal.format(cliente.credito.personIncome)}
                          </td>
                          <td>${decimal.format(cliente.credito.loanAmt)}</td>
                          <td>
                            {integer.format(
                              cliente.credito.cbPersonCredHistLength,
                            )}{" "}
                            años
                          </td>
                          <td>{cliente.credito.personHomeOwnership}</td>
                          <td>
                            {cliente.credito.loanStatus === 1 ? (
                              <span className="badge badge--danger">Default</span>
                            ) : (
                              <span className="badge badge--ok">Pagado</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {found.length > RESULT_LIMIT && (
                  <p className="indexing__note">
                    Se muestran {RESULT_LIMIT} de {integer.format(found.length)}{" "}
                    coincidencias. El índice devolvió todas; la tabla se limita
                    para no recargar la pantalla.
                  </p>
                )}
              </>
            )}
          </section>

          <section className="card panel">
            <header className="card__header">
              <div>
                <h2>Análisis de rendimiento</h2>
                <p>
                  Mismos clientes, misma clave, misma búsqueda y {repetitions}{" "}
                  repeticiones por consulta. Las comparaciones son la métrica
                  estable; el tiempo sirve como referencia orientativa.
                </p>
              </div>
            </header>

            <div className="indexing__bars">
              <h3>Tiempo de construcción</h3>
              {TREE_ALGORITHM_NAMES.map((name) => {
                const entry = reports![name];
                return (
                  <div className="indexing__bar-row" key={`build-${name}`}>
                    <span className="indexing__bar-label">
                      {TREE_ALGORITHM_LABELS[name]}
                    </span>
                    <div className="textual__bar-track">
                      <span
                        className={`textual__bar-fill is-${name === "avl" ? "kmp" : "naive"}`}
                        style={{
                          width: `${Math.max(2, (entry.buildDurationMs / maxBuild) * 100)}%`,
                        }}
                      />
                    </div>
                    <strong className="indexing__bar-value">
                      {formatDuration(entry.buildDurationMs)}
                    </strong>
                  </div>
                );
              })}

              <h3>Tiempo por búsqueda</h3>
              {TREE_ALGORITHM_NAMES.map((name) => {
                const entry = reports![name];
                return (
                  <div className="indexing__bar-row" key={`search-${name}`}>
                    <span className="indexing__bar-label">
                      {TREE_ALGORITHM_LABELS[name]}
                    </span>
                    <div className="textual__bar-track">
                      <span
                        className={`textual__bar-fill is-${name === "avl" ? "kmp" : "naive"}`}
                        style={{
                          width: `${Math.max(2, (entry.searchDurationMs / maxSearch) * 100)}%`,
                        }}
                      />
                    </div>
                    <strong className="indexing__bar-value">
                      {formatDuration(entry.searchDurationMs)}
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="indexing__table-wrapper">
              <table className="tabla indexing__table">
                <thead>
                  <tr>
                    <th scope="col">Métrica</th>
                    <th scope="col">AVL</th>
                    <th scope="col">Rojo-Negro</th>
                    <th scope="col">Por qué importa</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr key={row.label}>
                      <td>
                        {row.label}
                        {row.winner !== null && (
                          <span className="tag indexing__best">
                            Menor:{" "}
                            {row.winner === "avl" ? "AVL" : "Rojo-Negro"}
                          </span>
                        )}
                      </td>
                      <td>{row.avl}</td>
                      <td>{row.redBlack}</td>
                      <td className="indexing__why">{row.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="indexing__note">
              La altura depende del orden de inserción y de la clave elegida. Un
              AVL suele quedar más bajo; un Rojo-Negro permite más desequilibrio
              pero suele hacer menos ajustes al escribir. El tiempo se mide en el
              navegador y puede cambiar entre ejecuciones, por eso las
              comparaciones y las rotaciones se muestran como métrica estable.
            </p>
          </section>

          {sample !== null && (
            <section className="card panel">
              <header className="card__header">
                <div>
                  <h2>Estructura de los árboles</h2>
                  <p>
                    Vista reducida con las primeras {SAMPLE_SIZE} claves del
                    dataset. Sirve para observar el equilibrio y los colores sin
                    dibrar miles de nodos.
                  </p>
                </div>
              </header>

              <div className="indexing__trees">
                {TREE_ALGORITHM_NAMES.map((name) => (
                  <TreePreview
                    key={name}
                    title={TREE_ALGORITHM_LABELS[name]}
                    nodes={sample[name].nodes}
                    variant={name}
                  />
                ))}
              </div>

              <p className="indexing__note">
                En el AVL cada nodo muestra su factor de balance (altura
                izquierda − altura derecha), siempre entre −1 y 1. En el
                Rojo-Negro, los círculos rojos nunca tienen hijos rojos y todas
                las ramas tienen la misma cantidad de nodos negros.
              </p>
            </section>
          )}

          <section className="card panel">
            <header className="card__header">
              <div>
                <h2>Estructuras dinámicas</h2>
                <p>
                  Inserta o elimina un cliente en los dos índices a la vez. La
                  operación se aplica sobre la clave activa y se reequilibran
                  ambos árboles automáticamente.
                </p>
              </div>
            </header>

            <form className="indexing__dynamic-form" onSubmit={handleInsert}>
              <label className="field">
                <span>ID de cliente</span>
                <input
                  type="number"
                  min="1"
                  required
                  value={demo.id}
                  onChange={(event) =>
                    setDemo((current) => ({
                      ...current,
                      id: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="field">
                <span>Ingreso</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={demo.ingreso}
                  onChange={(event) =>
                    setDemo((current) => ({
                      ...current,
                      ingreso: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="field">
                <span>Monto</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={demo.monto}
                  onChange={(event) =>
                    setDemo((current) => ({
                      ...current,
                      monto: Number(event.target.value),
                    }))
                  }
                />
              </label>
              <label className="field">
                <span>Historial</span>
                <input
                  type="number"
                  min="0"
                  required
                  value={demo.historial}
                  onChange={(event) =>
                    setDemo((current) => ({
                      ...current,
                      historial: Number(event.target.value),
                    }))
                  }
                />
              </label>

              <div className="indexing__dynamic-actions">
                <button type="submit" className="btn btn--primary">
                  Insertar
                </button>
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => removeCliente(demoCliente)}
                >
                  Eliminar
                </button>
              </div>
            </form>

            <p className="indexing__note">
              Clave activa: <strong>{INDEX_KEY_LABELS[keyName]}</strong> →{" "}
              <code>{integer.format(demoKey)}</code>. Si la clave ya existe, el
              cliente se agrupa en ese nodo; al eliminarlo se quita solo ese
              cliente y el nodo desaparece si se queda vacío.
            </p>

            <div className="indexing__table-wrapper">
              <table className="tabla indexing__table">
                <thead>
                  <tr>
                    <th scope="col">Última operación</th>
                    <th scope="col">AVL</th>
                    <th scope="col">Rojo-Negro</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Acción</td>
                    <td>{operationLabel(avl.lastOperation)}</td>
                    <td>{operationLabel(redBlack.lastOperation)}</td>
                  </tr>
                  <tr>
                    <td>Comparaciones</td>
                    <td>{integer.format(avl.lastOperation?.comparisons ?? 0)}</td>
                    <td>
                      {integer.format(redBlack.lastOperation?.comparisons ?? 0)}
                    </td>
                  </tr>
                  <tr>
                    <td>Rotaciones</td>
                    <td>{integer.format(avl.lastOperation?.rotations ?? 0)}</td>
                    <td>
                      {integer.format(redBlack.lastOperation?.rotations ?? 0)}
                    </td>
                  </tr>
                  <tr>
                    <td>Recoloraciones</td>
                    <td>{integer.format(avl.lastOperation?.recolorings ?? 0)}</td>
                    <td>
                      {integer.format(redBlack.lastOperation?.recolorings ?? 0)}
                    </td>
                  </tr>
                  <tr>
                    <td>Tiempo</td>
                    <td>
                      {formatDuration(avl.lastOperation?.durationMs ?? 0)}
                    </td>
                    <td>
                      {formatDuration(redBlack.lastOperation?.durationMs ?? 0)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            className="indexing__explain"
            aria-label="Justificación de cada índice"
          >
            <article className="card indexing__explain-card">
              <span className="indexing__explain-tag is-avl">AVL</span>
              <h2>Qué hace y por qué</h2>
              <p>
                <strong>Qué hace:</strong> tras cada inserción o eliminación
                calcula el factor de balance de los nodos afectados. Si sale de
                [−1, 1], aplica rotaciones simples o dobles hasta restaurar la
                condición AVL.
              </p>
              <ul className="textual__facts">
                <li>
                  <strong>Costo:</strong> O(log n) en búsqueda, inserción y
                  eliminación; O(n) de espacio.
                </li>
                <li>
                  <strong>Ventaja:</strong> altura mínima entre los árboles
                  balanceados, ideal cuando se busca mucho más de lo que se
                  escribe.
                </li>
                <li>
                  <strong>Costo oculto:</strong> equilibrio más estricto implica
                  más rotaciones durante las actualizaciones.
                </li>
              </ul>
            </article>

            <article className="card indexing__explain-card">
              <span className="indexing__explain-tag is-rb">Rojo-Negro</span>
              <h2>Qué hace y por qué</h2>
              <p>
                <strong>Qué hace:</strong> asigna un color a cada nodo y
                corrige las violaciones tras insertar o borrar mediante
                recoloreos y rotaciones. Garantiza que ningún camino sea más del
                doble de largo que otro.
              </p>
              <ul className="textual__facts">
                <li>
                  <strong>Costo:</strong> O(log n) en las tres operaciones; un
                  bit extra de color por nodo.
                </li>
                <li>
                  <strong>Ventaja:</strong> regla más laxa: suele reequilibrarse
                  con menos cambios estructurales cuando hay muchas escrituras.
                </li>
                <li>
                  <strong>Costo oculto:</strong> árbol algo más alto, por lo que
                  una búsqueda particular puede hacer más comparaciones.
                </li>
              </ul>
            </article>
          </section>
        </>
      )}
    </div>
  );
}

function operationLabel(
  operation: IndexReport["lastOperation"],
): string {
  if (operation === null) return "Sin operaciones";
  const verb =
    operation.kind === "insert"
      ? "Insertar"
      : operation.kind === "remove"
        ? "Eliminar"
        : "Buscar";
  return `${verb} ${operation.key}${operation.found ? "" : " (sin resultados)"}`;
}
