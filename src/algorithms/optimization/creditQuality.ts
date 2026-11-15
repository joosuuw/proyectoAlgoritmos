import type { Credito } from "../types";

/**
 * Modelo de calidad crediticia derivado de la matriz de correlación del
 * dataset. `loan_status` es la variable objetivo (1 = el préstamo cayó en
 * impago) y no se usa directamente para puntuar: solo sus correlaciones con
 * las demás variables numéricas determinan qué factores pesan en la decisión.
 */

/** Variable objetivo del análisis de correlación. */
export const VARIABLE_OBJETIVO = "loan_status";

/**
 * Correlaciones con `loan_status` menores a este umbral se consideran ruido y
 * no entran en la puntuación (por ejemplo, edad e historial crediticio).
 */
export const UMBRAL_CORRELACION = 0.05;

/**
 * Piso del factor de valor ajustado. Un préstamo con la peor calidad conserva
 * el 25 % de su ganancia nominal; uno con la mejor calidad conserva el 100 %.
 */
export const PISO_VALOR_AJUSTADO = 0.25;

export type VariableDecisionId =
  | "loanPercentIncome"
  | "loanIntRate"
  | "personIncome"
  | "loanAmt"
  | "personEmpLength";

type VariableNumerica =
  | "personAge"
  | "personIncome"
  | "personEmpLength"
  | "loanAmt"
  | "loanIntRate"
  | "loanStatus"
  | "loanPercentIncome"
  | "cbPersonCredHistLength";

export interface VariableMatriz {
  /** Campo equivalente en `Credito`. */
  key: VariableNumerica;
  /** Nombre técnico tal como aparece en el dataset y en la matriz. */
  nombre: string;
  /** Nombre legible para la interfaz. */
  etiqueta: string;
}

/** Orden exacto de la matriz de correlación (8 variables numéricas). */
export const VARIABLES_MATRIZ: VariableMatriz[] = [
  { key: "personAge", nombre: "person_age", etiqueta: "Edad" },
  { key: "personIncome", nombre: "person_income", etiqueta: "Ingreso anual" },
  {
    key: "personEmpLength",
    nombre: "person_emp_length",
    etiqueta: "Antigüedad laboral",
  },
  { key: "loanAmt", nombre: "loan_amnt", etiqueta: "Monto del préstamo" },
  { key: "loanIntRate", nombre: "loan_int_rate", etiqueta: "Tasa de interés" },
  { key: "loanStatus", nombre: "loan_status", etiqueta: "Estado (impago)" },
  {
    key: "loanPercentIncome",
    nombre: "loan_percent_income",
    etiqueta: "Préstamo / ingreso",
  },
  {
    key: "cbPersonCredHistLength",
    nombre: "cb_person_cred_hist_length",
    etiqueta: "Historial crediticio",
  },
];

/**
 * Matriz de correlación de Pearson (filas y columnas en el orden de
 * `VARIABLES_MATRIZ`). Es simétrica y con diagonal 1.00.
 */
export const MATRIZ_CORRELACION: number[][] = [
  [1.0, 0.17, 0.17, 0.05, 0.01, -0.02, -0.04, 0.86],
  [0.17, 1.0, 0.14, 0.27, 0.0, -0.14, -0.25, 0.12],
  [0.17, 0.14, 1.0, 0.11, -0.06, -0.09, -0.06, 0.15],
  [0.05, 0.27, 0.11, 1.0, 0.15, 0.11, 0.57, 0.04],
  [0.01, 0.0, -0.06, 0.15, 1.0, 0.34, 0.12, 0.02],
  [-0.02, -0.14, -0.09, 0.11, 0.34, 1.0, 0.38, -0.02],
  [-0.04, -0.25, -0.06, 0.57, 0.12, 0.38, 1.0, -0.03],
  [0.86, 0.12, 0.15, 0.04, 0.02, -0.02, -0.03, 1.0],
];

export interface VariableDecision {
  id: VariableDecisionId;
  nombre: string;
  etiqueta: string;
  /** Correlación de Pearson con `loan_status`. */
  correlacion: number;
  /**
   * `riesgo`: valores altos aumentan el impago.
   * `proteccion`: valores altos reducen el impago.
   */
  direccion: "riesgo" | "proteccion";
  /** Peso normalizado dentro del índice (suma 1). */
  peso: number;
  /** Explicación breve para la interfaz. */
  descripcion: string;
}

