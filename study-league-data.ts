import type { LucideIcon } from "lucide-react"
import { Award, BookOpen, Brain, Calculator, Flame, Languages, Medal, Sparkles, Star, Swords, Target, Trophy, Zap } from "lucide-react"

export type SubjectKey = "math" | "physics" | "chinese" | "programming" | "other"
export type Subject = { key: SubjectKey; label: string; icon: LucideIcon; color: string; soft: string }

export const SUBJECTS: Subject[] = [
  { key: "math", label: "Mathematics", icon: Calculator, color: "text-secondary", soft: "bg-secondary/10" },
  { key: "physics", label: "Physics", icon: Brain, color: "text-flame", soft: "bg-flame/10" },
  { key: "chinese", label: "Chinese", icon: Languages, color: "text-destructive", soft: "bg-destructive/10" },
  { key: "programming", label: "Programming", icon: Zap, color: "text-primary", soft: "bg-primary/10" },
  { key: "other", label: "Other", icon: BookOpen, color: "text-chart-5", soft: "bg-chart-5/10" },
]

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

export function xpForMinutes(minutes: number): number {
  const base = minutes * 10
  const bonus = minutes >= 25 ? 50 : 0
  return base + bonus
}

export type Player = {
  name: string
  level: number
  xp: number
  totalXp: number
  streak: number
  totalHours: number
  todayMinutes: number
  rank: number
  avatar: string
  totalSessions: number
}

export const INITIAL_PLAYER: Player = {
  name: "Jordan",
  level: 1,
  xp: 0,
  totalXp: 0,
  streak: 0,
  totalHours: 0,
  todayMinutes: 0,
  rank: 6,
  avatar: "/avatars/jordan.png",
  totalSessions: 0,
}

export type LeaderboardEntry = {
  id: string
  name: string
  level: number
  weeklyXp: number
  avatar: string
  isYou?: boolean
}

export const LEADERBOARD: LeaderboardEntry[] = [
  { id: "1", name: "Sophia", level: 11, weeklyXp: 4820, avatar: "/avatars/sophia.png" },
  { id: "2", name: "Daniel", level: 9, weeklyXp: 4210, avatar: "/avatars/daniel.png" },
  { id: "3", name: "Alex", level: 8, weeklyXp: 3540, avatar: "/avatars/alex.png" },
  { id: "4", name: "Emma", level: 7, weeklyXp: 2980, avatar: "/avatars/emma.png" },
  { id: "5", name: "Kevin", level: 6, weeklyXp: 2410, avatar: "/avatars/kevin.png" },
  { id: "you", name: "Jordan", level: 1, weeklyXp: 0, avatar: "/avatars/jordan.png", isYou: true },
]

export type League = { key: string; name: string; color: string; ring: string; active?: boolean }

export const LEAGUES: League[] = [
  { key: "bronze", name: "Bronze", color: "text-bronze", ring: "bg-bronze" },
  { key: "silver", name: "Silver", color: "text-silver", ring: "bg-silver" },
  { key: "gold", name: "Gold", color: "text-gold", ring: "bg-gold", active: true },
  { key: "diamond", name: "Diamond", color: "text-diamond", ring: "bg-diamond" },
]

export type Achievement = {
  id: string
  title: string
  description: string
  icon: LucideIcon
  earned: boolean
  earnedAt?: string
  accent: string
  progress?: number
}

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: "first-session", title: "First Session", description: "Complete your very first study session", icon: Sparkles, earned: false, accent: "text-primary" },
  { id: "sessions-10", title: "10 Sessions", description: "Complete 10 study sessions", icon: BookOpen, earned: false, accent: "text-primary" },
  { id: "xp-1000", title: "1000 XP Club", description: "Earn a total of 1,000 XP", icon: Zap, earned: false, accent: "text-xp" },
  { id: "xp-5000", title: "5000 XP Club", description: "Earn a total of 5,000 XP", icon: Zap, earned: false, accent: "text-xp" },
  { id: "marathon", title: "Marathon Scholar", description: "Study for 10 total hours", icon: Trophy, earned: false, accent: "text-gold" },
  { id: "streak-7", title: "7-Day Streak", description: "Study 7 days in a row", icon: Flame, earned: false, accent: "text-flame" },
  { id: "study-warrior", title: "Study Warrior", description: "Reach a 30-day study streak", icon: Swords, earned: false, accent: "text-chart-5" },
  { id: "math-master", title: "Math Master", description: "Log 20 hours of Mathematics", icon: Calculator, earned: false, accent: "text-secondary" },
  { id: "physics-hero", title: "Physics Hero", description: "Log 15 hours of Physics", icon: Brain, earned: false, accent: "text-flame" },
  { id: "chinese-champ", title: "Chinese Champion", description: "Log 15 hours of Chinese", icon: Languages, earned: false, accent: "text-destructive" },
]

export type RecentAchievement = {
  id: string
  title: string
  icon: LucideIcon
  accent: string
  when: string
}

export type Quest = {
  id: string
  title: string
  icon: LucideIcon
  current: number
  goal: number
  reward: number
}

export const DAILY_QUESTS: Quest[] = [
  { id: "d1", title: "Study for 30 minutes", icon: Target, current: 0, goal: 30, reward: 50 },
  { id: "d2", title: "Earn 200 XP today", icon: Zap, current: 0, goal: 200, reward: 30 },
  { id: "d3", title: "Complete 1 session", icon: BookOpen, current: 0, goal: 1, reward: 20 },
]

export const WEEKLY_QUESTS: Quest[] = [
  { id: "w1", title: "Study 5 hours this week", icon: Star, current: 0, goal: 5, reward: 200 },
  { id: "w2", title: "Keep a 7-day streak", icon: Flame, current: 0, goal: 7, reward: 150 },
  { id: "w3", title: "Beat 3 classmates", icon: Trophy, current: 0, goal: 3, reward: 250 },
]

export const QUOTES = [
  "Small steps every day add up to big results.",
  "Discipline is choosing what you want most over what you want now.",
  "The expert in anything was once a beginner.",
  "Your only competition is who you were yesterday.",
  "Focus on progress, not perfection.",
]

export function dailyQuote(): string {
  const day = new Date().getDate()
  return QUOTES[day % QUOTES.length]
}