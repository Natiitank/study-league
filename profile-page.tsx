"use client"

function resetProgress() {
  if (confirm("Are you sure you want to reset ALL progress? This cannot be undone!")) {
    localStorage.removeItem("study-league-progress")
    window.location.reload()
  }
}

import Image from "next/image"
import { Clock, Flame, Lock, Trophy, Zap } from "lucide-react"
import { Card, SectionTitle, XpBar } from "./primitives"
import {
  XP_PER_LEVEL,
  titleForLevel,
  type Player,
  type Quest,
  type Achievement,
} from "@/lib/study-league-data"
import { cn } from "@/lib/utils"

export function ProfilePage({
  player,
  dailyQuests,
  weeklyQuests,
  achievements,
}: {
  player: Player
  dailyQuests: Quest[]
  weeklyQuests: Quest[]
  achievements: Achievement[]
}) {
  const earned = achievements.filter((a) => a.earned)

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-20 bg-primary" />
        <div className="relative flex flex-col items-center pt-4">
          <div className="overflow-hidden rounded-full border-4 border-card bg-card shadow-md">
            <Image
              src={player.avatar || "/placeholder.svg"}
              alt={player.name}
              width={96}
              height={96}
              className="h-24 w-24 object-cover"
            />
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-foreground">{player.name}</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-primary/15 px-3 py-0.5 font-display text-sm font-extrabold text-primary">
              Level {player.level}
            </span>
            <span className="text-sm font-bold text-muted-foreground">{titleForLevel(player.level)}</span>
          </div>
          <div className="mt-4 w-full">
            <XpBar value={player.xp} max={XP_PER_LEVEL} showLabel />
            <p className="mt-1 text-center text-xs font-bold text-muted-foreground">
              {XP_PER_LEVEL - player.xp} XP to level {player.level + 1}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <StatTile icon={Zap} label="Total XP" value={player.totalXp.toLocaleString()} tone="text-xp" soft="bg-xp/15" />
        <StatTile icon={Clock} label="Study Hours" value={`${player.totalHours}h`} tone="text-secondary" soft="bg-secondary/10" />
        <StatTile icon={Flame} label="Day Streak" value={`${player.streak}`} tone="text-flame" soft="bg-flame/10" />
        <StatTile icon={Trophy} label="Global Rank" value={`#${player.rank}`} tone="text-gold" soft="bg-gold/15" />
      </div>

      <section>
        <SectionTitle>Daily Quests</SectionTitle>
        <div className="space-y-2.5">
          {dailyQuests.map((q) => <QuestRow key={q.id} quest={q} />)}
        </div>
      </section>

      <section>
        <SectionTitle>Weekly Quests</SectionTitle>
        <div className="space-y-2.5">
          {weeklyQuests.map((q) => <QuestRow key={q.id} quest={q} />)}
        </div>
      </section>

      <section>
        <SectionTitle
          action={
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
              {earned.length}/{achievements.length}
            </span>
          }
        >
          Achievement Badges
        </SectionTitle>
        <div className="grid grid-cols-3 gap-3">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={cn(
                "flex flex-col items-center gap-2 rounded-3xl border-2 p-3 text-center transition-all",
                a.earned ? "border-border bg-card shadow-sm" : "border-dashed border-border bg-muted/40",
              )}
            >
              <div
                className={cn(
                  "relative flex h-14 w-14 items-center justify-center rounded-2xl",
                  a.earned ? cn("bg-muted", a.accent) : "bg-muted text-muted-foreground",
                )}
              >
                <a.icon className="h-7 w-7" />
                {!a.earned && (
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-muted-foreground text-background">
                    <Lock className="h-3 w-3" />
                  </span>
                )}
              </div>
              <p className={cn("text-xs font-bold leading-tight", a.earned ? "text-foreground" : "text-muted-foreground")}>
                {a.title}
              </p>
              {a.earned && a.earnedAt && (
                <p className="text-[10px] font-semibold text-muted-foreground">{a.earnedAt}</p>
              )}
              {!a.earned && typeof a.progress === "number" && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${a.progress}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <button
        onClick={resetProgress}
        className="w-full rounded-2xl border-2 border-destructive/30 bg-destructive/10 py-3 text-sm font-bold text-destructive hover:bg-destructive/20"
      >
        Reset All Progress
      </button>
    </div>
  )
}

function StatTile({ icon: Icon, label, value, tone, soft }: { icon: typeof Zap; label: string; value: string; tone: string; soft: string }) {
  return (
    <Card className="flex items-center gap-3 py-3.5">
      <div className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", soft, tone)}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-display text-xl font-extrabold text-foreground">{value}</p>
        <p className="text-[11px] font-bold text-muted-foreground">{label}</p>
      </div>
    </Card>
  )
}

function QuestRow({ quest }: { quest: Quest }) {
  const done = quest.current >= quest.goal
  const pct = Math.min(100, Math.round((quest.current / quest.goal) * 100))
  return (
    <Card className={cn("flex items-center gap-3 py-3", done && "bg-primary/5")}>
      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
        <quest.icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-bold text-foreground">{quest.title}</p>
          <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-extrabold", done ? "bg-primary/15 text-primary" : "bg-xp/15 text-xp")}>
            +{quest.reward}
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full transition-[width] duration-500", done ? "bg-primary" : "bg-xp")} style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs font-bold text-muted-foreground">{Math.round(quest.current)}/{quest.goal}</span>
        </div>
      </div>
    </Card>
  )
}