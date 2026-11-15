import type { DetalleCreditoSeleccionado } from "../../algorithms/optimization/types";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const moneyExact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
});

const porcentaje = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});

interface TablaCarteraOptimaProps {
  /** Solo los préstamos elegidos, con su evaluación y justificación. */
  detalles: DetalleCreditoSeleccionado[];
  /** Presupuesto con el que se ejecutó la optimización. */
  presupuesto: number;
  /** Algoritmo que generó la selección (mochila DP o voraz). */
  algoritmoLabel: string;
}

function etiquetaCalidad(calidad: number): string {
  if (calidad >= 0.6) return "Alta";
  if (calidad >= 0.4) return "Media";
  return "Baja";
}

function claseCalidad(calidad: number): string {
  if (calidad >= 0.6) return "is-alta";
  if (calidad >= 0.4) return "is-media";
  return "is-baja";
}

export default function TablaCarteraOptima({
  detalles,
  presupuesto,
  algoritmoLabel,
}: TablaCarteraOptimaProps) {
  const totalGanancia = detalles.reduce(
    (acc, detalle) => acc + detalle.ganancia,
    0,
  );

  const totalAjustado = detalles.reduce(
    (acc, detalle) => acc + detalle.gananciaAjustada,
    0,
  );

  const calidadPromedio =
    detalles.length === 0
      ? 0
      : detalles.reduce(
          (acc, detalle) => acc + detalle.evaluacion.calidad,
          0,
        ) / detalles.length;

  return (
    <section className="card tabla-card">
      <header className="card__header">
        <div>
          <h2>Cartera seleccionada</h2>
          <p>
            Resultado de {algoritmoLabel}: {detalles.length}{" "}
            {detalles.length === 1
              ? "préstamo seleccionado"
              : "préstamos seleccionados"}{" "}
            para un presupuesto de {money.format(presupuesto)}. Intereses
            nominales: {moneyExact.format(totalGanancia)}; valor ajustado por
            riesgo: {moneyExact.format(totalAjustado)}; calidad promedio:{" "}
            {porcentaje.format(calidadPromedio)}.
          </p>
        </div>
      </header>

      {detalles.length === 0 ? (
        <p className="empty-state">
          El presupuesto no alcanza para ningún préstamo con ganancia positiva.
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="tabla tabla--cartera">
            <thead>
              <tr>
                <th scope="col" title="id">
                  #
                </th>
                <th scope="col" title="person_age">
                  Edad
                </th>
                <th scope="col" title="loan_amnt">
                  Monto
                </th>
                <th scope="col" title="loan_int_rate">
                  Tasa
                </th>
                <th scope="col" title="calidad crediticia calculada">
                  Calidad
                </th>
                <th scope="col" title="intereses que genera el préstamo">
                  Ganancia
                </th>
                <th scope="col" title="variables de la matriz de correlación">
                  ¿Por qué se eligió?
                </th>
              </tr>
            </thead>
            <tbody>
              {detalles.map((detalle) => {
                const { credito, evaluacion, ganancia, gananciaAjustada } =
                  detalle;

                return (
                  <tr key={credito.id}>
                    <td className="muted">{credito.id}</td>
                    <td>{credito.personAge}</td>
                    <td>{money.format(credito.loanAmt)}</td>
                    <td>{decimal.format(credito.loanIntRate)}%</td>
                    <td>
                      <span
                        className={`calidad-badge ${claseCalidad(
                          evaluacion.calidad,
                        )}`}
                        title={`Índice de riesgo: ${porcentaje.format(
                          evaluacion.riesgo,
                        )}`}
                      >
                        {etiquetaCalidad(evaluacion.calidad)}{" "}
                        {porcentaje.format(evaluacion.calidad)}
                      </span>
                    </td>
                    <td className="cartera__ganancia">
                      {moneyExact.format(ganancia)}
                    </td>
                    <td>
                      <ul className="justificacion">
                        <li>
                          Aporta {moneyExact.format(ganancia)} de intereses (
                          {moneyExact.format(gananciaAjustada)} ajustados por
                          riesgo) con un monto de {money.format(credito.loanAmt)}
                          .
                        </li>
                        {evaluacion.motivos.map((motivo) => (
                          <li key={motivo}>{motivo}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
