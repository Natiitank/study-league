"use client"

import { useState } from "react"
import { Check, Clock, Flame, Lock, Pencil, Trophy, Zap } from "lucide-react"
import { Avatar, Card, SectionTitle, XpBar } from "./primitives"
import { ACHIEVEMENTS, SUBJECTS, XP_PER_LEVEL, levelFromTotalXp, titleForLevel, xpWithinLevel } from "@/lib/study-league-data"
import { achievementProgress, currentStreak, quests, rankOf, type GameState, type QuestView } from "@/lib/game"
import { cn } from "@/lib/utils"

export function ProfilePage({
  state,
  onRename,
  onReset,
}: {
  state: GameState
  onRename: (name: string) => void
  onReset: () => void
}) {
  const level = levelFromTotalXp(state.totalXp)
  const xp = xpWithinLevel(state.totalXp)
  const earnedCount = ACHIEVEMENTS.filter((a) => state.earned[a.id]).length
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(state.name)
  const [confirmReset, setConfirmReset] = useState(false)
  const hours = Math.round((state.totalMinutes / 60) * 10) / 10
  const maxSubject = Math.max(1, ...SUBJECTS.map((s) => state.subjectMinutes[s.key]))

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-20 bg-primary" />
        <div className="relative flex flex-col items-center pt-4">
          <div className="rounded-full border-4 border-card bg-card shadow-md">
            <Avatar name={state.name} size={88} />
          </div>
          {editing ? (
            <form
              className="mt-2 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const clean = draft.trim().slice(0, 20)
                if (clean) onRename(clean)
                setEditing(false)
              }}
            >
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={20}
                aria-label="Your name"
                className="w-40 rounded-xl border-2 border-primary bg-card px-3 py-1 text-center font-display text-lg font-extrabold text-foreground outline-none"
              />
              <button type="submit" aria-label="Save name" className="rounded-full bg-primary p-2 text-primary-foreground">
                <Check className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraft(state.name)
                setEditing(true)
              }}
              className="group mt-2 flex items-center gap-1.5"
              aria-label="Edit your name"
            >
              <h1 className="font-display text-2xl font-extrabold text-foreground">{state.name}</h1>
              <Pencil className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
            </button>
          )}
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-full bg-primary/15 px-3 py-0.5 font-display text-sm font-extrabold text-primary">Level {level}</span>
            <span className="text-sm font-bold text-muted-foreground">{titleForLevel(level)}</span>
          </div>
          <div className="mt-4 w-full">
            <XpBar value={xp} max={XP_PER_LEVEL} showLabel />
            <p className="mt-1 text-center text-xs font-bold text-muted-foreground">
              {XP_PER_LEVEL - xp} XP to level {level + 1}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <StatTile icon={Zap} label="Total XP" value={state.totalXp.toLocaleString()} tone="text-xp" soft="bg-xp/15" />
        <StatTile icon={Clock} label="Study Hours" value={`${hours}h`} tone="text-secondary" soft="bg-secondary/10" />
        <StatTile icon={Flame} label={`Day Streak (best ${state.bestStreak})`} value={`${currentStreak(state)}`} tone="text-flame" soft="bg-flame/10" />
        <StatTile icon={Trophy} label="League Rank" value={`#${rankOf(state)}`} tone="text-gold" soft="bg-gold/15" />
      </div>

      <section>
        <SectionTitle>Time by Subject</SectionTitle>
        <Card className="space-y-3">
          {SUBJECTS.map((s) => {
            const m = state.subjectMinutes[s.key]
            return (
              <div key={s.key} className="flex items-center gap-3">
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl", s.soft, s.color)}>
                  <s.icon className="h-4 w-4" />
                </span>
                <span className="w-24 text-sm font-bold text-foreground">{s.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(m / maxSubject) * 100}%` }} />
                </div>
                <span className="w-12 text-right text-xs font-bold tabular-nums text-muted-foreground">
                  {m >= 60 ? `${Math.round((m / 60) * 10) / 10}h` : `${m}m`}
                </span>
              </div>
            )
          })}
        </Card>
      </section>

      <section>
        <SectionTitle>Daily Quests</SectionTitle>
        <div className="space-y-2.5">
          {quests(state, "daily").map((q) => (
            <QuestRow key={q.id} quest={q} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Weekly Quests</SectionTitle>
        <div className="space-y-2.5">
          {quests(state, "weekly").map((q) => (
            <QuestRow key={q.id} quest={q} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle
          action={
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
              {earnedCount}/{ACHIEVEMENTS.length}
            </span>
          }
        >
          Achievement Badges
        </SectionTitle>
        <div className="grid grid-cols-3 gap-3">
          {ACHIEVEMENTS.map((a) => {
            const earnedAt = state.earned[a.id]
            const progress = achievementProgress(a.id, state)
            return (
              <div
                key={a.id}
                title={a.description}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-3xl border-2 p-3 text-center transition-all",
                  earnedAt ? "border-border bg-card shadow-sm" : "border-dashed border-border bg-muted/40",
                )}
              >
                <div
                  className={cn(
                    "relative flex h-14 w-14 items-center justify-center rounded-2xl",
                    earnedAt ? cn("bg-muted", a.accent) : "bg-muted text-muted-foreground",
                  )}
                >
                  <a.icon className="h-7 w-7" />
                  {!earnedAt && (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-muted-foreground text-background">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className={cn("text-xs font-bold leading-tight", earnedAt ? "text-foreground" : "text-muted-foreground")}>{a.title}</p>
                {earnedAt ? (
                  <p className="text-[10px] font-semibold text-muted-foreground">{earnedAt}</p>
                ) : (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-label={`${progress}% done`}>
                    <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {confirmReset ? (
        <Card className="space-y-3 border-destructive/40 text-center">
          <p className="font-bold text-foreground">Reset ALL progress? This cannot be undone.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="flex-1 rounded-2xl bg-muted py-3 text-sm font-bold text-foreground"
            >
              Keep my progress
            </button>
            <button
              type="button"
              onClick={() => {
                onReset()
                setConfirmReset(false)
              }}
              className="flex-1 rounded-2xl bg-destructive py-3 text-sm font-bold text-white"
            >
              Yes, reset
            </button>
          </div>
        </Card>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="w-full rounded-2xl border-2 border-destructive/30 bg-destructive/10 py-3 text-sm font-bold text-destructive hover:bg-destructive/20"
        >
          Reset All Progress
        </button>
      )}
    </div>
  )
}

function StatTile({ icon: Icon, label, value, tone, soft }: { icon: typeof Zap; label: string; value: string; tone: string; soft: string }) {
  return (
    <Card className="flex items-center gap-3 py-3.5">
      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", soft, tone)}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="font-display text-xl font-extrabold text-foreground">{value}</p>
        <p className="text-[11px] font-bold leading-tight text-muted-foreground">{label}</p>
      </div>
    </Card>
  )
}

function QuestRow({ quest }: { quest: QuestView }) {
  const pct = Math.min(100, Math.round((quest.current / quest.goal) * 100))
  return (
    <Card className={cn("flex items-center gap-3 py-3", quest.done && "bg-primary/5")}>
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
          quest.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
        )}
      >
        {quest.done ? <Check className="h-5 w-5" strokeWidth={3} /> : <quest.icon className="h-5 w-5" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-bold text-foreground">{quest.title}</p>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-xs font-extrabold",
              quest.done ? "bg-primary/15 text-primary" : "bg-xp/15 text-xp",
            )}
          >
            {quest.done ? "Claimed" : `+${quest.reward}`}
          </span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-full rounded-full transition-[width] duration-500", quest.done ? "bg-primary" : "bg-xp")}
              style={{ width: `${quest.done ? 100 : pct}%` }}
            />
          </div>
          <span className="text-xs font-bold tabular-nums text-muted-foreground">
            {quest.current}/{quest.goal}
            {quest.unit ? ` ${quest.unit}` : ""}
          </span>
        </div>
      </div>
    </Card>
  )
}
