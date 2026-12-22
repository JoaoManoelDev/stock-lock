export type StockMovement = {
  id: number
  productId: string
  type: "IN" | "OUT"
  quantity: number
  balanceBefore: number
  balanceAfter: number
  createdAt: string
}
