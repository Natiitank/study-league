"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronUp, Crown, Medal, Timer, Trophy } from "lucide-react"
import { Avatar, Card } from "./primitives"
import { LEAGUES, leagueForLevel, levelFromTotalXp } from "@/lib/study-league-data"
import { leaderboard, type GameState } from "@/lib/game"
import { cn } from "@/lib/utils"

function useWeeklyCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  const d = new Date(now)
  const end = new Date(d)
  end.setDate(d.getDate() + (7 - d.getDay())) // next Sunday 00:00
  end.setHours(0, 0, 0, 0)
  const diff = Math.max(0, end.getTime() - now)
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
    secs: Math.floor((diff % 60000) / 1000),
  }
}

const RANK_STYLES = ["text-gold bg-gold/15", "text-silver bg-silver/20", "text-bronze bg-bronze/15"]

export function LeaguePage({ state }: { state: GameState }) {
  const { days, hours, mins, secs } = useWeeklyCountdown()
  const ranked = useMemo(() => leaderboard(state), [state])
  const leader = ranked[0]
  const myLeague = leagueForLevel(levelFromTotalXp(state.totalXp))
  const nextLeague = LEAGUES[LEAGUES.findIndex((l) => l.key === myLeague.key) + 1]

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground">League</h1>
          <p className="text-sm font-semibold text-muted-foreground">Compete with classmates this week</p>
        </div>
        <Trophy className="h-8 w-8 text-gold" />
      </header>

      <div className="grid grid-cols-4 gap-2">
        {LEAGUES.map((l) => {
          const active = l.key === myLeague.key
          return (
            <div
              key={l.key}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-2xl border-2 bg-card px-1 py-3 text-center transition-all",
                active ? "border-gold shadow-sm" : "border-border opacity-70",
              )}
            >
              <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", l.color)}>
                <Medal className="h-6 w-6" fill="currentColor" />
              </span>
              <span className={cn("text-[11px] font-extrabold", active ? "text-foreground" : "text-muted-foreground")}>{l.name}</span>
              {active ? (
                <span className="rounded-full bg-gold/15 px-1.5 text-[9px] font-bold text-gold">YOU</span>
              ) : (
                <span className="text-[9px] font-bold text-muted-foreground">Lv {l.minLevel}+</span>
              )}
            </div>
          )
        })}
      </div>
      {nextLeague && (
        <p className="-mt-2 text-center text-xs font-semibold text-muted-foreground">
          Reach level {nextLeague.minLevel} to join the {nextLeague.name} league
        </p>
      )}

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
              <span className="font-display text-base font-extrabold tabular-nums text-foreground">{t.v.toString().padStart(2, "0")}</span>
              <span className="text-[9px] font-bold uppercase text-muted-foreground">{t.l}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="relative overflow-hidden bg-gold/15">
        <div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-gold/20" />
        <div className="relative flex items-center gap-4">
          <div className="relative">
            <Crown className="absolute -top-4 left-1/2 z-10 h-7 w-7 -translate-x-1/2 text-gold" fill="currentColor" />
            <div className="rounded-full border-4 border-gold">
              <Avatar name={leader.name} size={64} />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-gold">
              {leader.isYou ? "You're the weekly champion!" : "Weekly Champion"}
            </p>
            <p className="font-display text-xl font-extrabold text-foreground">{leader.name}</p>
            <p className="text-sm font-bold text-muted-foreground">
              Level {leader.level} &middot; {leader.weeklyXp.toLocaleString()} XP
            </p>
          </div>
        </div>
      </Card>

      <section>
        <h2 className="mb-3 font-display text-lg font-extrabold text-foreground">Weekly Leaderboard</h2>
        <ol className="space-y-2.5">
          {ranked.map((entry, i) => {
            const rank = i + 1
            const promoted = rank <= 3
            return (
              <li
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
                <Avatar name={entry.name} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate font-bold text-foreground">
                    {entry.name}
                    {entry.isYou && (
                      <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-extrabold text-primary">YOU</span>
                    )}
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">Level {entry.level}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-base font-extrabold tabular-nums text-foreground">{entry.weeklyXp.toLocaleString()}</p>
                  <p className="text-[11px] font-bold text-muted-foreground">XP</p>
                </div>
                {promoted && <ChevronUp className="h-5 w-5 text-primary" strokeWidth={3} aria-label="Top 3" />}
              </li>
            )
          })}
        </ol>
        <p className="mt-3 text-center text-xs font-semibold text-muted-foreground">
          Classmates are sample players for now. Top 3 each week get the spotlight.
        </p>
      </section>
    </div>
  )
}
