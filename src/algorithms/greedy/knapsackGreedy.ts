import {
  evaluarCreditos,
  valorAjustadoPorRiesgo,
  type EvaluacionCredito,
} from "../optimization/creditQuality";
import type {
  CarteraOptima,
  DetalleCreditoSeleccionado,
} from "../optimization/types";
import type { Credito } from "../types";

/** Factor para comparar montos en centavos y evitar decimales flotantes. */
const ESCALA = 100;

interface ItemVoraz {
  credito: Credito;
  /** Posición original dentro del dataset, para conservar el orden al mostrar. */
  orden: number;
  /** Monto del préstamo en centavos. */
  peso: number;
  /** Ganancia nominal por intereses: `loanAmt * (loanIntRate / 100)`. */
  ganancia: number;
  /** Ganancia ajustada por la calidad crediticia. */
  gananciaAjustada: number;
  /** Valor ajustado por cada dólar prestado. */
  densidad: number;
  /** Evaluación de riesgo y motivos del préstamo. */
  evaluacion: EvaluacionCredito;
}

const CARTERA_VACIA: CarteraOptima = {
  creditosSeleccionados: [],
  detalles: [],
  gananciaTotal: 0,
  gananciaAjustada: 0,
  presupuestoUsado: 0,
  calidadPromedio: 0,
};

/**
 * Optimización de cartera con un algoritmo voraz (Greedy).
 *
 * El criterio de orden ya no es solo la ganancia nominal. Cada préstamo se
 * pondera con la calidad crediticia obtenida de la matriz de correlación
 * (`loan_percent_income`, `loan_int_rate`, `person_income`, `loan_amnt` y
 * `person_emp_length` frente a `loan_status`) y se ordena por **densidad de
 * valor ajustado**: interés ponderado por riesgo dividido entre el monto
 * solicitado. Después se recorre la lista tomando cada préstamo que todavía
 * quepa en el presupuesto.
 *
 * Es más rápido que la mochila 0/1 —O(n log n) por la ordenación—, pero no
 * garantiza el valor ajustado máximo: decide con una sola pasada y sin volver
 * atrás.
 */
export function optimizarCarteraGreedy(
  creditos: Credito[],
  presupuestoMaximo: number,
): CarteraOptima {
  if (!Number.isFinite(presupuestoMaximo) || presupuestoMaximo <= 0) {
    return { ...CARTERA_VACIA, creditosSeleccionados: [], detalles: [] };
  }

  const presupuestoCentavos = Math.round(presupuestoMaximo * ESCALA);
  const evaluaciones = evaluarCreditos(creditos);

  const items: ItemVoraz[] = creditos
    .flatMap((credito, orden) => {
      const evaluacion = evaluaciones.get(credito.id);
      if (!evaluacion) return [];

      const ganancia = credito.loanAmt * (credito.loanIntRate / 100);
      const gananciaAjustada = valorAjustadoPorRiesgo(
        ganancia,
        evaluacion.calidad,
      );
      const peso = Math.round(credito.loanAmt * ESCALA);

      return [
        {
          credito,
          orden,
          peso,
          ganancia,
          gananciaAjustada,
          densidad: credito.loanAmt > 0 ? gananciaAjustada / credito.loanAmt : 0,
          evaluacion,
        },
      ];
    })
    .filter(
      (item) =>
        Number.isFinite(item.peso) &&
        Number.isFinite(item.gananciaAjustada) &&
        item.peso > 0 &&
        item.ganancia > 0,
    );

  if (items.length === 0) {
    return { ...CARTERA_VACIA, creditosSeleccionados: [], detalles: [] };
  }

  items.sort(
    (a, b) =>
      b.densidad - a.densidad ||
      b.evaluacion.calidad - a.evaluacion.calidad ||
      b.ganancia - a.ganancia ||
      a.orden - b.orden,
  );

  const seleccionados: ItemVoraz[] = [];
  let presupuestoRestante = presupuestoCentavos;

  for (const item of items) {
    // Si no cabe, se prueba con el siguiente; no se detiene la búsqueda.
    if (item.peso > presupuestoRestante) continue;

    seleccionados.push(item);
    presupuestoRestante -= item.peso;
  }

  // La tabla muestra los préstamos en el mismo orden que el dataset.
  seleccionados.sort((a, b) => a.orden - b.orden);

  const detalles: DetalleCreditoSeleccionado[] = seleccionados.map((item) => ({
    credito: item.credito,
    evaluacion: item.evaluacion,
    ganancia: item.ganancia,
    gananciaAjustada: item.gananciaAjustada,
  }));

  const calidadPromedio =
    detalles.length === 0
      ? 0
      : detalles.reduce(
          (total, detalle) => total + detalle.evaluacion.calidad,
          0,
        ) / detalles.length;

  return {
    creditosSeleccionados: detalles.map((detalle) => detalle.credito),
    detalles,
    gananciaTotal: detalles.reduce(
      (total, detalle) => total + detalle.ganancia,
      0,
    ),
    gananciaAjustada: detalles.reduce(
      (total, detalle) => total + detalle.gananciaAjustada,
      0,
    ),
    presupuestoUsado: detalles.reduce(
      (total, detalle) => total + detalle.credito.loanAmt,
      0,
    ),
    calidadPromedio,
  };
}
