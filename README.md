# 🎮 Study League

**Turn studying into a game.** A mobile-first web app that helps university students stay
motivated with XP, levels, streaks, quests, achievement badges and a weekly league.

Built for the **HSIYC Gamification Design Competition 2026**.

| Home | Study | Reward | League | Profile |
|---|---|---|---|---|
| ![Home](home.png) | ![Study setup](study-setup.png) | ![Reward](study-reward.png) | ![League](league.png) | ![Profile](profile.png) |

## ✨ Features

- ⏱️ **Focus timer**: pick a subject and a duration (5–120 min); pause, resume or finish early
- ⭐ **XP**: 10 XP per minute studied, +50 bonus for a 25-minute focus block
- 📈 **Levels and titles**: from *Rookie Scholar* to *Study Legend*
- 🔥 **Daily streak** that grows each day you study and resets if you skip a day
- 🎯 **Daily and weekly quests** that pay bonus XP when completed
- 🏅 **10 achievement badges** with progress bars (sessions, XP, hours, streaks, subjects)
- 🏆 **Weekly league** with a reset countdown, plus Bronze → Silver → Gold → Diamond tiers by level
- 📊 **Profile** with study time per subject
- 💾 **Saved on your device** (localStorage): no account needed, works offline once loaded

## 🧠 How it works

All game rules live in [`lib/game.ts`](lib/game.ts) as plain functions. The app only saves
facts (minutes, XP, dates); levels, quests, badges and ranks are calculated from them, so they
can't drift out of sync. The timer uses real clock times, so it stays correct even when the
browser slows down a background tab.

```
app/                  Next.js App Router: layout, page, global styles
components/study-league/
  app-shell.tsx       state, saving, navigation
  welcome.tsx         first-run name screen
  home-page.tsx       level card, stats, daily challenge
  study-page.tsx      timer + reward screen
  league-page.tsx     leaderboard, tiers, countdown
  profile-page.tsx    stats, quests, badges, reset
  primitives.tsx      cards, XP bar, progress ring, avatar
lib/
  game.ts             game rules (XP, streaks, quests, achievements, saving)
  study-league-data.ts  subjects, levels, quests, badges, league tiers
```

## 🚀 Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000 (it is designed for a phone-sized screen).

## 🛠️ Built with

Next.js · React · TypeScript · Tailwind CSS · lucide icons · canvas-confetti

## 🔭 Next ideas

- Real classmates and friend groups (cloud sync), instead of sample players
- Cross-device progress
- Study-break reminders and AI study suggestions

## 👤 Author

**Natnael Negussie** · Harbin Institute of Technology, Shenzhen (HITSZ)
