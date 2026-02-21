export interface Metric {
  label: string;
  current: number;
  target: number;
  unit?: string;
  rules?: {
    done: number;
    not_done: number;
    pending: number;
    stop: number;
  };
}

export interface Task {
  id: string;
  title: string;
  type: "video" | "audio" | "document" | "exercise";
  status: "pending" | "todo" | "doing" | "done" | "not_done" | "stop";
  duration: string;
  description?: string;
  metricLabel?: string; 
  isMockTest?: boolean; 
  externalLink?: string;
  date?: string;
  tags?: string[];
  resources?: { title: string; url: string }[];
}

export interface Phase {
  id?: string; // Đã thêm id
  phase_name: string;
  is_active?: boolean;
  tasks: Task[];
}

// Tùy theo cách ông đang viết, đảm bảo phần goal có id nhé:
export interface GoalData {
  goal: {
    id?: string; // Đã thêm id
    title: string;
    description: string;
    progress: number;
    dateRange?: string;
    startDate?: string;
    endDate?: string;
    metrics: Metric[];
  };
  roadmap: Phase[];
  chatHistory: any[];
}

export const ieltsGoal: GoalData = {
  goal: {
    title: "Achieve IELTS 7.5 in 3 Months",
    description: "Focusing on Writing and Speaking skills.",
    progress: 35,
    dateRange: "Oct 2024 — Jan 2025",
    metrics: [
      { label: "Mock Reading", current: 6.5, target: 7.5 },
      { label: "Vocab Size", current: 2500, target: 4000 },
    ],
  },
  roadmap: [
    {
      id: "phase-1",
      phase_name: "Phase 1: Foundation (Week 1-4)",
      is_active: true,
      tasks: [
        {
          id: "t1",
          title: "Master the 'True/False/NG' Logic",
          type: "document",
          status: "done",
          duration: "60m",
          date: "Oct 27",
          description:
            "Understand the core differences between True, False, and Not Given. Practice identifying key paraphrases and logical traps in reading passages.",
          resources: [{ title: "Guide by Liz", url: "#" }],
        },
        {
          id: "t2",
          title: "Practice Cambridge 16 - Test 1",
          type: "document",
          status: "todo",
          duration: "60m",
          date: "Oct 28",
          description:
            "Complete the full reading test under timed conditions (60 minutes). Review all wrong answers and note recurring mistake patterns.",
          tags: ["Urgent", "Reading"],
        },
        {
          id: "t3",
          title: "Learn 50 Academic Collocations",
          type: "document",
          status: "todo",
          duration: "30m",
          date: "Oct 30",
          description:
            "Focus on high-frequency academic collocations from the AWL. Create flashcards and practice using them in sentences.",
          tags: ["Vocabulary"],
        },
      ],
    },
    {
      phase_name: "Phase 2: Intensive Output (Week 5-8)",
      is_active: false,
      tasks: [
        {
          id: "t4",
          title: "Write 1 Essay per day (Task 2)",
          type: "document",
          status: "todo",
          duration: "45m",
          date: "Nov 15",
          description:
            "Practice writing Band 7+ essays. Focus on clear thesis statements, coherent paragraphs, and varied vocabulary.",
        },
        {
          id: "t5",
          title: "Record Speaking Part 2 daily",
          type: "audio",
          status: "todo",
          duration: "30m",
          date: "Nov 18",
          description:
            "Practice 2-minute monologues on random cue cards. Record, listen back, and identify filler words and grammar mistakes.",
          tags: ["Speaking"],
        },
      ],
    },
  ],
  chatHistory: [],
};

export const guitarGoal: GoalData = {
  goal: {
    title: "Learn Guitar Basics in 2 Months",
    description: "From zero to playing 5 songs confidently.",
    progress: 12,
    dateRange: "Feb 2025 — Apr 2025",
    metrics: [
      { label: "Chords Mastered", current: 3, target: 12 },
      { label: "Songs Learned", current: 0, target: 5 },
    ],
  },
  roadmap: [
    {
      phase_name: "Phase 1: Learn Chords (Week 1-3)",
      is_active: true,
      tasks: [
        {
          id: "g1",
          title: "Learn open chords: G, C, D, Em",
          type: "exercise",
          status: "done",
          duration: "30m",
          date: "Feb 5",
          description:
            "Master the four most common open chords. Practice clean transitions between each pair for 10 minutes daily.",
          resources: [{ title: "JustinGuitar Beginner Course", url: "#" }],
        },
        {
          id: "g2",
          title: "Practice chord transitions (1 min changes)",
          type: "exercise",
          status: "todo",
          duration: "15m",
          date: "Feb 8",
          description:
            "Set a timer for 1 minute and count how many clean chord changes you can make. Target: 30+ per minute.",
          tags: ["Daily Practice"],
        },
      ],
    },
    {
      phase_name: "Phase 2: Play Songs (Week 4-8)",
      is_active: false,
      tasks: [
        {
          id: "g3",
          title: "Learn 'Wonderwall' - Full Song",
          type: "video",
          status: "todo",
          duration: "45m",
          date: "Mar 1",
          description:
            "Break the song into verse, chorus, and bridge sections. Master each section before combining.",
          tags: ["Song"],
        },
        {
          id: "g4",
          title: "Learn basic strumming patterns",
          type: "exercise",
          status: "todo",
          duration: "20m",
          date: "Mar 5",
          description:
            "Practice down-up patterns, syncopation, and muted strums. Apply to known chord progressions.",
        },
      ],
    },
  ],
  chatHistory: [],
};
