export const stockLabels = {
  available: "Disponível",
  low: "Estoque baixo",
  empty: "Esgotado",
}

export function stockStatus(stock: number) {
  if (stock === 0) return "empty"
  return stock <= 5 ? "low" : "available"
}
