import type {
  AnswerEvaluation,
  CareerMatchResponse,
  GenerateQuestionsResponse,
  LearningPathResponse,
  ResumeProfile,
  WeeklyPlan,
} from "./schemas";

export const SAMPLE_RESUME_TEXT = `AARAV SHARMA
Bengaluru, India | aarav.sharma@example.edu | github.com/aarav-dev | linkedin.com/in/aarav-sharma

EDUCATION
B.Tech in Computer Science & Engineering, PES University (2022 - 2026)
CGPA: 8.4 / 10.0 | Relevant Coursework: Data Structures, DBMS, Operating Systems, Machine Learning Basics

TECHNICAL SKILLS
Languages: Python, JavaScript, TypeScript, SQL, Java (basic)
Web & Frameworks: React, Next.js, Tailwind CSS, HTML5, CSS3, Node.js (basic)
Data & Tools: Pandas, NumPy, Matplotlib, Git, GitHub, VS Code, Excel, Power BI (basic)

PROJECTS
1. Campus Placement Tracker (React, Tailwind CSS, REST API)
   - Built a responsive dashboard for 120+ students to track company drives and interview rounds.
   - Reduced manual spreadsheet updates by implementing filterable status tables.

2. E-Commerce Customer Churn Analysis (Python, Pandas, SQL, Matplotlib)
   - Cleaned 15,000+ transaction rows using Pandas and wrote SQL queries to segment repeat buyers.
   - Visualized cohort retention curves and identified top 3 churn indicators.

3. NoteFlow Markdown Editor (TypeScript, React, localStorage)
   - Created a keyboard-first study notes app with live preview and tag search.

INTERNSHIP & LEADERSHIP
- Web Development Intern, FinTech Campus Club (May 2025 - Jul 2025): Built landing pages and fixed 14 UI responsiveness bugs.
- Core Coordinator, Open Source Student Chapter: Mentored 30 freshmen on Git workflows.
`;

export const FALLBACK_RESUME_PROFILE: ResumeProfile = {
  name: "Aarav Sharma",
  education: "B.Tech in Computer Science & Engineering, PES University (2022–2026) • CGPA 8.4/10",
  skills: [
    { name: "Python", category: "Programming", level: 4 },
    { name: "JavaScript", category: "Programming", level: 4 },
    { name: "TypeScript", category: "Programming", level: 3 },
    { name: "SQL", category: "Data & Databases", level: 4 },
    { name: "React", category: "Frontend", level: 4 },
    { name: "Next.js", category: "Frontend", level: 3 },
    { name: "Tailwind CSS", category: "Frontend", level: 4 },
    { name: "Pandas & NumPy", category: "Data & Analytics", level: 3 },
    { name: "Git & GitHub", category: "Tools", level: 4 },
    { name: "Power BI", category: "Data & Analytics", level: 2 },
    { name: "Node.js", category: "Backend", level: 2 },
  ],
  projects: [
    "Campus Placement Tracker — React + Tailwind dashboard used by 120+ students for drive tracking.",
    "E-Commerce Customer Churn Analysis — SQL & Pandas analysis over 15,000+ rows with cohort visualizations.",
    "NoteFlow Markdown Editor — TypeScript keyboard-first study notes app with live preview.",
  ],
  strengths: [
    "Rare dual foundation across modern React/TypeScript frontend and Python/SQL data analysis.",
    "Quantified project outcomes (120+ student users, 15,000+ analyzed rows, 14 UI bugs resolved).",
    "Demonstrated teamwork and ownership via internship and open-source mentoring.",
  ],
  resume_feedback: [
    {
      issue: "Missing measurable performance or business impact in NoteFlow project",
      suggestion:
        "Add a concrete metric (e.g., load time improvement, test coverage, or active peer users) to elevate the bullet.",
    },
    {
      issue: "Cloud deployment and automated testing skills are absent",
      suggestion:
        "Deploy your React/Next.js projects on Vercel with live demo links and add basic unit tests (Vitest/Playwright).",
    },
    {
      issue: "Skills section mixes proficiency levels without clear separation",
      suggestion:
        "Group skills by Frontend, Data, and Tools, and highlight your strongest production stack at the top.",
    },
  ],
};

