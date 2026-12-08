export type QuestionType = 'single' | 'multi' | 'judge'
export type FontSize = 'sm' | 'md' | 'lg' | 'xl'
export type ThemeMode = 'light' | 'dark'
export type SessionMode =
  | 'sequential'
  | 'random'
  | 'chapter'
  | 'judge'
  | 'single'
  | 'wrong'
  | 'tricky'
  | 'favorite'
  | 'search'
  | 'exam'

export interface Option {
  key: string
  text: string
}

export interface Question {
  id: string
  category: string
  chapter: string
  type: QuestionType
  stem: string
  options: Option[]
  answer: string[]
  explanation: string
  source: string
}

export interface ChapterInfo {
  id: string
  name: string
  count: number
}

export interface BankSource {
  id: string
  title: string
  note: string
  url: string
}

export interface Settings {
  font: FontSize
  shuffle: boolean
  haptic: boolean
  theme: ThemeMode
}

export interface QuestionStat {
  id: string
  correct: number
  wrong: number
  reviewStreak: number
  inWrongBook: boolean
  lastAt: number
}

export interface DayStat {
  date: string
  answered: number
  correct: number
}

export interface AnswerDraft {
  selected: string[]
  graded: boolean
  marked: boolean
}

export interface Session {
  id: string
  mode: SessionMode
  title: string
  questionIds: string[]
  index: number
  startedAt: number
  deadlineAt: number | null
  optionOrder: Record<string, string[]>
  answers: Record<string, AnswerDraft>
  chapterId: string | null
}

export interface ExamItem {
  questionId: string
  selected: string[]
  marked: boolean
  optionOrder: string[]
  correct: boolean
  blank: boolean
}

export interface ExamRecord {
  id: string
  at: number
  durationSec: number
  score: number
  total: number
  passed: boolean
  autoSubmitted: boolean
  correctCount: number
  wrongCount: number
  blankCount: number
  judgeCorrect: number
  judgeTotal: number
  singleCorrect: number
  singleTotal: number
  items: ExamItem[]
}

export const defaultSettings: Settings = {
  font: 'md',
  shuffle: true,
  haptic: true,
  theme: 'light',
}
