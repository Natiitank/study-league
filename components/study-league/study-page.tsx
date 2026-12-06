"use client"

import { useEffect, useRef, useState } from "react"
import confetti from "canvas-confetti"
import { Check, Flame, Pause, Play, Square, Target, X, Zap } from "lucide-react"
import { Card, ProgressRing, SectionTitle } from "./primitives"
import { ACHIEVEMENTS, SUBJECTS, xpForMinutes, type SubjectKey } from "@/lib/study-league-data"
import type { SessionResult } from "@/lib/game"
import { cn } from "@/lib/utils"

const PRESETS = [15, 25, 45, 60]
const SESSION_KEY = "study-league-active-session"

const ENCOURAGEMENTS = [
  "Incredible focus! Your brain is getting stronger.",
  "You showed up and crushed it. Keep the streak alive!",
  "Every minute counts and you just banked a bunch.",
  "That's how champions are made. On to the next!",
]

/**
 * A running session, measured with real clock times instead of counting
 * timer ticks: browsers slow timers down in background tabs, which used to
 * make the countdown wrong. Saved, so switching tabs doesn't lose it.
 */
type ActiveSession = {
  subject: SubjectKey
  minutes: number // goal
  startedAt: number // ms
  pausedTotal: number // ms spent paused
  pausedAt: number | null
}

function elapsedSeconds(s: ActiveSession, now: number): number {
  const pausedNow = s.pausedAt ? now - s.pausedAt : 0
  return Math.max(0, Math.floor((now - s.startedAt - s.pausedTotal - pausedNow) / 1000))
}

function loadSession(): ActiveSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as ActiveSession) : null
  } catch {
    return null
  }
}

function saveSession(s: ActiveSession | null) {
  try {
    if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s))
    else window.localStorage.removeItem(SESSION_KEY)
  } catch {
    // storage blocked: the session still works while this page stays open
  }
}

