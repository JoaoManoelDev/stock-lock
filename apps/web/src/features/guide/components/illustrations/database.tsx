import { useId } from "react"

export function Database() {
  const id = useId()
  return (
    <svg aria-hidden="true" className="w-full drop-shadow-md" viewBox="0 0 200 184" fill="none">
      <defs>
        <linearGradient id={id + "-side"}>
          <stop stopColor="var(--chart-3)" />
          <stop offset=".13" stopColor="var(--chart-2)" />
          <stop offset=".45" stopColor="var(--chart-3)" />
          <stop offset=".82" stopColor="var(--chart-5)" />
          <stop offset="1" stopColor="var(--chart-4)" />
        </linearGradient>
        <linearGradient id={id + "-top"} x2=".6" y2="1">
          <stop stopColor="var(--primary-foreground)" />
          <stop offset=".6" stopColor="var(--chart-1)" />
          <stop offset="1" stopColor="var(--chart-2)" />
        </linearGradient>
        <g id={id + "-disk"}>
          <path d="M35 69V91C35 128 165 128 165 91V69" fill={"url(#" + id + "-side)"} stroke="var(--chart-1)" strokeWidth="1.5" />
          <ellipse cx="100" cy="69" rx="65" ry="26" fill={"url(#" + id + "-top)"} stroke="var(--primary-foreground)" strokeWidth="2" />
          <path d="M47 88L47.5 88.4M57 93L57.5 93.4" stroke="var(--primary-foreground)" strokeWidth="5" strokeLinecap="round" />
          <path d="M123 105Q138 103 149 97" stroke="var(--chart-5)" strokeWidth="4" strokeLinecap="round" />
        </g>
      </defs>
      <ellipse cx="100" cy="150" rx="79" ry="31" fill="var(--primary)" fillOpacity=".18" stroke="var(--chart-1)" strokeOpacity=".45" />
      <use href={"#" + id + "-disk"} y="55" />
      <use href={"#" + id + "-disk"} y="27.5" />
      <use href={"#" + id + "-disk"} />
      <ellipse cx="100" cy="69" rx="53" ry="19" stroke="var(--primary-foreground)" strokeOpacity=".55" strokeWidth="1.5" />
      <ellipse cx="100" cy="69" rx="42" ry="14" fill="var(--chart-3)" opacity=".6" />
    </svg>
  )
}
