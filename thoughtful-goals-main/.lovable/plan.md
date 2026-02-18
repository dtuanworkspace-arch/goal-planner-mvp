

# Goal Planner MVP — Refined Implementation Plan

## Design Philosophy
Radical Minimalism inspired by Tana, Notion, and Obsidian. White/light gray background (#F9F9FB), dark text (#37352F), Inter font, hierarchy through font weight and whitespace — no visual clutter.

---

## Layout: Three-Panel Architecture

### 1. Left Sidebar (Fixed, 240px)
- Minimal nav links: **Home**, **My Goals**, **Archives** — each with a subtle Lucide icon
- Primary **"+ New Goal"** button at the top — opens a creation modal (see below)
- Clean, quiet aesthetic — no borders, just spacing

### 2. Main Canvas (Flexible, Center)
The core workspace — stays clean and distraction-free:

- **Goal Header** — Large editable H1 title, subtle date-range badge, status indicator
- **Progress Bar** — Ultra-thin minimalist line at the very top showing overall progress
- **Metrics Row** — Inline display of success metrics (e.g., "Mock Reading: 6.5 → 7.5") with small visual indicators
- **Roadmap Phases** — Each phase is a collapsible section:
  - Phase header with name and active/inactive styling
  - Tasks as bullet/node-style items (Tana-like)
  - Round checkboxes with subtle check animation
  - Tags as minimal badges ("Urgent", "Reading")
  - **Click a task** → Opens the Right Panel in **Detail Mode** showing that task's description, resources, and metadata
  - **Hover a task** → Floating action menu with "Edit" and "Chat with AI" — clicking "Chat" switches the Right Panel to **Chat Mode** with context about that task

### 3. Right Panel (Collapsible, 320px) — Dual-Mode
The Right Panel has two modes, toggled by user actions:

- **Detail Mode** — Triggered by clicking a task in the Main Canvas. Shows:
  - Task title, status, date
  - Description text
  - Resource links
  - A "Chat about this" button to switch to Chat Mode
- **Chat Mode** — Triggered by "Check-in" button, Cmd+K, or "Chat with AI" from a task. Shows:
  - Chat-style AI Coach interface
  - Text input at the bottom
  - If entered from a task, pre-fills context about that task
- Panel can be closed with an X button, keeping the canvas full-width

---

## Goal Creation Flow (Simulated)

1. Click **"+ New Goal"** in the sidebar → Opens a clean **Modal/Dialog**
2. Modal contains: Goal title input, optional description textarea
3. Click **"Generate Plan"** inside the modal → Shows a loading spinner with "AI is building your roadmap..." text for ~2 seconds
4. After loading completes → Modal closes, the app state swaps to a **second mock dataset** ("Learn Guitar Basics in 2 Months" with its own phases, tasks, and metrics) — demonstrating a full state change
5. The previous IELTS data is replaced, showing the app works dynamically

---

## Action Buttons

- **"+ New Goal"** — In sidebar, opens the creation modal
- **"Check-in"** — Floating action button (bottom-right) that opens the Right Panel in Chat Mode
- **Cmd+K** — Keyboard shortcut that also opens Chat Mode
- **"Re-plan"** — Secondary button in the goal header, visible when progress is off-track

---

## Mock Data Sets

**Dataset 1 (Default):** "Achieve IELTS 7.5 in 3 Months" — the provided JSON with 2 phases, metrics, and tasks

**Dataset 2 (After "Generate Plan"):** "Learn Guitar Basics in 2 Months" — a second mock dataset with different phases (e.g., "Phase 1: Learn Chords", "Phase 2: Play Songs"), tasks, and metrics (e.g., "Chords Mastered: 3 → 12")

---

## Data & State

All UI rendered from React state — no backend needed. State switches between the two mock datasets to demonstrate the creation flow.

---

## Pages

1. **Home / Goal View** — The main three-panel layout with the goal roadmap
2. **404 Page** — Already exists

---

## What This MVP Does NOT Include
- Actual AI responses (chat is simulated/placeholder)
- User authentication or database
- Voice input
- Multiple simultaneous goals
- Drag-and-drop reordering

