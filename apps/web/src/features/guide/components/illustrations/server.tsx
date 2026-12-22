import { useId } from "react"

export function Server() {
  const id = useId()
  return (
    <svg aria-hidden="true" className="w-full drop-shadow-md" viewBox="0 0 200 184" fill="none">
      <defs>
        <linearGradient id={id + "-top"} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="var(--primary-foreground)" />
          <stop offset=".5" stopColor="var(--chart-1)" />
          <stop offset="1" stopColor="var(--chart-2)" />
        </linearGradient>
        <linearGradient id={id + "-front"} x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="var(--chart-2)" />
          <stop offset=".1" stopColor="var(--chart-3)" />
          <stop offset="1" stopColor="var(--chart-4)" />
        </linearGradient>
        <linearGradient id={id + "-side"} x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="var(--chart-5)" />
          <stop offset=".88" stopColor="var(--chart-4)" />
          <stop offset="1" stopColor="var(--chart-3)" />
        </linearGradient>
        <g id={id + "-unit"}>
          <path d="M18 47V65Q18 70 25 74L91 108Q100 113 109 108L175 74Q182 70 182 65V47" fill={"url(#" + id + "-side)"} stroke="var(--chart-1)" />
          <path d="M18 47V65Q18 70 25 74L91 108Q96 111 100 110V85Z" fill={"url(#" + id + "-front)"} />
          <path d="M25 41L91 7Q100 2 109 7L175 41Q189 48 175 55L109 89Q100 94 91 89L25 55Q11 48 25 41Z" fill={"url(#" + id + "-top)"} stroke="var(--primary-foreground)" strokeWidth="1.6" />
          <path d="M33 68l25 13" stroke="var(--chart-5)" strokeWidth="5" strokeLinecap="round" />
          <path d="M33 68l14 7" stroke="var(--primary-foreground)" strokeWidth="3" strokeLinecap="round" />
          <path d="M76 90l.5.3m7 3.6l.5.3" stroke="var(--primary-foreground)" strokeLinecap="round" strokeWidth="4" />
          <path d="M120 93l30-15M120 98l30-15" stroke="var(--chart-5)" strokeLinecap="round" strokeWidth="2.7" />
          <circle cx="166" cy="75" r="3.1" fill="var(--chart-1)" />
        </g>
      </defs>
      <path d="M12 126L93 83Q100 80 107 83L188 126Q199 132 188 138L107 179Q100 182 93 179L12 138Q1 132 12 126" stroke="var(--chart-2)" strokeOpacity=".35" fill="var(--primary)" fillOpacity=".18" />
      <use href={"#" + id + "-unit"} y="63" />
      <use href={"#" + id + "-unit"} y="34" />
      <use href={"#" + id + "-unit"} y="5" />
      <path d="M87 39L62 51L87 64M113 39L138 51L113 64M105 34L95 69" stroke="var(--chart-5)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
    </svg>
  )
}
