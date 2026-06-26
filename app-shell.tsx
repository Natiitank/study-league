"use client"
import { useState } from "react"
import { GraduationCap } from "lucide-react"
import { BottomNav, type TabKey } from "./bottom-nav"
import { HomePage } from "./home-page"
import { StudyPage, type SessionResult } from "./study-page"
import { LeaguePage } from "./league-page"
import { ProfilePage } from "./profile-page"
import {
  INITIAL_PLAYER,
  INITIAL_ACHIEVEMENTS,
  xpForMinutes,
  levelFromTotalXp,
  xpWithinLevel,
  DAILY_QUESTS,
  WEEKLY_QUESTS,
  type Player,
  type SubjectKey,
  type Quest,
  type Achievement,
  type RecentAchievement,
} from "@/lib/study-league-data"

export function AppShell() {
  const [tab, setTab] = useState<TabKey>("home")
  const [player, setPlayer] = useState<Player>(INITIAL_PLAYER)
  const [weeklyXp, setWeeklyXp] = useState(0)
  const [dailyQuests, setDailyQuests] = useState<Quest[]>(DAILY_QUESTS)
  const [weeklyQuests, setWeeklyQuests] = useState<Quest[]>(WEEKLY_QUESTS)
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS)
  const [recentAchievements, setRecentAchievements] = useState<RecentAchievement[]>([])

  function checkAchievements(updatedPlayer: Player, currentAchievements: Achievement[]): Achievement[] {
    const now = new Date()
    const when = now.toLocaleDateString("en-US", { month: "short", day: "numeric" })

    return currentAchievements.map((a) => {
      if (a.earned) return a

      let shouldEarn = false
      let progress: number | undefined = undefined

      switch (a.id) {
        case "first-session":
          shouldEarn = updatedPlayer.totalSessions >= 1
          break
        case "streak-7":
          shouldEarn = updatedPlayer.streak >= 7
          progress = Math.min(100, Math.round((updatedPlayer.streak / 7) * 100))
          break
        case "xp-1000":
          shouldEarn = updatedPlayer.totalXp >= 1000
          progress = Math.min(100, Math.round((updatedPlayer.totalXp / 1000) * 100))
          break
        case "xp-5000":
          shouldEarn = updatedPlayer.totalXp >= 5000
          progress = Math.min(100, Math.round((updatedPlayer.totalXp / 5000) * 100))
          break
        case "sessions-10":
          shouldEarn = updatedPlayer.totalSessions >= 10
          progress = Math.min(100, Math.round((updatedPlayer.totalSessions / 10) * 100))
          break
        case "marathon":
          shouldEarn = updatedPlayer.totalHours >= 10
          progress = Math.min(100, Math.round((updatedPlayer.totalHours / 10) * 100))
          break
        case "math-master":
          progress = a.progress
          break
        case "physics-hero":
          progress = a.progress
          break
        case "chinese-champ":
          progress = a.progress
          break
        case "study-warrior":
          shouldEarn = updatedPlayer.streak >= 30
          progress = Math.min(100, Math.round((updatedPlayer.streak / 30) * 100))
          break
      }

      if (shouldEarn) {
        return { ...a, earned: true, earnedAt: when, progress: undefined }
      }
      return progress !== undefined ? { ...a, progress } : a
    })
  }

  function completeSession(minutes: number, _subject: SubjectKey): SessionResult {
    const xpGained = xpForMinutes(minutes)
    let leveledUp = false
    let newLevel = player.level

    setWeeklyXp((s) => s + xpGained)

    let updatedPlayer: Player = player

    setPlayer((prev) => {
      const newTotalXp = prev.totalXp + xpGained
      newLevel = levelFromTotalXp(newTotalXp)
      leveledUp = newLevel > prev.level
      updatedPlayer = {
        ...prev,
        level: newLevel,
        xp: xpWithinLevel(newTotalXp),
        totalXp: newTotalXp,
        todayMinutes: prev.todayMinutes + minutes,
        totalHours: Math.round((prev.totalHours + minutes / 60) * 10) / 10,
        totalSessions: prev.totalSessions + 1,
      }
      return updatedPlayer
    })

    setDailyQuests((prev) =>
      prev.map((q) => {
        if (q.id === "d1") return { ...q, current: Math.min(q.goal, q.current + minutes) }
        if (q.id === "d2") return { ...q, current: Math.min(q.goal, q.current + xpGained) }
        if (q.id === "d3") return { ...q, current: Math.min(q.goal, q.current + 1) }
        return q
      })
    )

    setWeeklyQuests((prev) =>
      prev.map((q) => {
        if (q.id === "w1") {
          const currentHours = Math.round((q.current + minutes / 60) * 10) / 10
          return { ...q, current: Math.min(q.goal, currentHours) }
        }
        if (q.id === "w2") return { ...q, current: Math.min(q.goal, player.streak) }
        if (q.id === "w3") return { ...q, current: Math.min(q.goal, q.current + 1) }
        return q
      })
    )

    // Build updated player inline since setState is async
    const newTotalXp = player.totalXp + xpGained
    const freshPlayer: Player = {
      ...player,
      level: levelFromTotalXp(newTotalXp),
      xp: xpWithinLevel(newTotalXp),
      totalXp: newTotalXp,
      todayMinutes: player.todayMinutes + minutes,
      totalHours: Math.round((player.totalHours + minutes / 60) * 10) / 10,
      totalSessions: player.totalSessions + 1,
    }

    setAchievements((prev) => {
      const updated = checkAchievements(freshPlayer, prev)

      // Find newly earned ones and add to recent
      const newlyEarned = updated.filter(
        (a, i) => a.earned && !prev[i].earned
      )
      if (newlyEarned.length > 0) {
        const now = new Date()
        const when = now.toLocaleDateString("en-US", { month: "short", day: "numeric" })
        setRecentAchievements((r) => [
          ...newlyEarned.map((a) => ({
            id: a.id,
            title: a.title,
            icon: a.icon,
            accent: a.accent,
            when,
          })),
          ...r,
        ].slice(0, 5)) // keep latest 5
      }

      return updated
    })

    return { minutes, subject: _subject, xpGained, leveledUp, newLevel }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold text-foreground">
            Study <span className="text-primary">League</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-xp/15 px-3 py-1">
          <span className="h-2 w-2 rounded-full bg-xp" />
          <span className="font-display text-sm font-extrabold text-xp">{player.totalXp.toLocaleString()} XP</span>
        </div>
      </header>

      <main key={tab} className="flex-1 animate-slide-up-fade px-4 pb-28 pt-4">
        {tab === "home" && (
          <HomePage
            player={player}
            dailyQuests={dailyQuests}
            recentAchievements={recentAchievements}
            onStartSession={() => setTab("study")}
            onOpenLeague={() => setTab("league")}
          />
        )}
        {tab === "study" && <StudyPage onComplete={completeSession} />}
        {tab === "league" && (
          <LeaguePage
            youWeeklyXp={weeklyXp}
            youLevel={player.level}
            youName={player.name}
          />
        )}
        {tab === "profile" && (
          <ProfilePage
            player={player}
            dailyQuests={dailyQuests}
            weeklyQuests={weeklyQuests}
            achievements={achievements}
          />
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}