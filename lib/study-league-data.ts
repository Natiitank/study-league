import type { LucideIcon } from "lucide-react"
import { BookOpen, Brain, Calculator, Flame, Languages, Sparkles, Star, Swords, Target, Trophy, Zap } from "lucide-react"

// ---------------------------------------------------------------- subjects
export type SubjectKey = "math" | "physics" | "chinese" | "programming" | "other"
export type Subject = { key: SubjectKey; label: string; icon: LucideIcon; color: string; soft: string }

export const SUBJECTS: Subject[] = [
  { key: "math", label: "Mathematics", icon: Calculator, color: "text-secondary", soft: "bg-secondary/10" },
  { key: "physics", label: "Physics", icon: Brain, color: "text-flame", soft: "bg-flame/10" },
  { key: "chinese", label: "Chinese", icon: Languages, color: "text-destructive", soft: "bg-destructive/10" },
  { key: "programming", label: "Programming", icon: Zap, color: "text-primary", soft: "bg-primary/10" },
  { key: "other", label: "Other", icon: BookOpen, color: "text-chart-5", soft: "bg-chart-5/10" },
]

// ---------------------------------------------------------------- levels and XP
export const XP_PER_LEVEL = 500

export function levelFromTotalXp(totalXp: number): number {
  return Math.floor(totalXp / XP_PER_LEVEL) + 1
}

export function xpWithinLevel(totalXp: number): number {
  return totalXp % XP_PER_LEVEL
}

export const LEVEL_TITLES = [
  "Rookie Scholar",
  "Focused Learner",
  "Sharp Mind",
  "Knowledge Seeker",
  "Study Adept",
  "Brain Athlete",
  "Master Scholar",
  "Study Sage",
  "Grand Scholar",
  "Study Legend",
]

export function titleForLevel(level: number): string {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] ?? "Study Legend"
}

/** 10 XP per minute, plus a 50 XP bonus for a full focus block (25+ minutes). */
export function xpForMinutes(minutes: number): number {
  return minutes * 10 + (minutes >= 25 ? 50 : 0)
}

// ---------------------------------------------------------------- league (demo classmates)
export type LeaderboardEntry = {
  id: string
  name: string
  level: number
  weeklyXp: number
  isYou?: boolean
}

/** Sample classmates so the league works offline. Your own row is added by the app. */
export const CLASSMATES: LeaderboardEntry[] = [
  { id: "sophia", name: "Sophia", level: 11, weeklyXp: 4820 },
  { id: "daniel", name: "Daniel", level: 9, weeklyXp: 4210 },
  { id: "alex", name: "Alex", level: 8, weeklyXp: 3540 },
  { id: "emma", name: "Emma", level: 7, weeklyXp: 2980 },
  { id: "kevin", name: "Kevin", level: 6, weeklyXp: 2410 },
  { id: "mei", name: "Mei", level: 4, weeklyXp: 1260 },
  { id: "omar", name: "Omar", level: 3, weeklyXp: 640 },
]

export type League = { key: string; name: string; color: string; minLevel: number }

/** Your league depends on your level. */
export const LEAGUES: League[] = [
  { key: "bronze", name: "Bronze", color: "text-bronze", minLevel: 1 },
  { key: "silver", name: "Silver", color: "text-silver", minLevel: 4 },
  { key: "gold", name: "Gold", color: "text-gold", minLevel: 8 },
  { key: "diamond", name: "Diamond", color: "text-diamond", minLevel: 12 },
]

export function leagueForLevel(level: number): League {
  return [...LEAGUES].reverse().find((l) => level >= l.minLevel) ?? LEAGUES[0]
}

// ---------------------------------------------------------------- achievements
export type AchievementDef = {
  id: string
  title: string
  description: string
  icon: LucideIcon
  accent: string
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-session", title: "First Session", description: "Complete your very first study session", icon: Sparkles, accent: "text-primary" },
  { id: "sessions-10", title: "10 Sessions", description: "Complete 10 study sessions", icon: BookOpen, accent: "text-primary" },
  { id: "xp-1000", title: "1000 XP Club", description: "Earn a total of 1,000 XP", icon: Zap, accent: "text-xp" },
  { id: "xp-5000", title: "5000 XP Club", description: "Earn a total of 5,000 XP", icon: Zap, accent: "text-xp" },
  { id: "marathon", title: "Marathon Scholar", description: "Study for 10 total hours", icon: Trophy, accent: "text-gold" },
  { id: "streak-7", title: "7-Day Streak", description: "Study 7 days in a row", icon: Flame, accent: "text-flame" },
  { id: "study-warrior", title: "Study Warrior", description: "Reach a 30-day study streak", icon: Swords, accent: "text-chart-5" },
  { id: "math-master", title: "Math Master", description: "Log 20 hours of Mathematics", icon: Calculator, accent: "text-secondary" },
  { id: "physics-hero", title: "Physics Hero", description: "Log 15 hours of Physics", icon: Brain, accent: "text-flame" },
  { id: "chinese-champ", title: "Chinese Champion", description: "Log 15 hours of Chinese", icon: Languages, accent: "text-destructive" },
]

// ---------------------------------------------------------------- quests
export type QuestDef = {
  id: string
  title: string
  icon: LucideIcon
  goal: number
  unit: string
  reward: number
}

export const DAILY_QUESTS: QuestDef[] = [
  { id: "d1", title: "Study for 30 minutes", icon: Target, goal: 30, unit: "min", reward: 50 },
  { id: "d2", title: "Earn 200 XP today", icon: Zap, goal: 200, unit: "XP", reward: 30 },
  { id: "d3", title: "Complete 1 session", icon: BookOpen, goal: 1, unit: "", reward: 20 },
]

export const WEEKLY_QUESTS: QuestDef[] = [
  { id: "w1", title: "Study 5 hours this week", icon: Star, goal: 5, unit: "h", reward: 200 },
  { id: "w2", title: "Keep a 7-day streak", icon: Flame, goal: 7, unit: "days", reward: 150 },
  { id: "w3", title: "Beat 3 classmates", icon: Trophy, goal: 3, unit: "", reward: 250 },
]

// ---------------------------------------------------------------- quotes
export const QUOTES = [
  "Small steps every day add up to big results.",
  "Discipline is choosing what you want most over what you want now.",
  "The expert in anything was once a beginner.",
  "Your only competition is who you were yesterday.",
  "Focus on progress, not perfection.",
]

export function dailyQuote(): string {
  return QUOTES[new Date().getDate() % QUOTES.length]
}
