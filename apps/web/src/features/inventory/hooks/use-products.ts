import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { listProducts } from "../services/inventory"

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: listProducts,
    refetchInterval: 30000,
  })
}

export function useInventoryMutation<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const client = useQueryClient()
  return useMutation({
    mutationKey: ["inventory"],
    mutationFn,
    onSettled: () => client.invalidateQueries({ queryKey: ["products"] }),
  })
}
