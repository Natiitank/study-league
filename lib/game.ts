// All Study League game rules in one place, as plain functions (no React).
// The saved state holds only facts (minutes, XP, dates); levels, quests,
// achievements and ranks are calculated from those facts, so they can never
// get out of sync.

import {
  ACHIEVEMENTS,
  CLASSMATES,
  DAILY_QUESTS,
  WEEKLY_QUESTS,
  levelFromTotalXp,
  xpForMinutes,
  type LeaderboardEntry,
  type QuestDef,
  type SubjectKey,
} from "./study-league-data"

export const STORAGE_KEY = "study-league-progress"

export type GameState = {
  version: 2
  name: string
  totalXp: number
  totalMinutes: number
  totalSessions: number
  streak: number
  bestStreak: number
  lastStudyDay: string | null // "2026-12-05"
  dayKey: string // the day the "today" numbers belong to
  todayMinutes: number
  todayXp: number
  todaySessions: number
  weekKey: string // the week (starting Sunday) the weekly numbers belong to
  weekMinutes: number
  weeklyXp: number
  subjectMinutes: Record<SubjectKey, number>
  claimedQuests: string[] // quest ids already rewarded in the current day/week
  earned: Record<string, string> // achievement id -> date earned ("Dec 5")
  recent: { id: string; when: string }[] // newest first
}

