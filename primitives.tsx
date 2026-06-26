import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function XpBar({
  value,
  max,
  className,
  showLabel = false,
}: {
  value: number
  max: number
  className?: string
  showLabel?: boolean
}) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div className={cn("space-y-1", className)}>
      <div className="relative h-4 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-primary transition-[width] duration-700 ease-out"
          style={{ width: `${pct}%` }}
        >
          <div className="absolute inset-x-0 top-0.5 mx-1 h-1 rounded-full bg-primary-foreground/40" />
        </div>
      </div>
      {showLabel && (
        <div className="flex justify-between text-xs font-semibold text-muted-foreground">
          <span>{value.toLocaleString()} XP</span>
          <span>{max.toLocaleString()} XP</span>
        </div>
      )}
    </div>
  )
}

export function ProgressRing({
  value,
  size = 72,
  stroke = 8,
  className,
  trackClassName = "text-muted",
  barClassName = "text-primary",
  children,
}: {
  value: number
  size?: number
  stroke?: number
  className?: string
  trackClassName?: string
  barClassName?: string
  children?: ReactNode
}) {
  const radius = (size - stroke) / 2
  const circ = 2 * Math.PI * radius
  const offset = circ - (Math.min(100, value) / 100) * circ
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className={trackClassName}
          stroke="currentColor"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", barClassName)}
          stroke="currentColor"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-display text-lg font-extrabold text-foreground">{children}</h2>
      {action}
    </div>
  )
}

export function Card({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn("rounded-3xl border border-border bg-card p-4 shadow-sm", className)}>
      {children}
    </div>
  )
}