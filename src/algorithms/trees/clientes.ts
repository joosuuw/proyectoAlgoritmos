import type { Credito } from "../types";
import type { Cliente } from "./types";

/** Convierte cada préstamo del CSV en un registro de cliente indexable. */
export function buildClientes(creditos: readonly Credito[]): Cliente[] {
  return creditos.map((credito) => ({
    id: credito.id,
    nombre: `Cliente ${String(credito.id).padStart(4, "0")}`,
    credito,
  }));
}

export interface ClienteDemoInput {
  id: number;
  ingreso: number;
  monto: number;
  historial: number;
}

/** Crea un cliente de prueba con los campos que puede usar el índice. */
export function crearClienteDemo(input: ClienteDemoInput): Cliente {
  const ingreso = input.ingreso > 0 ? input.ingreso : 0;
  const credito: Credito = {
    id: input.id,
    personAge: 30,
    personIncome: ingreso,
    personHomeOwnership: "RENT",
    personEmpLength: 5,
    loanIntent: "PERSONAL",
    loanGrade: "B",
    loanAmt: input.monto,
    loanIntRate: 10,
    loanStatus: 0,
    loanPercentIncome: ingreso > 0 ? input.monto / ingreso : 0,
    cbPersonDefaultOnFile: "N",
    cbPersonCredHistLength: input.historial,
  };

  return {
    id: input.id,
    nombre: `Cliente ${String(input.id).padStart(4, "0")}`,
    credito,
  };
}
