export function Keyboard() {
  return (
    <svg aria-hidden="true" className="w-full max-w-40 -rotate-12 drop-shadow-md" viewBox="0 0 160 86">
      <rect x="3" y="13" width="154" height="70" rx="9" fill="var(--chart-4)" />
      <rect x="3" y="5" width="154" height="70" rx="9" fill="var(--chart-1)" />
      <rect x="8" y="10" width="144" height="60" rx="5" fill="var(--chart-5)" />
      {Array.from({ length: 48 }, (_, i) => (
        <rect key={i} x={11 + (i % 12) * 11.7} y={13 + Math.floor(i / 12) * 11.4}
          width="9.5" height="9" rx="2" fill={i === 0 ? "var(--chart-2)" : i % 12 === 11 ? "var(--chart-1)" : "var(--primary-foreground)"} />
      ))}
      <path d="M16 63h15m9 0h6m10 0h50m10 0h9m10 0h9" stroke="var(--chart-1)" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}
