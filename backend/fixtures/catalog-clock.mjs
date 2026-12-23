// Reloj exclusivo de pruebas. La aplicación usa la fecha de Bogotá.
export const testInstant = Date.parse("2026-12-17T12:00:00-05:00");
export function useCatalogDate(t) {
  t.mock.timers.enable({ apis: ["Date"], now: testInstant });
}