export function StudyPage({ onComplete }: { onComplete: (minutes: number, subject: SubjectKey) => SessionResult }) {
  const [minutes, setMinutes] = useState(25)
  const [subject, setSubject] = useState<SubjectKey>("math")
  const [session, setSession] = useState<ActiveSession | null>(null)
  const [result, setResult] = useState<SessionResult | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [tooShort, setTooShort] = useState(false)

  // resume a session that was running when the user switched tabs
  useEffect(() => {
    const saved = loadSession()
    if (saved) setSession(saved)
  }, [])

  useEffect(() => {
    if (!session) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [session])

  function update(s: ActiveSession | null) {
    setSession(s)
    saveSession(s)
  }

  function start() {
    setTooShort(false)
    setNow(Date.now())
    update({ subject, minutes, startedAt: Date.now(), pausedTotal: 0, pausedAt: null })
  }

  function togglePause() {
    if (!session) return
    const t = Date.now()
    update(
      session.pausedAt
        ? { ...session, pausedTotal: session.pausedTotal + (t - session.pausedAt), pausedAt: null }
        : { ...session, pausedAt: t },
    )
  }

  function finish() {
    if (!session) return
    // Only the minutes really studied count (before, finishing early gave the full XP).
    const studied = Math.min(session.minutes, Math.floor(elapsedSeconds(session, Date.now()) / 60))
    if (studied < 1) {
      setTooShort(true)
      return
    }
    setResult(onComplete(studied, session.subject))
    update(null)
  }

  function cancel() {
    setTooShort(false)
    update(null)
  }

  // finish automatically when the goal is reached
  const elapsed = session ? elapsedSeconds(session, now) : 0
  const goalSeconds = session ? session.minutes * 60 : 0
  useEffect(() => {
    if (session && !session.pausedAt && elapsed >= goalSeconds) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, goalSeconds, session])

  if (result) {
    return <RewardScreen result={result} onContinue={() => setResult(null)} />
  }

  if (session) {
    const meta = SUBJECTS.find((s) => s.key === session.subject) ?? SUBJECTS[0]
    return (
      <ActiveSessionView
        elapsed={elapsed}
        goalSeconds={goalSeconds}
        paused={session.pausedAt !== null}
        subjectLabel={meta.label}
        tooShort={tooShort}
        onTogglePause={togglePause}
        onFinish={finish}
        onCancel={cancel}
      />
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-extrabold text-foreground">Study Session</h1>
        <p className="text-sm font-semibold text-muted-foreground">Set your focus and start earning XP.</p>
      </header>

      <section>
        <SectionTitle>How long?</SectionTitle>
        <Card>
          <div className="flex items-end justify-center gap-2 py-2">
            <span className="font-display text-5xl font-extrabold tabular-nums text-foreground">{minutes}</span>
            <span className="mb-1.5 text-lg font-bold text-muted-foreground">min</span>
          </div>
          <input
            type="range"
            min={5}
            max={120}
            step={5}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            aria-label="Study duration in minutes"
            className="mt-1 h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
          />
          <div className="mt-4 grid grid-cols-4 gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setMinutes(p)}
                aria-pressed={minutes === p}
                className={cn(
                  "rounded-2xl py-2 text-sm font-bold transition-colors",
                  minutes === p ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {p}m
              </button>
            ))}
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-bold text-xp">
            <Zap className="h-4 w-4" fill="currentColor" />
            Earn up to {xpForMinutes(minutes)} XP
            {minutes >= 25 && <span className="text-xs text-muted-foreground">(incl. +50 focus bonus)</span>}
          </p>
        </Card>
      </section>

      <section>
        <SectionTitle>What are you studying?</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {SUBJECTS.map((s) => {
            const active = s.key === subject
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setSubject(s.key)}
                aria-pressed={active}
                className={cn(
                  "flex items-center gap-3 rounded-3xl border-2 bg-card p-3.5 text-left transition-all",
                  active ? "border-primary shadow-sm" : "border-border hover:border-primary/40",
                )}
              >
                <span className={cn("flex h-11 w-11 items-center justify-center rounded-2xl", s.soft, s.color)}>
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="font-bold text-foreground">{s.label}</span>
              </button>
            )
          })}
        </div>
      </section>

      <button
        type="button"
        onClick={start}
        className="flex w-full items-center justify-center gap-2 rounded-3xl bg-primary py-4 font-display text-lg font-extrabold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98]"
      >
        <Play className="h-5 w-5" fill="currentColor" />
        Start Session
      </button>
    </div>
  )
}

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
}

function ActiveSessionView({
  elapsed,
  goalSeconds,
  paused,
  subjectLabel,
  tooShort,
  onTogglePause,
  onFinish,
  onCancel,
}: {
  elapsed: number
  goalSeconds: number
  paused: boolean
  subjectLabel: string
  tooShort: boolean
  onTogglePause: () => void
  onFinish: () => void
  onCancel: () => void
}) {
  const pct = goalSeconds > 0 ? Math.min(100, (elapsed / goalSeconds) * 100) : 0
  const remaining = Math.max(0, goalSeconds - elapsed)
  const earnedSoFar = xpForMinutes(Math.floor(elapsed / 60))

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center space-y-7 text-center">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{paused ? "Paused" : "Now studying"}</p>
        <p className="font-display text-2xl font-extrabold text-foreground">{subjectLabel}</p>
      </div>

      <ProgressRing value={pct} size={240} stroke={18} barClassName={paused ? "text-muted-foreground" : "text-primary"}>
        <div className="text-center">
          <p className="font-display text-5xl font-extrabold tabular-nums text-foreground" aria-live="off">
            {fmt(remaining)}
          </p>
          <p className="mt-1 text-sm font-bold text-muted-foreground">{Math.round(pct)}% complete</p>
          <p className="mt-1 flex items-center justify-center gap-1 text-sm font-extrabold text-xp">
            <Zap className="h-4 w-4" fill="currentColor" />+{earnedSoFar} XP
          </p>
        </div>
      </ProgressRing>

      {tooShort && (
        <p role="alert" className="max-w-xs rounded-2xl bg-flame/10 px-4 py-2 text-sm font-bold text-flame">
          Study for at least 1 minute to earn XP. Keep going, or cancel the session.
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onTogglePause}
          className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-border bg-card text-foreground transition-transform active:scale-95"
          aria-label={paused ? "Resume" : "Pause"}
        >
          {paused ? <Play className="h-6 w-6" fill="currentColor" /> : <Pause className="h-6 w-6" fill="currentColor" />}
        </button>
        <button
          type="button"
          onClick={onFinish}
          className="flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-display text-lg font-extrabold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-95"
        >
          <Square className="h-5 w-5" fill="currentColor" />
          Finish &amp; Collect
        </button>
      </div>
      <button type="button" onClick={onCancel} className="flex items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground">
        <X className="h-4 w-4" /> Cancel session
      </button>
    </div>
  )
}

