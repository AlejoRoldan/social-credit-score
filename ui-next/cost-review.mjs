import { amounts, terms } from "../backend/domain/demo-state.mjs";

// Escenario de estudio. Nunca autoriza una operación.
import {
  installmentAt,
  effectiveAnnual,
} from "../backend/domain/credit-math-state.mjs";
export { installmentAt, effectiveAnnual };
export function scenarios(annual) {
  return amounts.flatMap((amount) =>
    terms.map((weeks) => {
      const installment = Math.floor(installmentAt(amount, weeks, annual));
      return {
        amount,
        weeks,
        installment,
        totalCost: weeks * installment - amount,
        ea: effectiveAnnual(amount, Array(weeks).fill(installment)),
      };
    }),
  );
}
