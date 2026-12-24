/** Aparte del motor para que las páginas que solo muestran precios no carguen la validación. */
export function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
