"use client"

import { Home, BookOpen, Trophy, User } from "lucide-react"
import { cn } from "@/lib/utils"

export type TabKey = "home" | "study" | "league" | "profile"

const TABS: { key: TabKey; label: string; icon: typeof Home }[] = [
  { key: "home", label: "Home", icon: Home },
  { key: "study", label: "Study", icon: BookOpen },
  { key: "league", label: "League", icon: Trophy },
  { key: "profile", label: "Profile", icon: User },
]

export function BottomNav({
  active,
  onChange,
}: {
  active: TabKey
  onChange: (tab: TabKey) => void
}) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-border bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-sm"
    >
      <ul className="flex items-center justify-around">
        {TABS.map(({ key, label, icon: Icon }) => {
          const isActive = key === active
          return (
            <li key={key} className="flex-1">
              <button
                type="button"
                onClick={() => onChange(key)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group flex w-full flex-col items-center gap-1 rounded-2xl px-2 py-1.5 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-12 items-center justify-center rounded-2xl transition-all",
                    isActive ? "bg-primary/15" : "bg-transparent",
                  )}
                >
                  <Icon
                    className={cn("h-5 w-5 transition-transform", isActive && "scale-110")}
                    strokeWidth={isActive ? 2.6 : 2.2}
                  />
                </span>
                <span className={cn("text-[11px] font-bold", isActive && "text-primary")}>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
