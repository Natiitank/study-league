"use client"

import { useState } from "react"
import { Flame, GraduationCap, Trophy, Zap } from "lucide-react"

/** First screen: ask for a name so the league shows the player, not "Jordan". */
export function Welcome({ onDone }: { onDone: (name: string) => void }) {
  const [name, setName] = useState("")
  const clean = name.trim().slice(0, 20)

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-8 bg-background px-6 py-10">
      <div className="animate-pop-in text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <GraduationCap className="h-11 w-11" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold text-foreground">
          Study <span className="text-primary">League</span>
        </h1>
        <p className="mt-2 text-pretty font-semibold text-muted-foreground">Turn studying into a game.</p>
      </div>

      <ul className="space-y-3">
        {[
          { icon: Zap, tone: "text-xp bg-xp/15", text: "Earn XP for every minute you focus" },
          { icon: Flame, tone: "text-flame bg-flame/10", text: "Build a daily streak" },
          { icon: Trophy, tone: "text-gold bg-gold/15", text: "Climb the weekly league" },
        ].map(({ icon: Icon, tone, text }) => (
          <li key={text} className="flex items-center gap-3 rounded-3xl border border-border bg-card p-3 shadow-sm">
            <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="font-bold text-foreground">{text}</span>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (clean) onDone(clean)
        }}
        className="space-y-3"
      >
        <label htmlFor="player-name" className="block font-display text-lg font-extrabold text-foreground">
          What should we call you?
        </label>
        <input
          id="player-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          autoComplete="given-name"
          placeholder="Your name"
          className="w-full rounded-2xl border-2 border-border bg-card px-4 py-3 font-bold text-foreground outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={!clean}
          className="w-full rounded-3xl bg-primary py-4 font-display text-lg font-extrabold text-primary-foreground shadow-lg shadow-primary/30 transition-transform active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
        >
          Let&apos;s go
        </button>
        <p className="text-center text-xs font-semibold text-muted-foreground">Your progress is saved on this device.</p>
      </form>
    </div>
  )
}
