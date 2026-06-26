"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { ChevronUp, Crown, Medal, Timer, Trophy } from "lucide-react"
import { Card } from "./primitives"
import { LEADERBOARD, LEAGUES } from "@/lib/study-league-data"
import { cn } from "@/lib/utils"

function useWeeklyCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const target = useMemo(() => {
    const d = new Date(now)
    const day = d.getDay()
    const daysUntilSunday = (7 - day) % 7 || 7
    const end = new Date(d)
    end.setDate(d.getDate() + daysUntilSunday)
    end.setHours(0, 0, 0, 0)
    return end.getTime()
  }, [now])
  const diff = Math.max(0, target - now)
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const mins = Math.floor((diff % 3600000) / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  return { days, hours, mins, secs }
}

const RANK_STYLES = ["text-gold bg-gold/15", "text-silver bg-silver/20", "text-bronze bg-bronze/15"]

export function LeaguePage({ youWeeklyXp }: { youWeeklyXp: number }) {
  const { days, hours, mins, secs } = useWeeklyCountdown()

  const ranked = useMemo(() => {
    const rows = LEADERBOARD.map((e) => (e.isYou ? { ...e, weeklyXp: youWeeklyXp } : e))
    return rows.sort((a, b) => b.weeklyXp - a.weeklyXp)
  }, [youWeeklyXp])

  const leader = ranked[0]

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground">League</h1>
          <p className="text-sm font-semibold text-muted-foreground">Compete with classmates this week</p>
        </div>
        <Trophy className="h-8 w-8 text-gold" />
      </header>

      {/* Tiers */}
      <div className="grid grid-cols-4 gap-2">
        {LEAGUES.map((l) => (
          <div
            key={l.key}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-2xl border-2 bg-card px-1 py-3 text-center transition-all",
              l.active ? "border-gold shadow-sm" : "border-border opacity-70",
            )}
          >
            <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", l.color)}>
              <Medal className="h-6 w-6" fill="currentColor" />
            </span>
            <span className={cn("text-[11px] font-extrabold", l.active ? "text-foreground" : "text-muted-foreground")}>
              {l.name}
            </span>
            {l.active && <span className="rounded-full bg-gold/15 px-1.5 text-[9px] font-bold text-gold">YOU</span>}
          </div>
        ))}
      </div>

      {/* Countdown */}
      <Card className="flex items-center justify-between bg-secondary/10">
        <div className="flex items-center gap-2">
          <Timer className="h-5 w-5 text-secondary" />
          <span className="text-sm font-bold text-foreground">Weekly reset in</span>
        </div>
        <div className="flex items-center gap-1.5">
          {[
            { v: days, l: "d" },
            { v: hours, l: "h" },
            { v: mins, l: "m" },
            { v: secs, l: "s" },
          ].map((t) => (
            <div key={t.l} className="flex min-w-9 flex-col items-center rounded-xl bg-card px-1.5 py-1">
              <span className="font-display text-base font-extrabold tabular-nums text-foreground">
                {t.v.toString().padStart(2, "0")}
              </span>
              <span className="text-[9px] font-bold uppercase text-muted-foreground">{t.l}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Champion spotlight */}
      <Card className="relative overflow-hidden bg-gold/15">
        <div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-gold/20" />
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <Crown className="absolute -top-4 left-1/2 z-10 h-7 w-7 -translate-x-1/2 text-gold" fill="currentColor" />
            <div className="overflow-hidden rounded-full border-4 border-gold">
              <Image
                src={leader.avatar || "/placeholder.svg"}
                alt={leader.name}
                width={68}
                height={68}
                className="h-16 w-16 object-cover"
              />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-gold">Weekly Champion</p>
            <p className="font-display text-xl font-extrabold text-foreground">{leader.name}</p>
            <p className="text-sm font-bold text-muted-foreground">
              Level {leader.level} &middot; {leader.weeklyXp.toLocaleString()} XP
            </p>
          </div>
        </div>
      </Card>

      {/* Leaderboard */}
      <section>
        <h2 className="mb-3 font-display text-lg font-extrabold text-foreground">Weekly Leaderboard</h2>
        <div className="space-y-2.5">
          {ranked.map((entry, i) => {
            const rank = i + 1
            const promoted = rank <= 3
            return (
              <div
                key={entry.id}
                className={cn(
                  "flex items-center gap-3 rounded-3xl border-2 bg-card p-3 transition-all",
                  entry.isYou ? "border-primary shadow-sm" : "border-transparent",
                  rank === 1 && "ring-2 ring-gold/40",
                )}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold",
                    promoted ? RANK_STYLES[rank - 1] : "bg-muted text-muted-foreground",
                  )}
                >
                  {rank}
                </div>
                <Image
                  src={entry.avatar || "/placeholder.svg"}
                  alt={entry.name}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-bold text-foreground">
                    {entry.name}
                    {entry.isYou && (
                      <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-extrabold text-primary">
                        YOU
                      </span>
                    )}
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">Level {entry.level}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-base font-extrabold tabular-nums text-foreground">
                    {entry.weeklyXp.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-bold text-muted-foreground">XP</p>
                </div>
                {promoted && (
                  <ChevronUp className="h-5 w-5 text-primary" strokeWidth={3} />
                )}
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-center text-xs font-semibold text-muted-foreground">
          Top 3 advance to the Diamond League next week
        </p>
      </section>
    </div>
  )
}
