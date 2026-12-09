---
name: Rozgar
description: A calm, Apple-style interface for day work. Light canvas, white cards, one blue accent, springs that follow the finger.
colors:
  canvas: "#F4F4F6"
  card: "#FFFFFF"
  ink: "#1C1C1E"
  ink-2: "#636366"
  ink-3: "#8E8E93"
  fill: "#E9E9EC"
  fill-2: "#F0F0F3"
  accent: "#0B6EF5"
  accent-deep: "#0A5BD0"
  accent-tint: "#E6F0FE"
  good: "#178043"
  bad: "#D92D20"
  warn: "#A15C07"
typography:
  family: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, Roboto, Noto Sans Devanagari, system-ui"
  body: "17px / 1.55"
  title: "32-36px bold, tight tracking for Latin only (never Devanagari)"
rounded:
  card: 22px
  sheet: 28px
  control: 16px
  pill: 9999px
---

# Design System: Rozgar

## Overview
Apple-style, light only. Content sits on white cards over a gray canvas. Controls are pills. Chrome (header, tab bar, toasts, sheets) is translucent. The one accent is blue; green, red and amber appear only as status.

## Rules
- The daily wage is the largest number on any job card (34px semibold).
- Press feedback on pointer-down: scale 0.97 (`.press`).
- Sheets and switches use springs with no bounce; a flick projects momentum, so a fast downward swipe dismisses.
- Header gets a hairline only after the page scrolls.
- Status is always icon plus word, never colour alone.
- Respect `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast: more`.
- Hindi is the default language. No negative tracking on Devanagari.
- Demo data is labelled: footer note on every app screen, "नमूना / Sample" on the home cards.

## Components
Defined in `frontend/src/components/ui.jsx`: Btn (primary, dark, ghost, danger, plain; sm/md/lg), Card, Field, Chip, Switch, Wage, StatusPill, Avatar, Notice, Sheet, Toast, EmptyState, ErrorState, BoardSkeleton.