const DEFINICIONES_DECISION: Omit<VariableDecision, "peso">[] = [
  {
    id: "loanPercentIncome",
    nombre: "loan_percent_income",
    etiqueta: "Préstamo / ingreso",
    correlacion: 0.38,
    direccion: "riesgo",
    descripcion:
      "La carga más fuerte: cuanto mayor es la cuota frente al ingreso, más sube el riesgo de impago.",
  },
  {
    id: "loanIntRate",
    nombre: "loan_int_rate",
    etiqueta: "Tasa de interés",
    correlacion: 0.34,
    direccion: "riesgo",
    descripcion:
      "Una tasa alta suele acompañar a perfiles más riesgosos y encarece la deuda.",
  },
  {
    id: "personIncome",
    nombre: "person_income",
    etiqueta: "Ingreso anual",
    correlacion: -0.14,
    direccion: "proteccion",
    descripcion:
      "Mayor ingreso implica más capacidad de pago y menor probabilidad de impago.",
  },
  {
    id: "loanAmt",
    nombre: "loan_amnt",
    etiqueta: "Monto del préstamo",
    correlacion: 0.11,
    direccion: "riesgo",
    descripcion:
      "Montos más grandes concentran más exposición y se asocian levemente con el impago.",
  },
  {
    id: "personEmpLength",
    nombre: "person_emp_length",
    etiqueta: "Antigüedad laboral",
    correlacion: -0.09,
    direccion: "proteccion",
    descripcion:
      "Más años de empleo sugieren ingresos estables y reducen el riesgo.",
  },
];

const SUMA_CORRELACIONES = DEFINICIONES_DECISION.reduce(
  (total, variable) => total + Math.abs(variable.correlacion),
  0,
);

/** Variables que superan el umbral, con su peso normalizado. */
export const VARIABLES_DECISION: VariableDecision[] =
  DEFINICIONES_DECISION.map((variable) => ({
    ...variable,
    peso: Math.abs(variable.correlacion) / SUMA_CORRELACIONES,
  }));

export interface FactorEvaluacion {
  id: VariableDecisionId;
  nombre: string;
  etiqueta: string;
  /** Valor del campo en el préstamo. */
  valor: number;
  /** Percentil del valor dentro del dataset (0 = mínimo, 1 = máximo). */
  percentil: number;
  correlacion: number;
  peso: number;
  /** Contribución al índice de riesgo (0 a 1). */
  aporteRiesgo: number;
  /** `true` si el factor juega a favor del pago del préstamo. */
  favorable: boolean;
  /** El dato venía vacío o en cero y se trató como neutral. */
  neutralizado: boolean;
}

export interface EvaluacionCredito {
  /** Índice de riesgo normalizado: 0 = mejor perfil, 1 = peor perfil. */
  riesgo: number;
  /** Calidad crediticia: `1 - riesgo`. */
  calidad: number;
  factores: FactorEvaluacion[];
  /** Motivos legibles que explican la puntuación del préstamo. */
  motivos: string[];
}

interface EstadisticaVariable {
  ordenados: number[];
  mediana: number;
}

type Estadisticas = Record<VariableDecisionId, EstadisticaVariable>;

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const porcentaje = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

function mediana(valores: number[]): number {
  if (valores.length === 0) return 0;

  const medio = Math.floor(valores.length / 2);
  return valores.length % 2 === 0
    ? (valores[medio - 1] + valores[medio]) / 2
    : valores[medio];
}

function limiteInferior(valores: number[], objetivo: number): number {
  let bajo = 0;
  let alto = valores.length;

  while (bajo < alto) {
    const medio = Math.floor((bajo + alto) / 2);
    if (valores[medio] < objetivo) bajo = medio + 1;
    else alto = medio;
  }

  return bajo;
}

function limiteSuperior(valores: number[], objetivo: number): number {
  let bajo = 0;
  let alto = valores.length;

  while (bajo < alto) {
    const medio = Math.floor((bajo + alto) / 2);
    if (valores[medio] <= objetivo) bajo = medio + 1;
    else alto = medio;
  }

  return bajo;
}

/** Percentil promedio (0 a 1), con soporte para valores repetidos. */
function percentilDe(valores: number[], objetivo: number): number {
  if (valores.length <= 1) return 0.5;

  const inicio = limiteInferior(valores, objetivo);
  const fin = limiteSuperior(valores, objetivo);
  const posicion = (inicio + fin - 1) / 2;

  return Math.min(1, Math.max(0, posicion / (valores.length - 1)));
}

/** Algunos datos faltantes del CSV llegan como 0; se tratan como neutrales. */
function esDatoNeutral(id: VariableDecisionId, valor: number): boolean {
  if (!Number.isFinite(valor)) return true;
  if (id === "loanIntRate" && valor <= 0) return true;
  if (id === "personEmpLength" && valor <= 0) return true;
  if (id === "loanPercentIncome" && valor <= 0) return true;
  return false;
}

function construirEstadisticas(creditos: Credito[]): Estadisticas {
  const estadisticas = {} as Estadisticas;

  for (const variable of VARIABLES_DECISION) {
    const ordenados = creditos
      .map((credito) => credito[variable.id])
      .filter((valor) => Number.isFinite(valor) && valor > 0)
      .sort((a, b) => a - b);

    estadisticas[variable.id] = {
      ordenados,
      mediana: mediana(ordenados),
    };
  }

  return estadisticas;
}

