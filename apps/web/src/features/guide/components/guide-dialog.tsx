import { lazy, Suspense } from "react"
import { BookOpenText } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import { Spinner } from "@workspace/ui/components/spinner"

const GuideScreen = lazy(() => import("../screens/guide-screen"))

export function GuideDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" aria-label="Guia interativo" />}>
        <BookOpenText data-icon="inline-start" />
        <span className="hidden sm:inline">Guia interativo</span>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="block h-[96dvh] w-[96vw] max-w-none overflow-hidden p-0 sm:max-w-[100rem] tablet:h-[93dvh] tablet:w-[94vw]"
      >
        <DialogTitle className="sr-only">Guia interativo do StockLock</DialogTitle>
        <DialogDescription className="sr-only">
          Explore o controle de estoque e a concorrência com exemplos que não alteram seus produtos.
        </DialogDescription>
        <Suspense fallback={<Spinner aria-label="Abrindo guia" className="absolute inset-0 m-auto size-7" />}>
          <GuideScreen />
        </Suspense>
      </DialogContent>
    </Dialog>
  )
}
