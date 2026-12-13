# PathForge — AI Education & Career Intelligence

PathForge turns a student's resume into a personalized career roadmap and tracks their placement readiness through one shared **Skill Profile** and a live **Career Readiness Score (0–100)**:

`Resume Upload -> Skill Profile -> Career Match + Skill Gaps -> Learning Path -> Mock Interview -> Updated Readiness Score`

---

## Features

1. **Resume Analyzer (`/`)**
   - Drag-and-drop client-side PDF extraction (`pdfjs-dist`), paste-text input, and one-click **"Try with sample resume"** demo mode.
   - Extracts structured skills (grouped by category with 1–5 proficiency indicators), key projects, strengths, and actionable resume feedback via `POST /api/analyze-resume`.

2. **Career Match & Gap Analysis (`/careers`)**
   - Recommends top 5 fresher roles (`POST /api/career-match`) with animated match % rings, explainable matched vs. missing skills, demand level, and Indian fresher salary ranges (INR LPA).
   - Locking in a target role drives downstream learning plans and readiness calculations.

3. **Personalized Learning Path (`/roadmap`)**
   - Generates a week-by-week plan (`POST /api/learning-path`) tailored to missing skills, weekly study hours slider (`4–25 hrs/week`), and sprint duration (`4 / 8 / 12 weeks`).
   - Prioritizes free resources (YouTube, freeCodeCamp, official docs, NPTEL).
   - Checking off tasks raises the Readiness Score and marks matching missing skills as **Acquired**.

4. **AI Mock Interview Studio (`/interview`)**
   - Generates 5 targeted Technical, Behavioral, and Situational questions (`POST /api/generate-questions`) across Beginner / Intermediate / Advanced difficulty.
   - Evaluates each answer (`POST /api/evaluate-answer`) with scores for Clarity, Technical Accuracy, and Structure, strengths, improvements, and a model answer summary.
   - Ends with a Recharts competency radar chart and updates your Career Readiness Score.

5. **Readiness Intelligence Hub (`/dashboard`)**
   - Animated 0–100 **Career Readiness Score** computed as:
     - **Skill Match (40%)** — baseline role match plus acquired gap skills
     - **Roadmap Completion (30%)** — percentage of weekly tasks & mini-projects completed
     - **Interview Performance (30%)** — mock interview session performance
   - Score-over-time Recharts line chart, Next Best Action guidance card, and progress summary.

6. **Counselor Cohort View (`/counselor`)**
   - Seeded 30-student mock cohort (`src/data/cohort.json`) with branch filters, cohort skill-gap bar chart, placement-readiness distribution, and an explainable rule-based At-Risk Students table.

7. **Responsible AI & Privacy**
   - Resume data stays in browser `localStorage` (no database, no auth).
   - Built-in Responsible AI & Privacy modal disclosing AI limitations, potential bias, and guidance-only scoring.

---

## Tech Stack

- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS, shadcn/ui-style primitives, `lucide-react`
- **AI**: Google Gemini API (`gemini-3.5-flash-lite`) via server-side Next.js API routes with Zod schema validation, 1x malformed-JSON retry, and deterministic fallback data
- **PDF Parsing**: `pdfjs-dist` (browser-side extraction)
- **Charts**: `recharts`
- **State**: React Context + `localStorage` (`pathforge_state_v1`)

---

## Setup & Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Create `.env.local` from the example file:
```bash
cp .env.local.example .env.local
```
Set your Gemini API key in `.env.local`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
> **Note**: `GEMINI_API_KEY` is read **only on the server** inside Next.js API routes and is never exposed to the browser. If omitted (or if the API fails), PathForge gracefully serves verified fallback responses with a visible banner so live demos never break.

### 3. Run the development server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production build / Vercel deployment
```bash
npm run build
npm run start
```
To deploy on **Vercel**, push this repository, import it in Vercel, and add `GEMINI_API_KEY` under **Project Settings -> Environment Variables**.

---

## Architecture Overview

```text
src/
├── app/
│   ├── page.tsx                    # 1. Landing + Resume Analyzer
│   ├── careers/page.tsx            # 2. Career Match + Gap Analysis
│   ├── roadmap/page.tsx            # 3. Personalized Learning Path
│   ├── interview/page.tsx          # 4. AI Interview Prep
│   ├── dashboard/page.tsx          # 5. Readiness Intelligence Hub
│   ├── counselor/page.tsx          # 6. Counselor Cohort View
│   └── api/
│       ├── analyze-resume/route.ts
│       ├── career-match/route.ts
│       ├── learning-path/route.ts
│       ├── generate-questions/route.ts
│       └── evaluate-answer/route.ts
├── components/
│   ├── layout/                     # Persistent sidebar/topbar + Responsible AI modal
│   ├── careers/                    # Match % SVG ring
│   └── ui/                         # Button, Card, Badge, Progress, Skeleton
├── context/pathforge-context.tsx   # Shared state + localStorage sync + readiness history
├── data/cohort.json                # 30 seeded mock students
└── lib/
    ├── gemini.ts                   # Server-side Gemini 3.5 Flash-Lite JSON + retry + fallback
    ├── schemas.ts                  # Zod schemas & TypeScript interfaces
    ├── readiness.ts                # 40/30/30 readiness scoring & skill acquisition math
    ├── pdf-extract.ts              # Client-side pdfjs-dist extraction
    └── mock-data.ts                # Sample resume + structured fallbacks
```

---

## Screenshots

| Resume Analyzer | Career Matches |
|---|---|
| ![Resume Analyzer](./docs/screenshots/resume-analyzer.png) | ![Career Matches](./docs/screenshots/career-matches.png) |

| Learning Path | Mock Interview |
|---|---|
| ![Learning Path](./docs/screenshots/learning-path.png) | ![Mock Interview](./docs/screenshots/mock-interview.png) |

| Readiness Dashboard |
|---|
| ![Readiness Dashboard](./docs/screenshots/dashboard.png) |

---

## Demo

- **Live app:** <your-vercel-link>
- **Quick start:** open the app and click **Try with sample resume**.

---

## Responsible AI

- Resume data stays in the browser (`localStorage`); nothing is stored on a server.
- AI feedback and scores can contain errors or bias, so they are guidance, not decisions.
- Every recommendation shows its reasoning (matched vs. missing skills) so users can question it.
- The counselor view flags students for support, never for exclusion.

---

## Author

Built solo by **<Saiesha Gaonkar>** for **<SVC BUILDATHON 2026>**.