export const FALLBACK_CAREER_MATCH: CareerMatchResponse = {
  roles: [
    {
      role: "Frontend Developer",
      match_percent: 78,
      matched_skills: ["React", "TypeScript", "JavaScript", "Tailwind CSS", "Next.js", "Git & GitHub"],
      missing_skills: ["Automated Testing (Jest/RTL)", "Web Accessibility (WCAG)", "State Management (Zustand/Redux)"],
      why_this_fits:
        "Your React, TypeScript, and Tailwind projects plus your internship bug-fix experience directly match entry-level frontend expectations.",
      avg_fresher_salary_inr: "₹5.5 – ₹9.0 LPA",
      demand_level: "High",
    },
    {
      role: "Data Analyst",
      match_percent: 74,
      matched_skills: ["SQL", "Python", "Pandas & NumPy", "Power BI", "Excel"],
      missing_skills: ["Statistics & A/B Testing", "Tableau / Advanced DAX", "Data Storytelling Case Studies"],
      why_this_fits:
        "Your 15,000-row customer churn SQL/Pandas project proves hands-on analytical thinking suited for entry-level analyst teams.",
      avg_fresher_salary_inr: "₹4.8 – ₹8.0 LPA",
      demand_level: "High",
    },
    {
      role: "Product Analyst",
      match_percent: 69,
      matched_skills: ["SQL", "Python", "Power BI", "React"],
      missing_skills: ["Product Metrics & Funnels", "A/B Experimentation", "Mixpanel / Amplitude"],
      why_this_fits:
        "Combining UI product sense from building student apps with SQL cohort analysis gives you a strong edge for product analytics.",
      avg_fresher_salary_inr: "₹6.0 – ₹10.0 LPA",
      demand_level: "High",
    },
    {
      role: "QA Automation Engineer",
      match_percent: 62,
      matched_skills: ["JavaScript", "TypeScript", "Python", "Git & GitHub"],
      missing_skills: ["Playwright / Selenium", "API Testing (Postman)", "CI/CD Pipelines"],
      why_this_fits:
        "Your UI debugging internship and multi-language scripting make transitioning into automated end-to-end testing straightforward.",
      avg_fresher_salary_inr: "₹4.2 – ₹7.0 LPA",
      demand_level: "Medium",
    },
    {
      role: "Junior ML Engineer",
      match_percent: 56,
      matched_skills: ["Python", "Pandas & NumPy", "SQL"],
      missing_skills: ["Scikit-learn & Modeling", "Feature Engineering", "Model Deployment (FastAPI)"],
      why_this_fits:
        "You have the Python data-wrangling foundation; adding supervised ML pipelines and FastAPI serving closes the gap.",
      avg_fresher_salary_inr: "₹6.5 – ₹11.0 LPA",
      demand_level: "Emerging",
    },
  ],
};

