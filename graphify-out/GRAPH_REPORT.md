# Graph Report - . (2026-08-02)

## Corpus Check

- Corpus is ~23,993 words - fits in a single context window. You may not need a graph.

## Summary

- 207 nodes · 302 edges · 18 communities (10 shown, 8 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)

- Expo SDK Dependencies
- Fasting History UI
- App Config and Icons
- Active Fast Screen
- Protocol Selection Flow
- Package Metadata
- App Setup and Store Init
- Data Schema and Seeding
- TypeScript Config
- Agent Guidance Docs
- App Entry Point
- Android Background Icon
- Android Foreground Icon
- Android Monochrome Icon
- Favicon Asset
- App Icon Asset
- Splash Icon Asset

## God Nodes (most connected - your core abstractions)

1. `expo` - 12 edges
2. `Box` - 12 edges
3. `Text` - 12 edges
4. `Theme` - 7 edges
5. `expo-router` - 6 edges
6. `useActiveFast()` - 6 edges
7. `store` - 6 edges
8. `adaptiveIcon` - 5 edges
9. `plugins` - 5 edges
10. `scripts` - 5 edges

## Surprising Connections (you probably didn't know these)

- `RootLayout()` --calls--> `requestNotificationPermission()` [EXTRACTED]
  app/_layout.tsx → src/services/notificationService.ts
- `RootLayout()` --calls--> `initStore()` [EXTRACTED]
  app/_layout.tsx → src/store/store.ts
- `RootLayout()` --calls--> `useCustomFonts()` [EXTRACTED]
  app/_layout.tsx → src/theme/fonts.ts
- `HistoryScreen()` --calls--> `useFastingHistory()` [EXTRACTED]
  src/features/history/HistoryScreen.tsx → src/features/history/useFastingHistory.ts
- `StatCardProps` --references--> `Theme` [EXTRACTED]
  src/features/history/StatCard.tsx → src/theme/theme.ts

## Import Cycles

- None detected.

## Communities (18 total, 8 thin omitted)

### Community 0 - "Expo SDK Dependencies"

Cohesion: 0.04
Nodes (45): expo, expo-build-properties, expo-dev-client, expo-font, @expo-google-fonts/hanken-grotesk, @expo-google-fonts/plus-jakarta-sans, expo-notifications, expo-router (+37 more)

### Community 1 - "Fasting History UI"

Cohesion: 0.10
Nodes (27): ColorKey, IconCircle(), IconCircleProps, accentColors, ColorKey, HistoryEntryCard(), HistoryEntryCardProps, formatDayLabel() (+19 more)

### Community 2 - "App Config and Icons"

Cohesion: 0.07
Nodes (26): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, edgeToEdgeEnabled, package, projectId (+18 more)

### Community 3 - "Active Fast Screen"

Cohesion: 0.19
Nodes (12): ActiveFastScreen(), formatTimeParts(), AnimatedCircle, FastingRing(), FastingRingProps, FastStatus, useActiveFast(), cancelFastingNotification() (+4 more)

### Community 4 - "Protocol Selection Flow"

Cohesion: 0.19
Nodes (10): expo-router, AnimatedPressable, PrimaryButton(), PrimaryButtonProps, CustomProtocolSheet(), CustomProtocolSheetProps, styles, ProtocolSelectionScreen() (+2 more)

### Community 5 - "Package Metadata"

Cohesion: 0.13
Nodes (14): devDependencies, @types/react, typescript, main, name, private, scripts, android (+6 more)

### Community 6 - "App Setup and Store Init"

Cohesion: 0.27
Nodes (9): RootLayout(), requestNotificationPermission(), queries, seedProtocols(), db, initStore(), persister, store (+1 more)

### Community 7 - "Data Schema and Seeding"

Cohesion: 0.23
Nodes (8): useFastingHistory(), ProtocolAccent, ProtocolLevel, ProtocolRow, SessionRow, SessionStatus, defaultProtocols, calculateStreak()

### Community 8 - "TypeScript Config"

Cohesion: 0.40
Nodes (4): expo/tsconfig.base, compilerOptions, strict, extends

## Knowledge Gaps

- **86 isolated node(s):** `styles`, `name`, `slug`, `version`, `orientation` (+81 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `plugins` connect `App Config and Icons` to `Protocol Selection Flow`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Why does `expo-router` connect `Protocol Selection Flow` to `Fasting History UI`, `App Config and Icons`, `Active Fast Screen`, `App Setup and Store Init`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **What connects `styles`, `name`, `slug` to the rest of the system?**
  _86 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Expo SDK Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `Fasting History UI` be split into smaller, more focused modules?**
  _Cohesion score 0.09871794871794871 - nodes in this community are weakly interconnected._
- **Should `App Config and Icons` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `Package Metadata` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
