export interface ScorecardWithRelations {
  id: string;
  title: string;
  description: string | null;
  status: string;
  slug: string;
  theme: string;
  leadCapture: boolean;
  createdAt: Date;
  updatedAt: Date;
  questions: QuestionWithOptions[];
  responses: Response[];
  ranges: ResultRange[];
  _count?: { responses: number };
}

export interface QuestionWithOptions {
  id: string;
  scorecardId: string;
  text: string;
  order: number;
  category: string | null;
  options: Option[];
}

export interface Option {
  id: string;
  questionId: string;
  text: string;
  points: number;
  order: number;
}

export interface ResultRange {
  id: string;
  scorecardId: string;
  min: number;
  max: number;
  title: string;
  description: string;
  color: string;
}

export interface Response {
  id: string;
  scorecardId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  company: string | null;
  phone: string | null;
  answers: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  tier: string;
  categoryScores: string | null;
  completedAt: Date;
}

export interface QuizAnswer {
  questionId: string;
  optionId: string;
  points: number;
}

export interface AnalyticsData {
  totalLeads: number;
  started: number;
  finished: number;
  completionRate: number;
  conversionRate: number;
  dailyLeads: { date: string; count: number }[];
  scoreTiers: { name: string; value: number; color: string }[];
  categoryScores: { category: string; avgScore: number; avgMax: number; percentage: number }[];
  recentResponses: Response[];
}