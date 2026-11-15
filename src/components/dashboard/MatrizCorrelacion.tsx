import {
  MATRIZ_CORRELACION,
  PISO_VALOR_AJUSTADO,
  UMBRAL_CORRELACION,
  VARIABLES_DECISION,
  VARIABLES_MATRIZ,
  VARIABLE_OBJETIVO,
} from "../../algorithms/optimization/creditQuality";

const INDICE_OBJETIVO = VARIABLES_MATRIZ.findIndex(
  (variable) => variable.key === "loanStatus",
);

/** Escala divergente azul (negativo) → blanco (0) → rojo (positivo). */
function colorCelda(valor: number): string {
  if (valor >= 0) {
    const alfa = 0.06 + 0.9 * Math.min(1, valor);
    return `rgba(198, 40, 40, ${alfa.toFixed(3)})`;
  }

  const alfa = 0.06 + 0.9 * Math.min(1, Math.abs(valor) / 0.3);
  return `rgba(33, 102, 172, ${alfa.toFixed(3)})`;
}

function colorTexto(valor: number): string {
  if (valor >= 0.55) return "#ffffff";
  if (valor <= -0.2) return "#ffffff";
  return "var(--text)";
}

const porcentaje = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

/** Explica el signo de la correlación en una frase corta. */
function direccion(correlacion: number): string {
  if (correlacion > 0) return "a mayor valor, mayor riesgo de impago";
  return "a mayor valor, menor riesgo de impago";
}

export default function MatrizCorrelacion() {
  return (
    <section className="card matriz-card" aria-labelledby="matriz-titulo">
      <header className="card__header">
        <div>
          <h2 id="matriz-titulo">Matriz de correlación</h2>
          <p>
            Correlaciones de Pearson entre las variables numéricas del dataset.
            La variable objetivo es <code>{VARIABLE_OBJETIVO}</code> (1 =
            impago): las columnas y filas en rojo más intenso indican relaciones
            más fuertes.
          </p>
        </div>
      </header>

      <div className="matriz-card__body">
        <div className="matriz-scroll">
          <div
            className="matriz"
            role="table"
            aria-label="Matriz de correlación de variables numéricas"
          >
            <div className="matriz__esquina" aria-hidden="true" />

            {VARIABLES_MATRIZ.map((variable) => (
              <div
                key={`col-${variable.nombre}`}
                className={`matriz__columna${
                  variable.key === "loanStatus" ? " is-target" : ""
                }`}
                role="columnheader"
                title={variable.etiqueta}
              >
                <span>{variable.nombre}</span>
              </div>
            ))}

            {VARIABLES_MATRIZ.map((fila, indiceFila) => (
              <div className="matriz__fila" key={fila.nombre} role="row">
                <div
                  className={`matriz__fila-label${
                    fila.key === "loanStatus" ? " is-target" : ""
                  }`}
                  role="rowheader"
                  title={fila.etiqueta}
                >
                  {fila.nombre}
                </div>

                {MATRIZ_CORRELACION[indiceFila].map((valor, indiceColumna) => {
                  const columna = VARIABLES_MATRIZ[indiceColumna];
                  const esObjetivo =
                    indiceFila === INDICE_OBJETIVO ||
                    indiceColumna === INDICE_OBJETIVO;

                  return (
                    <div
                      key={`${fila.nombre}-${columna.nombre}`}
                      className={`matriz__celda${esObjetivo ? " is-target" : ""}`}
                      role="cell"
                      title={`${fila.nombre} × ${columna.nombre}: r=${valor.toFixed(2)}`}
                      aria-label={`${fila.nombre} con ${columna.nombre}: correlación ${valor.toFixed(2)}`}
                      style={{
                        backgroundColor: colorCelda(valor),
                        color: colorTexto(valor),
                      }}
                    >
                      {valor.toFixed(2)}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="matriz-leyenda" aria-hidden="true">
          <span>-0.2</span>
          <div className="matriz-leyenda__barra" />
          <span>1.0</span>
        </div>

        <section
          className="contexto-correlacion"
          aria-labelledby="contexto-titulo"
        >
          <header className="contexto-correlacion__header">
            <h3 id="contexto-titulo">Variables que influyen en la decisión</h3>
            <p>
              Se toman las variables cuya correlación con{" "}
              <code>{VARIABLE_OBJETIVO}</code> supera{" "}
              {UMBRAL_CORRELACION.toFixed(2)} en valor absoluto. El peso de cada
              una dentro del índice es proporcional a esa correlación; el signo
              indica si conviene premiar o penalizar el valor. Por eso el
              optimizador prefiere préstamos con carga baja, tasa contenida,
              ingreso alto, monto moderado y mayor antigüedad laboral.
            </p>
          </header>

          <ul className="contexto-correlacion__lista">
            {VARIABLES_DECISION.map((variable) => (
              <li key={variable.id} className="contexto-variable">
                <div className="contexto-variable__top">
                  <code className="contexto-variable__nombre">
                    {variable.nombre}
                  </code>
                  <span
                    className={`contexto-variable__r ${
                      variable.correlacion > 0
                        ? "is-risk"
                        : "is-protection"
                    }`}
                  >
                    r = {variable.correlacion > 0 ? "+" : ""}
                    {variable.correlacion.toFixed(2)}
                  </span>
                  <span className="tag">
                    peso {porcentaje.format(variable.peso * 100)} %
                  </span>
                </div>
                <p>
                  <strong>{variable.etiqueta}.</strong>{" "}
                  {variable.descripcion} ({direccion(variable.correlacion)}).
                </p>
              </li>
            ))}
          </ul>

          <div className="contexto-correlacion__notas">
            <p>
              <strong>Variables descartadas:</strong>{" "}
              <code>person_age</code> (r = -0.02) y{" "}
              <code>cb_person_cred_hist_length</code> (r = -0.02) no superan el
              umbral. Además están correlacionadas entre sí (0.86), así que
              aportarían información duplicada. <code>loan_status</code> es el
              resultado histórico y no se usa como predictor del préstamo que se
              evalúa.
            </p>
            <p>
              <strong>Colinealidad observada:</strong>{" "}
              <code>loan_amnt</code> y <code>loan_percent_income</code>{" "}
              correlacionan 0.57; ambas se conservan porque cada una tiene
              relación directa con <code>loan_status</code>, pero sus pesos se
              normalizan para no duplicar la señal.
            </p>
          </div>

          <div className="contexto-formula">
            <p>
              <strong>Cómo se aplica:</strong> cada variable se convierte en un
              percentil (0 = menor valor del dataset, 1 = mayor). Los factores de
              riesgo se usan tal cual y los de protección se invierten.
            </p>
            <code>
              calidad = 1 − Σ (|rᵢ| / Σ|r|) × percentil_riesgoᵢ
            </code>
            <code>
              valor = interés × ({PISO_VALOR_AJUSTADO.toFixed(2)} +{" "}
              {(1 - PISO_VALOR_AJUSTADO).toFixed(2)} × calidad)
            </code>
          </div>
        </section>
      </div>
    </section>
  );
}
