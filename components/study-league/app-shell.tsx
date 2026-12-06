"use client"

import { useCallback, useEffect, useState } from "react"
import { GraduationCap } from "lucide-react"
import { BottomNav, type TabKey } from "./bottom-nav"
import { HomePage } from "./home-page"
import { StudyPage } from "./study-page"
import { LeaguePage } from "./league-page"
import { ProfilePage } from "./profile-page"
import { Welcome } from "./welcome"
import { STORAGE_KEY, completeSession, loadGame, newGame, rollover, type GameState } from "@/lib/game"
import type { SubjectKey } from "@/lib/study-league-data"

/** Game state that is saved in the browser (localStorage) after every change. */
function useGame() {
  const [state, setState] = useState<GameState | null>(null)

  // Load once in the browser (localStorage does not exist on the server).
  useEffect(() => {
    let raw: string | null = null
    try {
      raw = window.localStorage.getItem(STORAGE_KEY)
    } catch {
      // private mode or storage blocked: play without saving
    }
    setState(loadGame(raw))
  }, [])

  // Save after every change.
  useEffect(() => {
    if (!state) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage full or blocked: keep playing in memory
    }
  }, [state])

  // A new day/week can start while the app is open (e.g. studying past midnight).
  useEffect(() => {
    const id = setInterval(() => setState((s) => (s ? rollover(s) : s)), 60_000)
    return () => clearInterval(id)
  }, [])

  return [state, setState] as const
}

export function AppShell() {
  const [tab, setTab] = useState<TabKey>("home")
  const [state, setState] = useGame()

  const finishSession = useCallback(
    (minutes: number, subject: SubjectKey) => {
      // Calculated from the current state, then stored, so the reward screen
      // and the saved progress always agree.
      const { state: next, result } = completeSession(state ?? newGame(), minutes, subject)
      setState(next)
      return result
    },
    [state, setState],
  )

  if (!state) {
    return <div className="min-h-screen bg-background" aria-busy="true" />
  }

  if (!state.name) {
    return <Welcome onDone={(name) => setState({ ...state, name })} />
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
          <span className="font-display text-sm font-extrabold text-xp">{state.totalXp.toLocaleString()} XP</span>
        </div>
      </header>

      <main key={tab} className="flex-1 animate-slide-up-fade px-4 pb-28 pt-4">
        {tab === "home" && (
          <HomePage state={state} onStartSession={() => setTab("study")} onOpenLeague={() => setTab("league")} />
        )}
        {tab === "study" && <StudyPage onComplete={finishSession} />}
        {tab === "league" && <LeaguePage state={state} />}
        {tab === "profile" && (
          <ProfilePage
            state={state}
            onRename={(name) => setState({ ...state, name })}
            onReset={() => setState({ ...newGame(), name: state.name })}
          />
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}
