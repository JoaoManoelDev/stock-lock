import { useEffect, useLayoutEffect, useState } from "react"
import { flushSync } from "react-dom"
import { Moon, Sun } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)")
    function followSystem() {
      if (!localStorage.getItem("stocklock-theme")) setDark(system.matches)
    }
    system.addEventListener("change", followSystem)
    return () => system.removeEventListener("change", followSystem)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  function toggle() {
    localStorage.setItem("stocklock-theme", dark ? "light" : "dark")

    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDark(!dark)
      return
    }

    document.startViewTransition(() => flushSync(() => setDark(!dark)))
  }

  const label = dark ? "Ativar modo claro" : "Ativar modo escuro"
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="outline" size="icon" aria-label={label} onClick={toggle} />}
      >
        {dark ? <Sun /> : <Moon />}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