function describirFactor(
  factor: FactorEvaluacion,
  estadistica: EstadisticaVariable,
): string {
  const percentil = Math.round(factor.percentil * 100);

  if (factor.neutralizado) {
    const motivo =
      factor.id === "loanIntRate"
        ? "no tiene tasa registrada"
        : factor.id === "personEmpLength"
          ? "no tiene antigüedad laboral registrada"
          : "no tiene carga registrada";
    return `${factor.etiqueta}: ${motivo}; se usa un valor neutral para no penalizar el préstamo (r=${factor.correlacion.toFixed(2)}).`;
  }

  switch (factor.id) {
    case "loanPercentIncome": {
      const carga = porcentaje.format(factor.valor * 100);
      return factor.favorable
        ? `Carga financiera baja: el préstamo representa ${carga} % del ingreso (percentil ${percentil}; r=+0.38).`
        : `Carga financiera alta: el préstamo representa ${carga} % del ingreso (percentil ${percentil}; r=+0.38).`;
    }
    case "loanIntRate":
      return factor.favorable
        ? `Tasa de ${decimal.format(factor.valor)} %, por debajo de la mediana de ${decimal.format(estadistica.mediana)} % (percentil ${percentil}; r=+0.34).`
        : `Tasa de ${decimal.format(factor.valor)} %, por encima de la mediana de ${decimal.format(estadistica.mediana)} % (percentil ${percentil}; r=+0.34).`;
    case "personIncome":
      return factor.favorable
        ? `Ingreso anual de ${usd.format(factor.valor)} (percentil ${percentil}): mayor capacidad de pago (r=-0.14).`
        : `Ingreso anual de ${usd.format(factor.valor)} (percentil ${percentil}): capacidad de pago limitada (r=-0.14).`;
    case "loanAmt":
      return factor.favorable
        ? `Monto moderado de ${usd.format(factor.valor)} (percentil ${percentil}) frente al resto de solicitudes (r=+0.11).`
        : `Monto elevado de ${usd.format(factor.valor)} (percentil ${percentil}) frente al resto de solicitudes (r=+0.11).`;
    case "personEmpLength":
      return factor.favorable
        ? `Estabilidad laboral de ${porcentaje.format(factor.valor)} años (percentil ${percentil}; r=-0.09).`
        : `Antigüedad laboral corta: ${porcentaje.format(factor.valor)} años (percentil ${percentil}; r=-0.09).`;
  }
}

/**
 * Puntúa todos los préstamos con el mismo modelo y las mismas referencias
 * (percentiles del dataset). Devuelve un mapa por `id` de préstamo.
 */
export function evaluarCreditos(
  creditos: Credito[],
): Map<number, EvaluacionCredito> {
  const estadisticas = construirEstadisticas(creditos);
  const evaluaciones = new Map<number, EvaluacionCredito>();

  for (const credito of creditos) {
    const factores: FactorEvaluacion[] = VARIABLES_DECISION.map((variable) => {
      const valor = credito[variable.id];
      const neutralizado = esDatoNeutral(variable.id, valor);
      const percentil = neutralizado
        ? 0.5
        : percentilDe(estadisticas[variable.id].ordenados, valor);
      const riesgoVariable =
        variable.direccion === "riesgo" ? percentil : 1 - percentil;
      const factor: FactorEvaluacion = {
        id: variable.id,
        nombre: variable.nombre,
        etiqueta: variable.etiqueta,
        valor,
        percentil,
        correlacion: variable.correlacion,
        peso: variable.peso,
        aporteRiesgo: variable.peso * riesgoVariable,
        favorable: riesgoVariable < 0.5,
        neutralizado,
      };

      return factor;
    });

    const riesgo = factores.reduce(
      (total, factor) => total + factor.aporteRiesgo,
      0,
    );

    // Solo los factores que juegan a favor justifican la elección; si la
    // calidad es baja se agrega el principal punto de atención.
    const ordenados = [...factores].sort(
      (a, b) => a.aporteRiesgo - b.aporteRiesgo || a.peso - b.peso,
    );
    const favorables = ordenados
      .filter((factor) => factor.favorable && !factor.neutralizado)
      .slice(0, 3)
      .map((factor) => describirFactor(factor, estadisticas[factor.id]));

    const motivos =
      favorables.length > 0
        ? favorables
        : [
            "No destaca en las variables de riesgo; entra en la cartera por su aporte financiero dentro del presupuesto.",
          ];

    const peorFactor = ordenados[ordenados.length - 1];
    const calidad = 1 - riesgo;

    if (calidad < 0.5 && peorFactor && !peorFactor.favorable) {
      motivos.push(
        `Punto de atención: ${describirFactor(
          peorFactor,
          estadisticas[peorFactor.id],
        )}`,
      );
    }

    evaluaciones.set(credito.id, {
      riesgo,
      calidad,
      factores,
      motivos,
    });
  }

  return evaluaciones;
}

/** Aplica la calidad al interés nominal para obtener el valor de la mochila. */
export function valorAjustadoPorRiesgo(
  ganancia: number,
  calidad: number,
): number {
  const factor = PISO_VALOR_AJUSTADO + (1 - PISO_VALOR_AJUSTADO) * calidad;
  return ganancia * factor;
}
