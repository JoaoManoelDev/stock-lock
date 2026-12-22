export function Parcel({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 86 90" strokeLinejoin="round">
      <path d="M3 21L43 2L83 21V67L43 88L3 67Z" fill="var(--secondary)" stroke="var(--chart-2)" strokeWidth="2" />
      <path d="M43 42L83 21V67L43 88Z" fill="var(--chart-1)" />
      <path d="M3 21L43 2L83 21L43 42Z" fill="var(--primary-foreground)" />
      <path d="M18 14L29 9L69 28V45L64 44L58 50V34Z" fill="var(--chart-5)" />
      <path d="M18 14L29 9L69 28L58 34Z" fill="var(--chart-2)" />
      <path d="M3 21L43 42V88M43 42L83 21" stroke="var(--primary-foreground)" fill="none" strokeWidth="2" />
      <path d="M12 50L27 58V70L12 62Z" fill="var(--primary-foreground)" />
      <path d="M15 55l9 5M15 58l6 3" stroke="var(--chart-5)" strokeWidth="1.8" />
    </svg>
  )
}
