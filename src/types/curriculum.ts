export type SectionKind = 'lesson' | 'chapter-review' | 'review-preview';

export interface GraphPresetSpec {
  expr: string;
  label?: string;
  chapterTool?: 1 | 2 | 3 | 4;
  c?: number;
  delta?: number;
  x0?: number;
  a?: number;
  b?: number;
  n?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  newtonMode?: boolean;
  newtonX0?: number;
}

export interface FormulaItem {
  label: string;
  latex: string;
  note: string;
  proof?: string;
  graphTest?: GraphPresetSpec;
}

export interface WorkedExampleStep {
  title: string;
  latex?: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: WorkedExampleStep[];
  answerLatex: string;
  graphTest?: GraphPresetSpec;
}

export interface PitfallItem {
  misconception: string;
  correction: string;
}

export interface PracticeQuestion {
  id: string;
  type: 'mcq' | 'numeric' | 'symbolic';
  prompt: string;
  promptLatex?: string;
  options?: string[];
  correctOptionIndex?: number;
  correctNumeric?: number;
  correctExpr?: string; // For symbolic equivalence checking via mathjs
  tolerance?: number;
  placeholder?: string;
  unit?: string;
  hint: string;
  solutionSteps: string[];
}

export interface LessonSection {
  id: string;
  chapterId: 1 | 2 | 3 | 4;
  code: string;
  titleEn: string;
  titleId: string;
  page: number;
  estimatedMinutes: number;
  kind: SectionKind;
  subtitle: string;
  intuition: string[];
  formulas: FormulaItem[];
  examples: WorkedExample[];
  pitfalls: PitfallItem[];
  defaultGraph: GraphPresetSpec;
  questions: PracticeQuestion[];
}

export interface ChapterMeta {
  id: 1 | 2 | 3 | 4;
  number: number;
  titleEn: string;
  titleId: string;
  startPage: number;
  summary: string;
  sections: LessonSection[];
}

export interface QuizScoreRecord {
  answered: number;
  correct: number;
  total: number;
  bestCorrect: number;
}
