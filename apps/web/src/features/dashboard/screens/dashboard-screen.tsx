import { useSimulation } from "@/features/configure-simulation/hooks/use-simulation"
import { ConfigureSimulationScreen } from "@/features/configure-simulation/screens/configure-simulation-screen"
import { useProducts } from "@/features/inventory/hooks/use-products"
import { InventoryScreen } from "@/features/inventory/screens/inventory-screen"
import { LogsScreen } from "@/features/logs/screens/logs-screen"
import { DashboardHeader } from "../components/dashboard-header"
import { DashboardStatus } from "../components/dashboard-status"

export function DashboardScreen() {
  const query = useProducts()
  const products = query.data
  const { config, result, running, ...actions } = useSimulation(products ?? [])

  return (
    <>
      <DashboardHeader status={query.status} />
      <main
        className={products
          ? "mx-auto grid max-w-page grid-cols-1 gap-3 p-3 max-2xs:px-2 tablet:gap-4 tablet:p-4 desktop:p-6 desktop:pt-5"
          : "mx-auto max-w-page p-6"}
      >
        <DashboardStatus query={query} />
        {products && (
          <>
            <div className="grid grid-cols-1 gap-3 tablet:gap-4 desktop:grid-cols-[minmax(0,39fr)_minmax(0,61fr)]">
              <ConfigureSimulationScreen
                products={products}
                config={config}
                running={running}
                hasResult={!!result}
                onChange={actions.setConfig}
                onSelect={actions.selectProduct}
                onRestore={actions.restoreConfig}
                onRun={actions.runSimulation}
              />
              <InventoryScreen
                products={products}
                selected={config.productId}
                running={running}
                onSelect={actions.selectProduct}
              />
            </div>
            <LogsScreen
              key={result?.events[0]?.time}
              result={result}
              running={running}
              onClear={actions.clearResult}
            />
          </>
        )}
      </main>
    </>
  )
}
