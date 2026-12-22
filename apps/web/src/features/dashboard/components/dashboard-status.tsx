import { Button } from "@workspace/ui/components/button"
import { Empty, EmptyTitle } from "@workspace/ui/components/empty"
import { Spinner } from "@workspace/ui/components/spinner"
import type { useProducts } from "@/features/inventory/hooks/use-products"

type Props = {
  query: ReturnType<typeof useProducts>
}

export function DashboardStatus({ query }: Props) {
  if (query.isPending) {
    return (
      <Empty className="border">
        <EmptyTitle className="flex items-center gap-2"><Spinner /> Carregando estoque…</EmptyTitle>
      </Empty>
    )
  }

  if (!query.isError) return null

  const retry = (
    <Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}>
      Tentar novamente
    </Button>
  )

  if (query.isRefetchError) {
    return (
      <div role="alert" className="flex items-center justify-between gap-2 rounded-lg border p-3 text-sm">
        A consulta falhou. Os saldos exibidos podem estar desatualizados.
        {retry}
      </div>
    )
  }

  return (
    <Empty className="border">
      <EmptyTitle>Não foi possível carregar o estoque.</EmptyTitle>
      {retry}
    </Empty>
  )
}
