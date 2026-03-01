# Mission Control — AI-Powered Manager Dashboard

A dark-themed, AI-augmented command centre for digital and operations managers. Mission Control unifies emails, projects, messages, and KPI signals into a single view with AI summarisation, prioritisation, and a conversational assistant—so you can see what matters and act faster.

---

## Features

- **📊 Dashboard** — AI morning briefing (typewriter effect), KPI metric cards with trend and severity, Priority Inbox (cross-source urgent items), and Quick Project Status with progress and risk.
- **📧 Emails** — List/detail layout with sentiment indicators, AI analysis per email (category, sentiment, suggested action, key entities), and relative timestamps.
- **📁 Projects** — Visual project cards with status badges, progress bars, latest milestone, and expandable AI Risk Summary with suggested actions. Status filter (All / On Track / At Risk / Delayed / Completed).
- **💬 Messages** — Slack-style channel list and feed; AI Channel Summary banner per channel; urgent flags and “AI flagged” indicators for manager-relevant messages.
- **🔔 Alerts (Action Items)** — AI-extracted action list from all sources with priority, source, and due/suggested timeframe; checkboxes with strikethrough; **Generate Weekly Digest** modal with copy-paste-ready team summary email.
- **🤖 AI Chat Widget** — Floating assistant (bottom-right) with welcome message and hardcoded smart responses for focus, risks, emails, team morale, compliance, and budget. Typing indicator and smooth animations.
- **🎨 UX** — Dark command-centre aesthetic, glassmorphism cards, hover effects, skeleton loaders, toast notifications (Dashboard), empty states, and responsive sidebar (auto-collapse &lt; 1024px).

---

## Tech Stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Framework    | React 19 + Vite 7                   |
| Routing      | React Router v7                     |
| Styling      | Tailwind CSS v4 + `@tailwindcss/vite` |
| Animation    | Framer Motion                       |
| Icons        | Lucide React                        |
| Fonts        | Outfit (headings), DM Sans (body), JetBrains Mono (data) |

---

## How to Run

```bash
npm install
npm run dev
```

Open **http://localhost:3000**. The dev server uses a fixed port to avoid conflicts.

Build for production:

```bash
npm run build
npm run preview
```

---

## AI Features

Mission Control uses AI-style logic (currently hardcoded/deterministic) to demonstrate how an AI-augmented dashboard can support managers:

- **Summarisation** — Morning briefing and per-channel message summaries; weekly digest email; AI analysis cards on each email (category, sentiment, suggested action, key entities).
- **Prioritisation** — Priority Inbox ranks urgent items across emails and messages; KPI cards show severity (critical/warning) and trend; action items are ordered by priority and source.
- **Sentiment analysis** — Emails get a sentiment label (urgent/negative, needs attention, positive, informational) and a coloured dot in the list; AI analysis suggests follow-up actions.
- **Cross-source action extraction** — The Alerts page presents a single list of tasks derived from emails, messages, projects, and signals (e.g. “Reply to Sarah…”, “Approve GxP sign-off…”, “Review budget…”), with source and timeframe.
- **Conversational assistant** — The chat widget answers in natural language about focus for the day, project risks, email snapshot, team morale, compliance, and budget, with a typing indicator and consistent tone.

These flows are built so they can later be wired to real LLM APIs (e.g. OpenAI) for live, context-aware responses.

---

## Design Decisions

**Dark command-centre aesthetic** — The UI uses a deep navy background (`#0B1120`), dark sidebar (`#111827`), and glassmorphism panels to evoke a mission-control or ops-room feel. This choice:

- Reduces glare and supports long sessions.
- Aligns with “mission-critical” tools (aviation, space, NOC dashboards) and signals seriousness and focus.
- Lets teal (`#06D6A0`) and amber/red severity cues stand out for quick scanning.
- Keeps the experience cohesive and professional for judges and stakeholders.

Typography (Outfit for headings, DM Sans for body, JetBrains Mono for numbers) and subtle motion (page transitions, hover, typing indicator) keep the interface clear and polished without feeling playful.

---

## Future Enhancements

- **Real-time data integration** — Replace static JSON with live feeds (email API, Jira/Linear, Slack, metrics) and optional WebSocket updates for alerts and KPIs.
- **OpenAI (or similar) API integration** — Drive the morning briefing, email analyses, channel summaries, risk summaries, action extraction, and chat responses from an LLM with RAG over the user’s data.
- **What-if scenario modelling** — “If we slip Patient Portal by 2 weeks, how does that affect compliance and budget?” with AI-generated impact notes and suggested trade-offs.
- **Voice briefing mode** — One-tap audio summary of the day’s priorities and risks (e.g. TTS or voice API) for managers on the go.

---

*Mission Control — see what matters, act with confidence.*
