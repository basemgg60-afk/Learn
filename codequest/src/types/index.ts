export type PathId = "python" | "js" | "cpp";

export type LessonType = "fill-blank" | "write-code" | "debug" | "goal";

export interface Explanation {
  intro: string;
  definition: string;
  example: {
    code: string;
    output: string;
  };
  analogy: string;
  warning?: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  concept: string;
  explanation: Explanation;
  story: string;
  goal: string;
  starterCode: string;
  expectedOutput: string;
  testCases?: { input?: string; expected: string }[];
  hints: string[];
  xpReward: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  timeLimit?: number;
  blanks?: string[]; // for fill-blank
}

export interface Path {
  id: PathId;
  name: string;
  languages: string[];
  color: string;
  description: string;
  totalLevels: number;
  lessons: Lesson[];
}

export interface UserProgress {
  currentPath: PathId | null;
  xp: number;
  level: number;
  streak: number;
  completedLessons: string[];
  badges: string[];
  lastActive: string;
}
