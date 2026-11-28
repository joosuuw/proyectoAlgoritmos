import type { ReactNode } from "react";
import type {
  TextField,
  TextSearchAlgorithmName,
  TextSearchResult,
} from "../algorithms/text";
import type { Credito } from "../algorithms/types";
import {
  TEXT_ALGORITHM_LABELS,
  TEXT_FIELD_LABELS,
  useTextSearch,
} from "../hooks/useTextSearch";

const ALGORITHMS = Object.keys(
  TEXT_ALGORITHM_LABELS,
) as TextSearchAlgorithmName[];
const FIELDS = Object.keys(TEXT_FIELD_LABELS) as TextField[];

const integer = new Intl.NumberFormat("en-US");

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatDuration(durationMs: number): string {
  if (durationMs < 1) return `${(durationMs * 1000).toFixed(1)} µs`;
  return `${durationMs.toFixed(2)} ms`;
}

function totalComparisons(result: TextSearchResult): number {
  return result.metrics.comparisons + result.metrics.preprocessingComparisons;
}

function HighlightedValue({
  value,
  query,
  caseSensitive,
}: {
  value: string;
  query: string;
  caseSensitive: boolean;
}) {
  const needle = caseSensitive ? query : query.toLowerCase();
  if (!needle) return <>{value}</>;

  const haystack = caseSensitive ? value : value.toLowerCase();
  const parts: ReactNode[] = [];
  let from = 0;
  let index = haystack.indexOf(needle, from);
  let key = 0;

  while (index !== -1) {
    if (index > from) parts.push(value.slice(from, index));
    parts.push(
      <mark className="textual__mark" key={key}>
        {value.slice(index, index + needle.length)}
      </mark>,
    );
    key++;
    from = index + needle.length;
    index = haystack.indexOf(needle, from);
  }

  if (from < value.length) parts.push(value.slice(from));

  return <>{parts}</>;
}

interface BusquedaTextualProps {
  creditos: Credito[];
}

