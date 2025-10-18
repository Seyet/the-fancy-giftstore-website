export function formatNaira(priceInKobo: number): string {
  return `₦${(priceInKobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
