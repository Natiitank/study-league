"use client"
import { ArrowRight, Clock, Flame, Play, Quote, Sparkles, TrendingUp, Trophy } from "lucide-react"
import { Card, ProgressRing, SectionTitle, XpBar } from "./primitives"
import {
  XP_PER_LEVEL,
  dailyQuote,
  titleForLevel,
  type Player,
  type Quest,
  type RecentAchievement,
} from "@/lib/study-league-data"
import { cn } from "@/lib/utils"

export function HomePage({
  player,
  dailyQuests,
  recentAchievements,
  onStartSession,
  onOpenLeague,
}: {
  player: Player
  dailyQuests: Quest[]
  recentAchievements: RecentAchievement[]
  onStartSession: () => void
  onOpenLeague: () => void
}) {
  const quest = dailyQuests[0]
  const questPct = Math.min(100, Math.round((quest.current / quest.goal) * 100))

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Welcome back,</p>
          <h1 className="font-display text-2xl font-extrabold text-foreground">{player.name}</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-flame/10 px-3 py-1.5">
          <Flame className="h-5 w-5 text-flame animate-flame" fill="currentColor" />
          <span className="font-display text-lg font-extrabold text-flame">{player.streak}</span>
          <span className="text-xs font-bold text-flame/80">day streak</span>
        </div>
      </header>

      <Card className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-primary-foreground/10" />
        <div className="absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-primary-foreground/10" />
        <div className="relative flex items-center gap-4">
          <ProgressRing
            value={(player.xp / XP_PER_LEVEL) * 100}
            size={76}
            stroke={9}
            trackClassName="text-primary-foreground/25"
            barClassName="text-primary-foreground"
          >
            <div className="text-center leading-none">
              <p className="text-[10px] font-bold uppercase opacity-80">Lvl</p>
              <p className="font-display text-xl font-extrabold">{player.level}</p>
            </div>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide opacity-80">Level {player.level}</p>
            <p className="font-display text-lg font-extrabold leading-tight">{titleForLevel(player.level)}</p>
            <div className="mt-2 space-y-1">
              <div className="relative h-3 w-full overflow-hidden rounded-full bg-primary-foreground/25">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-primary-foreground transition-[width] duration-700"
                  style={{ width: `${(player.xp / XP_PER_LEVEL) * 100}%` }}
                />
              </div>
              <p className="text-xs font-semibold opacity-90">
                {player.xp} / {XP_PER_LEVEL} XP to level {player.level + 1}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Clock} label="Total Hours" value={`${player.totalHours}h`} tone="text-secondary" soft="bg-secondary/10" />
        <StatCard icon={TrendingUp} label="Today" value={`${player.todayMinutes}m`} tone="text-primary" soft="bg-primary/10" />
        <button type="button" onClick={onOpenLeague} className="text-left">
          <StatCard icon={Trophy} label="Rank" value={`#${player.rank}`} tone="text-gold" soft="bg-gold/15" />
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

      <Card className="bg-xp/10">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-xp/20">
            <Sparkles className="h-6 w-6 text-xp" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="font-display text-base font-extrabold text-foreground">Daily Challenge</p>
              <span className="rounded-full bg-xp/20 px-2 py-0.5 text-xs font-extrabold text-xp">+{quest.reward} XP</span>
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
        {recentAchievements.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 py-8 text-center">
            <Sparkles className="h-8 w-8 text-muted-foreground/40" />
            <p className="font-bold text-muted-foreground">No achievements yet</p>
            <p className="text-xs font-semibold text-muted-foreground">Complete study sessions to unlock them</p>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {recentAchievements.map((a) => (
              <Card key={a.id} className="flex items-center gap-3 py-3">
                <div className={cn("flex h-11 w-11 items-center justify-center rounded-2xl bg-muted", a.accent)}>
                  <a.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-foreground">{a.title}</p>
                  <p className="text-xs font-semibold text-muted-foreground">Achievement unlocked</p>
                </div>
                <span className="text-xs font-bold text-muted-foreground">{a.when}</span>
              </Card>
            ))}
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