export default function BusquedaTextual({ creditos }: BusquedaTextualProps) {
  const {
    field,
    setField,
    algorithm,
    setAlgorithm,
    query,
    setQuery,
    caseSensitive,
    setCaseSensitive,
    result,
    comparison,
    error,
    search,
    reset,
    categories,
  } = useTextSearch(creditos);

  const comparisonNames = ["kmp", "naive"] as const;
  const totals = comparisonNames.map((name) => {
    const entry = comparison[name];
    return entry ? totalComparisons(entry) : 0;
  });
  const maxTotal = Math.max(1, ...totals);
  const minTotal = Math.min(...totals.filter((total) => total > 0));
  const hasComparison = comparison.kmp !== null && comparison.naive !== null;

  return (
    <div className="textual">
      <section className="card panel">
        <header className="card__header">
          <div>
            <h2>Búsqueda textual</h2>
            <p>
              Busca categorías o fragmentos dentro de los campos de texto del
              dataset. KMP y la búsqueda ingenua se ejecutan con el mismo patrón
              para comparar comparaciones, tiempo y estrategia.
            </p>
          </div>
        </header>

        <form
          className="textual__form"
          onSubmit={(event) => {
            event.preventDefault();
            search();
          }}
        >
          <div className="panel__controls textual__controls">
            <label className="field">
              <span>Campo de texto</span>
              <select
                value={field}
                onChange={(event) =>
                  setField(event.target.value as TextField)
                }
              >
                {FIELDS.map((name) => (
                  <option key={name} value={name}>
                    {TEXT_FIELD_LABELS[name]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Algoritmo</span>
              <select
                value={algorithm}
                onChange={(event) =>
                  setAlgorithm(
                    event.target.value as TextSearchAlgorithmName,
                  )
                }
              >
                {ALGORITHMS.map((name) => (
                  <option key={name} value={name}>
                    {TEXT_ALGORITHM_LABELS[name]}
                  </option>
                ))}
              </select>
            </label>

            <label className="field textual__query-field">
              <span>Texto o categoría</span>
              <input
                type="text"
                value={query}
                placeholder="Ej. DEBT, PERSONAL, MORTGAGE…"
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>

            <label className="textual__check">
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(event) =>
                  setCaseSensitive(event.target.checked)
                }
              />
              <span>Distinguir mayúsculas</span>
            </label>
          </div>

          <div className="panel__actions">
            <button type="submit" className="btn btn--primary">
              Buscar
            </button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={reset}
            >
              Limpiar
            </button>
          </div>
        </form>

        <div className="textual__categories">
          <div className="textual__categories-head">
            <span>
              Categorías de <strong>{TEXT_FIELD_LABELS[field]}</strong>
            </span>
            <span>{categories.length} valores únicos</span>
          </div>
          <div className="textual__chips">
            {categories.map(({ value, count }) => {
              const active =
                query.trim().toLowerCase() === value.toLowerCase();
              return (
                <button
                  key={value}
                  type="button"
                  className={
                    active ? "textual__chip is-active" : "textual__chip"
                  }
                  onClick={() => search(value)}
                >
                  {value}
                  <span className="textual__chip-count">{count}</span>
                </button>
              );
            })}
          </div>
          <p className="textual__hint">
            Haz clic en una categoría para buscarla completa, o escribe un
            fragmento parcial como <code>DEBT</code> para encontrar todas las
            que lo contengan.
          </p>
        </div>
      </section>

      {error && (
        <div className="search-result search-result--error" role="alert">
          {error}
        </div>
      )}

      {result && (
        <>
          <section
            className="stats stats--four"
            aria-label="Resultado de la búsqueda textual"
          >
            <article className="card stat">
              <span className="stat__label">Registros coincidentes</span>
              <strong className="stat__value">
                {integer.format(result.metrics.matchedRecords)}
              </strong>
              <span className="stat__hint">
                de {integer.format(creditos.length)} préstamos
              </span>
            </article>

            <article className="card stat">
              <span className="stat__label">Ocurrencias</span>
              <strong className="stat__value">
                {integer.format(result.metrics.occurrences)}
              </strong>
              <span className="stat__hint">
                en los registros encontrados
              </span>
            </article>

            <article className="card stat">
              <span className="stat__label">Comparaciones</span>
              <strong className="stat__value">
                {integer.format(totalComparisons(result))}
              </strong>
              <span className="stat__hint">
                {result.algorithm === "kmp"
                  ? `incluye ${integer.format(
                      result.metrics.preprocessingComparisons,
                    )} de la tabla LPS`
                  : "sin preprocesamiento adicional"}
              </span>
            </article>

            <article className="card stat">
              <span className="stat__label">Tiempo</span>
              <strong className="stat__value">
                {formatDuration(result.metrics.durationMs)}
              </strong>
              <span className="stat__hint">
                {integer.format(result.metrics.totalCharacters)} caracteres
                analizados
              </span>
            </article>
          </section>

          <section className="card panel textual__results">
            <header className="card__header">
              <div>
                <h2>Coincidencias</h2>
                <p>
                  «{result.query}» en {TEXT_FIELD_LABELS[result.field]} ·{" "}
                  {TEXT_ALGORITHM_LABELS[result.algorithm]}
                </p>
              </div>
              <span className="tag">
                {result.caseSensitive
                  ? "Mayúsculas y minúsculas"
                  : "Sin distinguir mayúsculas"}
              </span>
            </header>

            <p className="textual__justify">
              <strong>{TEXT_ALGORITHM_LABELS[result.algorithm]}:</strong>{" "}
              {result.algorithm === "kmp"
                ? "construye la tabla LPS y recorre el texto sin retroceder; costo O(N + m)."
                : "compara el patrón desde cada posición y reinicia tras un fallo; costo O(N·m) en el peor caso."}
            </p>

            {result.matches.length === 0 ? (
              <p className="empty-state">
                No hay registros que contengan «{result.query}» en este campo.
                Prueba con otra categoría o desactiva la distinción de
                mayúsculas.
              </p>
            ) : (
              <div className="textual__table-wrapper textual__table-wrapper--results">
                <table className="tabla textual__table">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Categoría</th>
                      <th scope="col">Coincidencias</th>
                      <th scope="col">Monto</th>
                      <th scope="col">Tasa</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.matches.map((match) => (
                      <tr key={match.credito.id}>
                        <td>{match.credito.id}</td>
                        <td>
                          <HighlightedValue
                            value={match.value}
                            query={result.query}
                            caseSensitive={result.caseSensitive}
                          />
                        </td>
                        <td>{match.occurrences}</td>
                        <td>{money.format(match.credito.loanAmt)}</td>
                        <td>{decimal.format(match.credito.loanIntRate)}%</td>
                        <td>
                          {match.credito.loanStatus === 1 ? (
                            <span className="badge badge--danger">
                              Default
                            </span>
                          ) : (
                            <span className="badge badge--ok">Pagado</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {hasComparison && (
            <section className="card panel textual__comparison">
              <header className="card__header">
                <div>
                  <h2>Análisis de rendimiento</h2>
                  <p>
                    Mismo patrón, mismo campo y mismos registros. Se cuentan las
                    comparaciones de caracteres y, en KMP, también las del
                    preprocesamiento de la tabla LPS.
                  </p>
                </div>
              </header>

              <div className="textual__bars" aria-label="Comparaciones por algoritmo">
                {comparisonNames.map((name) => {
                  const entry = comparison[name];
                  if (!entry) return null;
                  const total = totalComparisons(entry);

                  return (
                    <div className="textual__bar-row" key={name}>
                      <span className="textual__bar-label">
                        {TEXT_ALGORITHM_LABELS[name]}
                      </span>
                      <div
                        className="textual__bar-track"
                        role="img"
                        aria-label={`${integer.format(
                          total,
                        )} comparaciones con ${TEXT_ALGORITHM_LABELS[name]}`}
                      >
                        <span
                          className={`textual__bar-fill is-${name}`}
                          style={{
                            width: `${Math.max(2, (total / maxTotal) * 100)}%`,
                          }}
                        />
                      </div>
                      <strong className="textual__bar-value">
                        {integer.format(total)}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="textual__table-wrapper">
                <table className="tabla textual__table">
                  <thead>
                    <tr>
                      <th scope="col">Algoritmo</th>
                      <th scope="col">Comparaciones de texto</th>
                      <th scope="col">Preprocesamiento</th>
                      <th scope="col">Total</th>
                      <th scope="col">Registros</th>
                      <th scope="col">Ocurrencias</th>
                      <th scope="col">Tiempo</th>
                      <th scope="col">Complejidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonNames.map((name) => {
                      const entry = comparison[name];
                      if (!entry) return null;
                      const total = totalComparisons(entry);
                      const isBest = total === minTotal;

                      return (
                        <tr
                          key={name}
                          className={
                            isBest ? "textual__row--best" : undefined
                          }
                        >
                          <td>
                            {TEXT_ALGORITHM_LABELS[name]}
                            {isBest && (
                              <span className="tag textual__best">
                                Menos comparaciones
                              </span>
                            )}
                          </td>
                          <td>{integer.format(entry.metrics.comparisons)}</td>
                          <td>
                            {name === "kmp"
                              ? integer.format(
                                  entry.metrics.preprocessingComparisons,
                                )
                              : "—"}
                          </td>
                          <td>{integer.format(total)}</td>
                          <td>{integer.format(entry.metrics.matchedRecords)}</td>
                          <td>{integer.format(entry.metrics.occurrences)}</td>
                          <td>{formatDuration(entry.metrics.durationMs)}</td>
                          <td>
                            <code className="textual__complexity">
                              {name === "kmp" ? "O(N + m)" : "O(N·m) peor"}
                            </code>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="textual__note">
                En textos cortos, el costo O(m) de construir la tabla LPS puede
                hacer que KMP realice más comparaciones que la búsqueda
                ingenua. La ventaja de KMP aparece cuando el texto crece y el
                patrón tiene prefijos repetidos: el índice del texto nunca
                retrocede. El tiempo se mide con <code>performance.now()</code>{" "}
                y puede variar entre ejecuciones; las comparaciones son la
                métrica estable para comparar.
              </p>
            </section>
          )}

          {result.algorithm === "kmp" && result.prefixTable.length > 0 && (
            <section className="card panel textual__lps-card">
              <header className="card__header">
                <div>
                  <h2>Tabla LPS del patrón</h2>
                  <p>
                    Preprocesamiento de KMP: para cada posición se guarda el
                    prefijo propio más largo que también es sufijo. Al fallar,
                    el algoritmo salta a <code>LPS[j − 1]</code> en lugar de
                    volver al inicio del patrón.
                  </p>
                </div>
              </header>

              <div className="textual__lps-wrapper">
                <table className="textual__lps">
                  <tbody>
                    <tr>
                      <th scope="row">Carácter</th>
                      {Array.from(result.query).map((char, index) => (
                        <td key={`char-${index}`}>{char}</td>
                      ))}
                    </tr>
                    <tr>
                      <th scope="row">LPS</th>
                      {result.prefixTable.map((value, index) => (
                        <td key={`lps-${index}`}>{value}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      <section className="textual__explain" aria-label="Cómo funciona cada búsqueda">
        <article className="card textual__explain-card">
          <span className="textual__explain-tag is-kmp">KMP</span>
          <h2>Knuth-Morris-Pratt</h2>
          <p>
            <strong>Qué hace:</strong> primero construye la tabla LPS del
            patrón. Luego recorre el texto una sola vez: si los caracteres
            coinciden, avanza ambos índices; si fallan, usa la tabla para
            reutilizar el prefijo que ya coincidía y sigue sin retroceder en el
            texto.
          </p>
          <ul className="textual__facts">
            <li>
              <strong>Tiempo:</strong> O(N + m), donde N es la suma de
              caracteres de los registros y m la longitud del patrón.
            </li>
            <li>
              <strong>Espacio:</strong> O(m) para la tabla LPS.
            </li>
            <li>
              <strong>Conviene cuando:</strong> el texto es largo, el patrón
              tiene prefijos repetidos o se busca el mismo patrón muchas veces.
            </li>
          </ul>
        </article>

        <article className="card textual__explain-card">
          <span className="textual__explain-tag is-naive">Ingenua</span>
          <h2>Búsqueda ingenua</h2>
          <p>
            <strong>Qué hace:</strong> para cada posición del texto intenta
            comparar el patrón completo desde cero. Si encuentra una
            discrepancia, avanza una posición y reinicia la comparación. Es la
            traducción directa de la definición de «buscar un texto dentro de
            otro».
          </p>
          <ul className="textual__facts">
            <li>
              <strong>Tiempo:</strong> O(N·m) en el peor caso y O(N) cuando el
              primer carácter descarta cada posición.
            </li>
            <li>
              <strong>Espacio:</strong> O(1) adicional.
            </li>
            <li>
              <strong>Conviene cuando:</strong> los textos y patrones son
              cortos o se prioriza la simplicidad sobre el rendimiento.
            </li>
          </ul>
        </article>
      </section>
    </div>
  );
}