// ---------------------------------------------------------------- dates
export function dayKeyOf(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${m}-${day}`
}

/** Weeks start on Sunday, matching the league countdown. */
export function weekKeyOf(d: Date): string {
  const start = new Date(d)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - start.getDay())
  return dayKeyOf(start)
}

function addDays(dayKey: string, n: number): string {
  const [y, m, d] = dayKey.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + n)
  return dayKeyOf(date)
}

function shortDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

// ---------------------------------------------------------------- state
export function newGame(now: Date = new Date()): GameState {
  return {
    version: 2,
    name: "",
    totalXp: 0,
    totalMinutes: 0,
    totalSessions: 0,
    streak: 0,
    bestStreak: 0,
    lastStudyDay: null,
    dayKey: dayKeyOf(now),
    todayMinutes: 0,
    todayXp: 0,
    todaySessions: 0,
    weekKey: weekKeyOf(now),
    weekMinutes: 0,
    weeklyXp: 0,
    subjectMinutes: { math: 0, physics: 0, chinese: 0, programming: 0, other: 0 },
    claimedQuests: [],
    earned: {},
    recent: [],
  }
}

/** Start a new day / week if the calendar moved on since the last visit. */
export function rollover(s: GameState, now: Date = new Date()): GameState {
  let next = s
  const today = dayKeyOf(now)
  const week = weekKeyOf(now)
  if (next.dayKey !== today) {
    next = {
      ...next,
      dayKey: today,
      todayMinutes: 0,
      todayXp: 0,
      todaySessions: 0,
      claimedQuests: next.claimedQuests.filter((id) => !id.startsWith("d")),
    }
  }
  if (next.weekKey !== week) {
    next = {
      ...next,
      weekKey: week,
      weekMinutes: 0,
      weeklyXp: 0,
      claimedQuests: next.claimedQuests.filter((id) => !id.startsWith("w")),
    }
  }
  return next
}

/** The streak shown to the player: it breaks if you skipped a whole day. */
export function currentStreak(s: GameState, now: Date = new Date()): number {
  if (!s.lastStudyDay) return 0
  const today = dayKeyOf(now)
  if (s.lastStudyDay === today || s.lastStudyDay === addDays(today, -1)) return s.streak
  return 0
}

// ---------------------------------------------------------------- league
export function leaderboard(s: GameState): LeaderboardEntry[] {
  const you: LeaderboardEntry = {
    id: "you",
    name: s.name || "You",
    level: levelFromTotalXp(s.totalXp),
    weeklyXp: s.weeklyXp,
    isYou: true,
  }
  // On a tie, you rank above the classmate (you earned it more recently)
  return [...CLASSMATES, you].sort((a, b) => b.weeklyXp - a.weeklyXp || (a.isYou ? -1 : b.isYou ? 1 : 0))
}

export function rankOf(s: GameState): number {
  return leaderboard(s).findIndex((e) => e.isYou) + 1
}

export function classmatesBeaten(s: GameState): number {
  return CLASSMATES.filter((c) => s.weeklyXp > c.weeklyXp).length
}

// ---------------------------------------------------------------- quests
export type QuestView = QuestDef & { current: number; done: boolean }

function questProgress(id: string, s: GameState, now: Date): number {
  switch (id) {
    case "d1": return s.todayMinutes
    case "d2": return s.todayXp
    case "d3": return s.todaySessions
    case "w1": return Math.round((s.weekMinutes / 60) * 10) / 10
    case "w2": return currentStreak(s, now)
    case "w3": return classmatesBeaten(s)
    default: return 0
  }
}

export function quests(s: GameState, kind: "daily" | "weekly", now: Date = new Date()): QuestView[] {
  const defs = kind === "daily" ? DAILY_QUESTS : WEEKLY_QUESTS
  return defs.map((q) => {
    const raw = questProgress(q.id, s, now)
    const done = s.claimedQuests.includes(q.id) || raw >= q.goal
    return { ...q, current: Math.min(q.goal, raw), done }
  })
}

// ---------------------------------------------------------------- achievements
export function achievementProgress(id: string, s: GameState, now: Date = new Date()): number {
  const pct = (v: number, goal: number) => Math.min(100, Math.round((v / goal) * 100))
  const streak = Math.max(currentStreak(s, now), s.bestStreak)
  switch (id) {
    case "first-session": return pct(s.totalSessions, 1)
    case "sessions-10": return pct(s.totalSessions, 10)
    case "xp-1000": return pct(s.totalXp, 1000)
    case "xp-5000": return pct(s.totalXp, 5000)
    case "marathon": return pct(s.totalMinutes, 10 * 60)
    case "streak-7": return pct(streak, 7)
    case "study-warrior": return pct(streak, 30)
    case "math-master": return pct(s.subjectMinutes.math, 20 * 60)
    case "physics-hero": return pct(s.subjectMinutes.physics, 15 * 60)
    case "chinese-champ": return pct(s.subjectMinutes.chinese, 15 * 60)
    default: return 0
  }
}

// ---------------------------------------------------------------- a finished session
export type SessionResult = {
  minutes: number
  subject: SubjectKey
  xpGained: number // from studying
  questXp: number // bonus from quests completed by this session
  questsCompleted: string[]
  newAchievements: string[]
  leveledUp: boolean
  newLevel: number
  streak: number
}

export function completeSession(
  prev: GameState,
  minutes: number,
  subject: SubjectKey,
  now: Date = new Date(),
): { state: GameState; result: SessionResult } {
  let s = rollover(prev, now)
  const today = dayKeyOf(now)
  const oldLevel = levelFromTotalXp(s.totalXp)
  const xpGained = xpForMinutes(minutes)

  // streak: first session today continues (or restarts) the streak
  let streak = s.streak
  if (s.lastStudyDay !== today) {
    streak = s.lastStudyDay === addDays(today, -1) ? s.streak + 1 : 1
  }

  s = {
    ...s,
    totalXp: s.totalXp + xpGained,
    totalMinutes: s.totalMinutes + minutes,
    totalSessions: s.totalSessions + 1,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    lastStudyDay: today,
    todayMinutes: s.todayMinutes + minutes,
    todayXp: s.todayXp + xpGained,
    todaySessions: s.todaySessions + 1,
    weekMinutes: s.weekMinutes + minutes,
    weeklyXp: s.weeklyXp + xpGained,
    subjectMinutes: { ...s.subjectMinutes, [subject]: s.subjectMinutes[subject] + minutes },
  }

  // quest rewards (paid once per day/week). A reward can complete another
  // quest (e.g. "earn 200 XP"), so keep checking until nothing new happens.
  let questXp = 0
  const questsCompleted: string[] = []
  for (let changed = true; changed; ) {
    changed = false
    for (const q of [...quests(s, "daily", now), ...quests(s, "weekly", now)]) {
      if (q.done && !s.claimedQuests.includes(q.id)) {
        questXp += q.reward
        questsCompleted.push(q.title)
        s = {
          ...s,
          claimedQuests: [...s.claimedQuests, q.id],
          totalXp: s.totalXp + q.reward,
          todayXp: s.todayXp + q.reward,
          weeklyXp: s.weeklyXp + q.reward,
        }
        changed = true
      }
    }
  }

  // achievements
  const when = shortDate(now)
  const newAchievements = ACHIEVEMENTS.filter(
    (a) => !s.earned[a.id] && achievementProgress(a.id, s, now) >= 100,
  ).map((a) => a.id)
  if (newAchievements.length > 0) {
    const earned = { ...s.earned }
    for (const id of newAchievements) earned[id] = when
    s = {
      ...s,
      earned,
      recent: [...newAchievements.map((id) => ({ id, when })), ...s.recent].slice(0, 5),
    }
  }

  const newLevel = levelFromTotalXp(s.totalXp)
  return {
    state: s,
    result: {
      minutes,
      subject,
      xpGained,
      questXp,
      questsCompleted,
      newAchievements,
      leveledUp: newLevel > oldLevel,
      newLevel,
      streak,
    },
  }
}

// ---------------------------------------------------------------- saving
export function loadGame(raw: string | null, now: Date = new Date()): GameState {
  if (!raw) return newGame(now)
  try {
    const data = JSON.parse(raw) as Partial<GameState>
    if (data.version !== 2) return newGame(now)
    const base = newGame(now)
    return rollover(
      { ...base, ...data, subjectMinutes: { ...base.subjectMinutes, ...data.subjectMinutes } } as GameState,
      now,
    )
  } catch {
    return newGame(now)
  }
}