export function buildFallbackLearningPath(
  roleName: string,
  durationWeeks: 4 | 8 | 12,
  hoursPerWeek: number
): LearningPathResponse {
  const isData = /data|analyst|ml/i.test(roleName);
  const templateWeeks: WeeklyPlan[] = isData
    ? [
        {
          week: 1,
          focus: "SQL Mastery & Analytical Queries",
          topics: ["Window Functions (ROW_NUMBER, RANK)", "CTEs & Subqueries", "Query Optimization Basics"],
          resources: [
            { title: "SQL for Data Analytics — freeCodeCamp", type: "YouTube", url_hint: "https://www.youtube.com/watch?v=HXV3zeQKqGY" },
            { title: "Mode SQL Tutorial (Intermediate & Advanced)", type: "Interactive Docs", url_hint: "https://mode.com/sql-tutorial/" },
          ],
          mini_project: "Write 10 cohort & funnel retention SQL queries on an open retail dataset.",
          estimated_hours: hoursPerWeek,
        },
        {
          week: 2,
          focus: "Statistics & A/B Testing Foundations",
          topics: ["Descriptive Stats & Distributions", "Hypothesis Testing & p-values", "A/B Test Sample Sizing"],
          resources: [
            { title: "NPTEL Introductory Statistics for Data Science", type: "NPTEL Course", url_hint: "https://nptel.ac.in/courses" },
            { title: "StatQuest: Hypothesis Testing & A/B Testing", type: "YouTube", url_hint: "https://www.youtube.com/@statquest" },
          ],
          mini_project: "Analyze a simulated landing-page A/B test in Python and write a 1-page recommendation.",
          estimated_hours: hoursPerWeek,
        },
        {
          week: 3,
          focus: "BI Dashboards & Data Storytelling (Power BI / DAX)",
          topics: ["Data Modeling & Star Schema", "Calculated Measures with DAX", "Executive KPI Dashboard Design"],
          resources: [
            { title: "Microsoft Learn: Power BI Guided Learning", type: "Official Docs", url_hint: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi" },
            { title: "freeCodeCamp Power BI Full Course", type: "YouTube", url_hint: "https://www.youtube.com/@freecodecamp" },
          ],
          mini_project: "Build an interactive 3-page Sales & Churn Dashboard with drill-through filters.",
          estimated_hours: hoursPerWeek,
        },
        {
          week: 4,
          focus: "End-to-End Case Study & Portfolio Polish",
          topics: ["Product Metrics & Funnels", "Data Storytelling Case Studies", "Mock SQL + Case Interview Practice"],
          resources: [
            { title: "Kaggle Datasets for Portfolio Case Studies", type: "Practice Platform", url_hint: "https://www.kaggle.com/datasets" },
            { title: "DataLemur Free SQL Interview Questions", type: "Practice Platform", url_hint: "https://datalemur.com/questions" },
          ],
          mini_project: "Publish a complete GitHub + Notion case study explaining business impact and SQL notebooks.",
          estimated_hours: hoursPerWeek,
        },
      ]
    : [
        {
          week: 1,
          focus: "Modern TypeScript & React Architecture",
          topics: ["Discriminated Unions & Generics", "Custom Hooks & Performance Memoization", "State Management (Zustand/Redux)"],
          resources: [
            { title: "React Official Docs — Learn React", type: "Official Docs", url_hint: "https://react.dev/learn" },
            { title: "Total TypeScript Beginners Tutorial", type: "Free Course", url_hint: "https://www.totaltypescript.com/tutorials" },
          ],
          mini_project: "Refactor a multi-step form with typed Zustand store and optimistic UI states.",
          estimated_hours: hoursPerWeek,
        },
        {
          week: 2,
          focus: "Automated Testing (Jest / React Testing Library)",
          topics: ["Unit Testing Pure Helpers", "Component Integration Tests with RTL", "Mocking API Requests Safely"],
          resources: [
            { title: "Testing Library Official Docs", type: "Official Docs", url_hint: "https://testing-library.com/docs/react-testing-library/intro/" },
            { title: "freeCodeCamp React Testing Tutorial", type: "YouTube", url_hint: "https://www.youtube.com/@freecodecamp" },
          ],
          mini_project: "Add 80%+ test coverage to your Placement Tracker search and filter flows.",
          estimated_hours: hoursPerWeek,
        },
        {
          week: 3,
          focus: "Web Accessibility (WCAG) & Core Web Vitals",
          topics: ["Keyboard Navigation & Focus Management", "Semantic HTML & ARIA Landmarks", "Lighthouse & Bundle Optimization"],
          resources: [
            { title: "web.dev Learn Accessibility", type: "Official Docs", url_hint: "https://web.dev/learn/accessibility" },
            { title: "NPTEL Human-Computer Interaction", type: "NPTEL Course", url_hint: "https://nptel.ac.in/courses" },
          ],
          mini_project: "Audit and fix all keyboard, contrast, and screen-reader issues in a Next.js app to hit 95+ Lighthouse.",
          estimated_hours: hoursPerWeek,
        },
        {
          week: 4,
          focus: "Full-Stack Integration, CI/CD & Production Polish",
          topics: ["Next.js Server Actions & API Error Handling", "GitHub Actions CI Lint + Test", "Live Deployment & Case Study README"],
          resources: [
            { title: "Next.js App Router Official Tutorial", type: "Official Docs", url_hint: "https://nextjs.org/learn" },
            { title: "Vercel Deployment Quickstart", type: "Official Docs", url_hint: "https://vercel.com/docs" },
          ],
          mini_project: "Ship a tested, accessible Next.js capstone project with live demo URL and architecture diagram.",
          estimated_hours: hoursPerWeek,
        },
      ];

  // Expand cleanly to 8 or 12 weeks if requested
  const weeks: WeeklyPlan[] = [];
  for (let i = 0; i < durationWeeks; i++) {
    const base = templateWeeks[i % templateWeeks.length];
    const cycle = Math.floor(i / templateWeeks.length);
    weeks.push({
      ...base,
      week: i + 1,
      focus: cycle === 0 ? base.focus : `${base.focus} (Applied Sprint ${cycle + 1})`,
      estimated_hours: hoursPerWeek,
    });
  }

  return { weeks };
}

export function buildFallbackQuestions(
  role: string,
  difficulty: string
): GenerateQuestionsResponse {
  const isData = /data|analyst|ml/i.test(role);
  if (isData) {
    return {
      questions: [
        {
          id: "q1",
          type: "Technical",
          skill_focus: "SQL & Data Modeling",
          question: `(${difficulty}) Explain the difference between WHERE and HAVING in SQL, and how you would find the top 3 products by revenue per category using window functions.`,
        },
        {
          id: "q2",
          type: "Technical",
          skill_focus: "Data Cleaning & Python",
          question: `(${difficulty}) When analyzing a 15,000+ row customer dataset with missing values and duplicate timestamps, what systematic steps do you take in Pandas before drawing conclusions?`,
        },
        {
          id: "q3",
          type: "Situational",
          skill_focus: "Metric Ambiguity",
          question: `A product manager notices daily active users dropped 12% yesterday while sign-ups stayed flat. How do you investigate the root cause in the first 30 minutes?`,
        },
        {
          id: "q4",
          type: "Behavioral",
          skill_focus: "Communication & Impact",
          question: `Tell me about a project where your initial data analysis revealed something unexpected. How did you communicate that insight to non-technical teammates?`,
        },
        {
          id: "q5",
          type: "Situational",
          skill_focus: "Experimentation",
          question: `You are asked to measure whether a new onboarding checklist improves 7-day retention for ${role} stakeholders. What success metrics and guardrails would you define?`,
        },
      ],
    };
  }

  return {
    questions: [
      {
        id: "q1",
        type: "Technical",
        skill_focus: "React & State",
        question: `(${difficulty}) How does React decide when to re-render a component, and when would you reach for memoization versus restructuring component state?`,
      },
      {
        id: "q2",
        type: "Technical",
        skill_focus: "TypeScript & API Safety",
        question: `(${difficulty}) How do you safely type and validate JSON responses from an external API in TypeScript so runtime crashes do not reach the UI?`,
      },
      {
        id: "q3",
        type: "Situational",
        skill_focus: "Debugging Performance",
        question: `Users report that a dashboard table with 500 rows lags noticeably when typing in a search filter. Walk me through how you diagnose and fix the bottleneck.`,
      },
      {
        id: "q4",
        type: "Behavioral",
        skill_focus: "Collaboration",
        question: `Describe a time you fixed a tricky bug or UI issue under a deadline. How did you prioritize what to test before shipping?`,
      },
      {
        id: "q5",
        type: "Situational",
        skill_focus: "Accessibility & Quality",
        question: `As a ${role}, how would you ensure a new modal or form workflow is fully usable for keyboard-only and screen-reader users?`,
      },
    ],
  };
}

export function buildFallbackEvaluation(answer: string): AnswerEvaluation {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const baseScore = words < 15 ? 4 : words < 40 ? 6 : 8;
  return {
    score_out_of_10: baseScore,
    clarity: Math.min(10, baseScore + 0.5),
    technical_accuracy: baseScore,
    structure: Math.max(3, baseScore - 0.5),
    strengths:
      words >= 20
        ? [
            "Addresses the core prompt directly with relevant terminology.",
            "Shows practical familiarity from hands-on project work.",
          ]
        : ["Concise opening statement addressing the question."],
    improvements: [
      "Structure your answer using Context -> Action -> Outcome (STAR) or Step-by-Step trade-offs.",
      "Include one concrete example or metric from your resume projects to back up your claim.",
    ],
    model_answer_summary:
      "A strong fresher response defines the core concept clearly in 1-2 sentences, walks through concrete implementation or debugging steps, mentions edge cases/trade-offs, and anchors it to a real project example.",
  };
}
