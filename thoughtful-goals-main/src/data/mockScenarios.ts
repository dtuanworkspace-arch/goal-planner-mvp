import type { GoalData } from "./mock-data";

/**
 * Mock scenarios for Fake AI MVP demo.
 * - initial: No goal yet (null)
 * - generated: Full IELTS 7.5 study plan
 * - replanned: Same plan but Phase 1 deadlines moved 1 week later (user reported busy)
 */
export const SCENARIOS = {
  initial: null as GoalData | null,

  generated: {
    goal: {
      title: "Achieve IELTS 7.5 in 3 Months",
      description: "Focusing on Writing and Speaking skills. Comprehensive roadmap for band 7.5 target.",
      progress: 35,
      dateRange: "Oct 2024 — Jan 2025",
      metrics: [
        { label: "Reading", current: 1, target: 2, unit: "tasks" },
        { label: "Writing", current: 0, target: 4, unit: "tasks" },
        { label: "Speaking", current: 0, target: 1, unit: "tasks" },
        { label: "Listening", current: 0, target: 1, unit: "tasks" },
      ],
    },
    roadmap: [
      {
        phase_name: "Phase 1: Foundation (Week 1-4)",
        is_active: true,
        tasks: [
          {
            id: "t1",
            title: "Master the 'True/False/NG' Logic",
            status: "done",
            date: "Oct 27",
            description: "Understand the core differences between True, False, and Not Given. Practice identifying key paraphrases and logical traps in reading passages.",
            resources: [{ title: "Guide by Liz", url: "#" }],
            tags: ["Reading"],
            metricLabel: "Reading",
          },
          {
            id: "t2",
            title: "Practice Cambridge 16 - Test 1",
            status: "todo",
            date: "Oct 28",
            description: "Complete the full reading test under timed conditions (60 minutes). Review all wrong answers and note recurring mistake patterns.",
            resources: [{ title: "Cambridge 16 PDF", url: "#" }, { title: "Answer Keys", url: "#" }],
            tags: ["Urgent", "Reading"],
            metricLabel: "Reading",
          },
          {
            id: "t3",
            title: "Learn 50 Academic Collocations",
            status: "todo",
            date: "Oct 30",
            description: "Focus on high-frequency academic collocations from the AWL. Create flashcards and practice using them in sentences.",
            resources: [{ title: "AWL Vocabulary List", url: "#" }],
            tags: ["Vocabulary", "Writing"],
            metricLabel: "Writing",
          },
          {
            id: "t4",
            title: "Complete IELTS Writing Task 1 - Structure",
            status: "todo",
            date: "Nov 2",
            description: "Learn the 4-paragraph structure for Task 1. Practice describing graphs and charts with appropriate vocabulary.",
            resources: [{ title: "Task 1 Structure Guide", url: "#" }],
            tags: ["Writing"],
            metricLabel: "Writing",
          },
        ],
      },
      {
        phase_name: "Phase 2: Intensive Output (Week 5-8)",
        is_active: false,
        tasks: [
          {
            id: "t5",
            title: "Write 1 Essay per day (Task 2)",
            status: "todo",
            date: "Nov 15",
            description: "Practice writing Band 7+ essays. Focus on clear thesis statements, coherent paragraphs, and varied vocabulary.",
            resources: [{ title: "Band 9 Sample Essays", url: "#" }],
            tags: ["Writing", "Challenge"],
            metricLabel: "Writing",
          },
          {
            id: "t6",
            title: "Record Speaking Part 2 daily",
            status: "todo",
            date: "Nov 18",
            description: "Practice 2-minute monologues on random cue cards. Record, listen back, and identify filler words and grammar mistakes.",
            resources: [{ title: "Latest Cue Cards", url: "#" }],
            tags: ["Speaking"],
            metricLabel: "Speaking",
          },
        ],
      },
      {
        phase_name: "Phase 3: Mock & Refinement (Week 9-12)",
        is_active: false,
        tasks: [
          {
            id: "t7",
            title: "Full Listening Mock Test",
            status: "todo",
            date: "Dec 10",
            description: "Complete a full timed listening mock test. Analyze weak areas, focusing especially on Part 3 and Part 4.",
            resources: [{ title: "Listening Audio Tracks", url: "#" }],
            tags: ["Mock", "Listening"],
            metricLabel: "Listening",
          },
          {
            id: "t8",
            title: "Target Weak Areas - Writing Feedback",
            status: "todo",
            date: "Dec 15",
            description: "Get professional feedback on 2-3 essays. Focus on grammar and coherence.",
            resources: [{ title: "Writing Rubric", url: "#" }],
            tags: ["Writing", "Feedback"],
            metricLabel: "Writing",
          },
        ],
      },
    ],
  } satisfies GoalData,

  replanned: {
    goal: {
      title: "Achieve IELTS 7.5 in 3 Months",
      description: "Focusing on Writing and Speaking skills. Đã dời lịch do bạn bận.",
      progress: 30,
      dateRange: "Oct 2024 — Feb 2025",
      metrics: [
        { label: "Reading", current: 1, target: 2, unit: "tasks" },
        { label: "Writing", current: 0, target: 4, unit: "tasks" },
        { label: "Speaking", current: 0, target: 1, unit: "tasks" },
        { label: "Listening", current: 0, target: 1, unit: "tasks" },
      ],
    },
    roadmap: [
      {
        phase_name: "Phase 1: Foundation (Week 1-4) — Dời lịch",
        is_active: true,
        tasks: [
          {
            id: "t1",
            title: "Master the 'True/False/NG' Logic",
            status: "done",
            date: "Oct 29",
            description: "Understand the core differences between True, False, and Not Given. Practice identifying key paraphrases and logical traps in reading passages.",
            resources: [{ title: "Guide by Liz", url: "#" }],
            tags: ["Reading"],
            metricLabel: "Reading",
          },
          {
            id: "t2",
            title: "Practice Cambridge 16 - Test 1",
            status: "todo",
            date: "Oct 30",
            description: "Complete the full reading test under timed conditions (60 minutes). Review all wrong answers and note recurring mistake patterns.",
            resources: [{ title: "Cambridge 16 PDF", url: "#" }, { title: "Answer Keys", url: "#" }],
            tags: ["Urgent", "Reading"],
            metricLabel: "Reading",
            replanNote: "Moved from Oct 28 to give you more breathing room.",
          },
          {
            id: "t3",
            title: "Learn 50 Academic Collocations",
            status: "todo",
            date: "Nov 1",
            description: "Focus on high-frequency academic collocations from the AWL. Create flashcards and practice using them in sentences.",
            resources: [{ title: "AWL Vocabulary List", url: "#" }],
            tags: ["Vocabulary", "Writing"],
            metricLabel: "Writing",
            replanNote: "Shifted to Friday. Let's tackle this before the weekend.",
          },
          {
            id: "t4",
            title: "Complete IELTS Writing Task 1 - Structure",
            status: "todo",
            date: "Nov 4",
            description: "Learn the 4-paragraph structure for Task 1. Practice describing graphs and charts with appropriate vocabulary.",
            resources: [{ title: "Task 1 Structure Guide", url: "#" }],
            tags: ["Writing"],
            metricLabel: "Writing",
          },
        ],
      },
      {
        phase_name: "Phase 2: Intensive Output (Week 6-9)",
        is_active: false,
        tasks: [
          {
            id: "t5",
            title: "Write 1 Essay per day (Task 2)",
            status: "todo",
            date: "Nov 22",
            description: "Practice writing Band 7+ essays. Focus on clear thesis statements, coherent paragraphs, and varied vocabulary.",
            resources: [{ title: "Band 9 Sample Essays", url: "#" }],
            tags: ["Writing", "Challenge"],
            metricLabel: "Writing",
          },
          {
            id: "t6",
            title: "Record Speaking Part 2 daily",
            status: "todo",
            date: "Nov 25",
            description: "Practice 2-minute monologues on random cue cards. Record, listen back, and identify filler words and grammar mistakes.",
            resources: [{ title: "Latest Cue Cards", url: "#" }],
            tags: ["Speaking"],
            metricLabel: "Speaking",
          },
        ],
      },
      {
        phase_name: "Phase 3: Mock & Refinement (Week 10-13)",
        is_active: false,
        tasks: [
          {
            id: "t7",
            title: "Full Listening Mock Test",
            status: "todo",
            date: "Dec 17",
            description: "Complete a full timed listening mock test. Analyze weak areas, focusing especially on Part 3 and Part 4.",
            resources: [{ title: "Listening Audio Tracks", url: "#" }],
            tags: ["Mock", "Listening"],
            metricLabel: "Listening",
          },
          {
            id: "t8",
            title: "Target Weak Areas - Writing Feedback",
            status: "todo",
            date: "Dec 22",
            description: "Get professional feedback on 2-3 essays. Focus on grammar and coherence.",
            resources: [{ title: "Writing Rubric", url: "#" }],
            tags: ["Writing", "Feedback"],
            metricLabel: "Writing",
          },
        ],
      },
    ],
  } satisfies GoalData,
} as const;