function RewardScreen({ result, onContinue }: { result: SessionResult; onContinue: () => void }) {
  const total = result.xpGained + result.questXp
  const [displayXp, setDisplayXp] = useState(0)
  const encouragement = useRef(ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)]).current

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!calm) {
      const fire = (ratio: number, opts: confetti.Options) =>
        confetti({ origin: { y: 0.6 }, ...opts, particleCount: Math.floor(200 * ratio) })
      fire(0.25, { spread: 26, startVelocity: 55 })
      fire(0.2, { spread: 60 })
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 })
      fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 })
      fire(0.1, { spread: 120, startVelocity: 45 })
      if (result.leveledUp) setTimeout(() => confetti({ particleCount: 160, spread: 90, origin: { y: 0.5 } }), 500)
    }

    const duration = calm ? 0 : 1100
    const startTime = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const p = duration === 0 ? 1 : Math.min(1, (t - startTime) / duration)
      setDisplayXp(Math.round(p * total))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [result, total])

  const newBadges = ACHIEVEMENTS.filter((a) => result.newAchievements.includes(a.id))

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center space-y-5 text-center">
      {result.leveledUp && (
        <div className="animate-pop-in rounded-full bg-gold/15 px-5 py-2">
          <p className="font-display text-lg font-extrabold text-gold">Level Up! You reached Level {result.newLevel}</p>
        </div>
      )}

      <div className="animate-pop-in">
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary/15">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40">
            <Check className="h-10 w-10" strokeWidth={3} />
          </div>
        </div>
      </div>

      <div>
        <h1 className="font-display text-3xl font-extrabold text-foreground">Session Complete!</h1>
        <p className="mt-1 text-base font-semibold text-muted-foreground">
          You studied for {result.minutes} minute{result.minutes === 1 ? "" : "s"}
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-full bg-xp/15 px-6 py-3">
        <Zap className="h-7 w-7 text-xp" fill="currentColor" />
        <span className="font-display text-4xl font-extrabold tabular-nums text-xp animate-count-bounce">+{displayXp}</span>
        <span className="mt-2 text-lg font-bold text-xp/80">XP</span>
      </div>

      <div className="w-full max-w-xs space-y-2 text-left">
        <p className="flex items-center gap-2 rounded-2xl bg-flame/10 px-3 py-2 text-sm font-bold text-flame">
          <Flame className="h-4 w-4" fill="currentColor" /> {result.streak}-day streak
        </p>
        {result.questsCompleted.map((q) => (
          <p key={q} className="flex items-center gap-2 rounded-2xl bg-primary/10 px-3 py-2 text-sm font-bold text-primary">
            <Target className="h-4 w-4" /> Quest done: {q}
          </p>
        ))}
        {newBadges.map((a) => (
          <p key={a.id} className={cn("flex items-center gap-2 rounded-2xl bg-muted px-3 py-2 text-sm font-bold", a.accent)}>
            <a.icon className="h-4 w-4" /> New badge: {a.title}
          </p>
        ))}
      </div>

      <p className="max-w-xs text-pretty font-display text-lg font-bold leading-snug text-foreground">{encouragement}</p>

      <button
        type="button"
        onClick={onContinue}
        className="w-full max-w-xs rounded-3xl bg-primary py-4 font-display text-lg font-extrabold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98]"
      >
        Continue
      </button>
    </div>
  )
}
