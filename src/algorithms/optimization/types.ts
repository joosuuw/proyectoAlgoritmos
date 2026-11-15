import type { Credito } from "../types";
import type { EvaluacionCredito } from "./creditQuality";

/** Préstamo elegido junto con la explicación de por qué entró en la cartera. */
export interface DetalleCreditoSeleccionado {
  credito: Credito;
  evaluacion: EvaluacionCredito;
  /** Intereses nominales que generaría el préstamo (USD). */
  ganancia: number;
  /** Intereses ponderados por la calidad crediticia (USD). */
  gananciaAjustada: number;
}

/** Resultado de la selección de cartera con la mochila 0/1 o el voraz. */
export interface CarteraOptima {
  /** Préstamos elegidos por el algoritmo, en el orden original del dataset. */
  creditosSeleccionados: Credito[];
  /** Misma selección con la evaluación de riesgo y los motivos. */
  detalles: DetalleCreditoSeleccionado[];
  /** Suma de los intereses nominales de los préstamos elegidos (USD). */
  gananciaTotal: number;
  /** Suma del valor ajustado por riesgo que maximiza el algoritmo (USD). */
  gananciaAjustada: number;
  /** Suma de los montos de los préstamos elegidos (USD). */
  presupuestoUsado: number;
  /** Calidad crediticia promedio de la cartera (0 a 1). */
  calidadPromedio: number;
}
