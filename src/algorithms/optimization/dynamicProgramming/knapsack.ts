import type { Credito } from "../../types";
import {
  evaluarCreditos,
  valorAjustadoPorRiesgo,
  type EvaluacionCredito,
} from "../creditQuality";
import type { CarteraOptima, DetalleCreditoSeleccionado } from "../types";

/** Factor para trabajar con centavos y evitar los decimales flotantes. */
const ESCALA = 100;

/** Máximo común divisor de dos enteros no negativos (algoritmo de Euclides). */
function mcd(a: number, b: number): number {
  let x = a;
  let y = b;

  while (y !== 0) {
    const resto = x % y;
    x = y;
    y = resto;
  }

  return x;
}

interface ItemMochila {
  credito: Credito;
  /** Peso del artículo: monto del préstamo en centavos, ya normalizado. */
  peso: number;
  /** Valor del artículo: interés ajustado por riesgo en centavos. */
  valor: number;
  /** Interés nominal: `loanAmt * (loanIntRate / 100)`. */
  ganancia: number;
  /** Interés ponderado por la calidad crediticia. */
  gananciaAjustada: number;
  /** Evaluación de riesgo y motivos del préstamo. */
  evaluacion: EvaluacionCredito;
  /** Posición original dentro del dataset, para conservar el orden. */
  orden: number;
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
 * Optimización de cartera con el problema de la mochila 0/1.
 *
 * Cada préstamo se puede tomar una sola vez (0/1). El peso sigue siendo el
 * monto solicitado, pero el valor ya no es solo el interés: se ajusta por la
 * calidad crediticia calculada a partir de la matriz de correlación.
 *
 * Variables que pesan en la decisión (correlación con `loan_status`):
 * `loan_percent_income` (+0.38), `loan_int_rate` (+0.34), `person_income`
 * (-0.14), `loan_amnt` (+0.11) y `person_emp_length` (-0.09). La calidad se
 * aplica con `valorAjustadoPorRiesgo`: el interés se multiplica por un factor
 * entre 0.25 y 1.00, de modo que dos préstamos con la misma ganancia nominal no
 * valen lo mismo si uno tiene un perfil claramente más riesgoso.
 *
 * Los montos se multiplican por 100 (centavos) y se redondean para trabajar
 * únicamente con enteros. Además, los pesos se dividen por su máximo común
 * divisor y la capacidad se reduce en la misma proporción: el resultado es
 * idéntico, pero la tabla DP recorre muchos menos estados.
 *
 * Complejidad: O(n · W) en tiempo y O(n · W) para la traza de reconstrucción,
 * donde `n` es el número de préstamos y `W` la capacidad normalizada.
 */
export function optimizarCartera(
  creditos: Credito[],
  presupuestoMaximo: number,
): CarteraOptima {
  if (!Number.isFinite(presupuestoMaximo) || presupuestoMaximo <= 0) {
    return CARTERA_VACIA;
  }

  const presupuestoCentavos = Math.max(
    0,
    Math.round(presupuestoMaximo * ESCALA),
  );

  const evaluaciones = evaluarCreditos(creditos);

  // Artículos válidos: monto positivo que quepa y valor positivo.
  const items: ItemMochila[] = creditos
    .flatMap((credito, orden) => {
      const evaluacion = evaluaciones.get(credito.id);
      if (!evaluacion) return [];

      const ganancia = credito.loanAmt * (credito.loanIntRate / 100);
      const gananciaAjustada = valorAjustadoPorRiesgo(
        ganancia,
        evaluacion.calidad,
      );

      return [
        {
          credito,
          orden,
          evaluacion,
          ganancia,
          gananciaAjustada,
          peso: Math.round(credito.loanAmt * ESCALA),
          valor: Math.round(gananciaAjustada * ESCALA),
        },
      ];
    })
    .filter(
      (item) =>
        Number.isFinite(item.peso) &&
        Number.isFinite(item.valor) &&
        item.peso > 0 &&
        item.peso <= presupuestoCentavos &&
        item.valor > 0,
    );

  if (items.length === 0) {
    return CARTERA_VACIA;
  }

  const divisor = items.reduce((acc, item) => mcd(acc, item.peso), 0) || 1;

  const pesos = items.map((item) => item.peso / divisor);
  const valores = items.map((item) => item.valor);
  const totalPesos = pesos.reduce((acc, peso) => acc + peso, 0);

  // Si el presupuesto alcanza para todo, no hace falta llenar la tabla.
  const capacidad = Math.min(
    Math.floor(presupuestoCentavos / divisor),
    totalPesos,
  );

  if (capacidad === totalPesos) {
    return construirResultado(items);
  }

  // Tabla DP unidimensional: dp[c] = mejor valor ajustado con capacidad c.
  const anchoFila = capacidad + 1;
  const dp = new Float64Array(anchoFila);

  // Traza de decisiones para reconstruir la cartera sin ambigüedad.
  // Se guarda un bit por cada par (préstamo, capacidad) para no multiplicar
  // el uso de memoria cuando el presupuesto es grande.
  const totalDecisiones = items.length * anchoFila;
  const decisiones = new Uint8Array(Math.ceil(totalDecisiones / 8));

  for (let i = 0; i < items.length; i++) {
    const peso = pesos[i];
    const valor = valores[i];
    const fila = i * anchoFila;

    // Se recorre de mayor a menor capacidad para que cada préstamo se use
    // como máximo una vez.
    for (let c = capacidad; c >= peso; c--) {
      const candidato = dp[c - peso] + valor;

      if (candidato > dp[c]) {
        dp[c] = candidato;
        const posicion = fila + c;
        decisiones[Math.floor(posicion / 8)] |= 1 << posicion % 8;
      }
    }
  }

  // Reconstrucción hacia atrás: se decide préstamo por préstamo.
  const seleccionados = new Set<number>();
  let capacidadRestante = capacidad;

  for (let i = items.length - 1; i >= 0 && capacidadRestante > 0; i--) {
    const posicion = i * anchoFila + capacidadRestante;
    const tomado =
      (decisiones[Math.floor(posicion / 8)] & (1 << posicion % 8)) !== 0;

    if (tomado) {
      seleccionados.add(i);
      capacidadRestante -= pesos[i];
    }
  }

  return construirResultado(
    items.filter((_, index) => seleccionados.has(index)),
  );
}

/** Calcula los totales visibles a partir de los préstamos elegidos. */
function construirResultado(items: ItemMochila[]): CarteraOptima {
  const elegidos = [...items].sort((a, b) => a.orden - b.orden);

  const detalles: DetalleCreditoSeleccionado[] = elegidos.map((item) => ({
    credito: item.credito,
    evaluacion: item.evaluacion,
    ganancia: item.ganancia,
    gananciaAjustada: item.gananciaAjustada,
  }));

  const gananciaTotal = detalles.reduce(
    (total, detalle) => total + detalle.ganancia,
    0,
  );

  const gananciaAjustada = detalles.reduce(
    (total, detalle) => total + detalle.gananciaAjustada,
    0,
  );

  const presupuestoUsado = detalles.reduce(
    (total, detalle) => total + detalle.credito.loanAmt,
    0,
  );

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
    gananciaTotal,
    gananciaAjustada,
    presupuestoUsado,
    calidadPromedio,
  };
}
