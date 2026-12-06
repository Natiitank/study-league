"use client"

import { ArrowRight, Check, Clock, Flame, Play, Quote, Sparkles, TrendingUp, Trophy } from "lucide-react"
import { Card, ProgressRing, SectionTitle, XpBar } from "./primitives"
import { ACHIEVEMENTS, XP_PER_LEVEL, dailyQuote, levelFromTotalXp, titleForLevel, xpWithinLevel } from "@/lib/study-league-data"
import { currentStreak, quests, rankOf, type GameState } from "@/lib/game"
import { cn } from "@/lib/utils"

export function HomePage({
  state,
  onStartSession,
  onOpenLeague,
}: {
  state: GameState
  onStartSession: () => void
  onOpenLeague: () => void
}) {
  const level = levelFromTotalXp(state.totalXp)
  const xp = xpWithinLevel(state.totalXp)
  const streak = currentStreak(state)
  const studiedToday = state.todaySessions > 0
  const quest = quests(state, "daily")[0]
  const questPct = Math.min(100, Math.round((quest.current / quest.goal) * 100))
  const hours = Math.round((state.totalMinutes / 60) * 10) / 10

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Welcome back,</p>
          <h1 className="font-display text-2xl font-extrabold text-foreground">{state.name}</h1>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-full bg-flame/10 px-3 py-1.5"
          title={studiedToday ? "Streak safe for today" : "Study today to keep your streak"}
        >
          <Flame className={cn("h-5 w-5 text-flame", streak > 0 && "animate-flame")} fill="currentColor" />
          <span className="font-display text-lg font-extrabold text-flame">{streak}</span>
          <span className="text-xs font-bold text-flame/80">day streak</span>
        </div>
      </header>

      {streak > 0 && !studiedToday && (
        <p className="rounded-2xl bg-flame/10 px-4 py-2 text-sm font-bold text-flame">
          Study today to keep your {streak}-day streak alive!
        </p>
      )}

      <Card className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-primary-foreground/10" />
        <div className="absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-primary-foreground/10" />
        <div className="relative flex items-center gap-4">
          <ProgressRing
            value={(xp / XP_PER_LEVEL) * 100}
            size={76}
            stroke={9}
            trackClassName="text-primary-foreground/25"
            barClassName="text-primary-foreground"
          >
            <div className="text-center leading-none">
              <p className="text-[10px] font-bold uppercase opacity-80">Lvl</p>
              <p className="font-display text-xl font-extrabold">{level}</p>
            </div>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide opacity-80">Level {level}</p>
            <p className="font-display text-lg font-extrabold leading-tight">{titleForLevel(level)}</p>
            <div className="mt-2 space-y-1">
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-primary-foreground/25">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-primary-foreground transition-[width] duration-700"
                  style={{ width: `${(xp / XP_PER_LEVEL) * 100}%` }}
                />
              </div>
              <p className="text-xs font-semibold opacity-90">
                {xp} / {XP_PER_LEVEL} XP to level {level + 1}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Clock} label="Total Hours" value={`${hours}h`} tone="text-secondary" soft="bg-secondary/10" />
        <StatCard icon={TrendingUp} label="Today" value={`${state.todayMinutes}m`} tone="text-primary" soft="bg-primary/10" />
        <button type="button" onClick={onOpenLeague} className="text-left" aria-label="Open the league">
          <StatCard icon={Trophy} label="Rank" value={`#${rankOf(state)}`} tone="text-gold" soft="bg-gold/15" />
        </button>
      </div>

      <button
        type="button"
        onClick={onStartSession}
        className="group flex w-full items-center justify-between rounded-3xl bg-primary px-6 py-5 text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98]"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-foreground/20">
            <Play className="h-5 w-5" fill="currentColor" />
          </span>
          <span className="text-left">
            <span className="block font-display text-lg font-extrabold leading-tight">Start Study Session</span>
            <span className="block text-xs font-semibold opacity-80">Earn XP and climb the league</span>
          </span>
        </span>
        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </button>

      <Card className={cn(quest.done ? "bg-primary/10" : "bg-xp/10")}>
        <div className="flex items-center gap-3">
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", quest.done ? "bg-primary text-primary-foreground" : "bg-xp/20 text-xp")}>
            {quest.done ? <Check className="h-6 w-6" strokeWidth={3} /> : <Sparkles className="h-6 w-6" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="font-display text-base font-extrabold text-foreground">Daily Challenge</p>
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-extrabold", quest.done ? "bg-primary/15 text-primary" : "bg-xp/20 text-xp")}>
                {quest.done ? "Done!" : `+${quest.reward} XP`}
              </span>
            </div>
            <p className="text-sm font-semibold text-muted-foreground">{quest.title}</p>
          </div>
        </div>
        <div className="mt-3">
          <XpBar value={quest.current} max={quest.goal} />
          <p className="mt-1 text-xs font-bold text-muted-foreground">
            {Math.round(quest.current)} / {quest.goal} min &middot; {questPct}% complete
          </p>
        </div>
      </Card>

      <Card className="flex items-start gap-3 bg-secondary/10">
        <Quote className="h-6 w-6 shrink-0 text-secondary" fill="currentColor" />
        <p className="text-pretty font-display text-base font-bold leading-snug text-foreground">{dailyQuote()}</p>
      </Card>

      <section>
        <SectionTitle>Recent Achievements</SectionTitle>
        {state.recent.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 py-8 text-center">
            <Sparkles className="h-8 w-8 text-muted-foreground/40" />
            <p className="font-bold text-muted-foreground">No achievements yet</p>
            <p className="text-xs font-semibold text-muted-foreground">Complete study sessions to unlock them</p>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {state.recent.map((r) => {
              const a = ACHIEVEMENTS.find((x) => x.id === r.id)
              if (!a) return null
              return (
                <Card key={r.id} className="flex items-center gap-3 py-3">
                  <div className={cn("flex h-11 w-11 items-center justify-center rounded-2xl bg-muted", a.accent)}>
                    <a.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-foreground">{a.title}</p>
                    <p className="text-xs font-semibold text-muted-foreground">{a.description}</p>
                  </div>
                  <span className="text-xs font-bold text-muted-foreground">{r.when}</span>
                </Card>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
  soft,
}: {
  icon: typeof Clock
  label: string
  value: string
  tone: string
  soft: string
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-3 shadow-sm">
      <div className={cn("mb-2 flex h-9 w-9 items-center justify-center rounded-xl", soft, tone)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="font-display text-xl font-extrabold text-foreground">{value}</p>
      <p className="text-[11px] font-bold text-muted-foreground">{label}</p>
    </div>
  )
}
