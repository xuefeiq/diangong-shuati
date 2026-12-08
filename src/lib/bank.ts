import raw from '../data/bank.json' with { type: 'json' }
import type { BankSource, ChapterInfo, Question, QuestionType } from './types.ts'

interface TrickyEntry {
  id: string
  tags: string[]
}

interface BankFile {
  chapters: ChapterInfo[]
  sources: BankSource[]
  corrections: number
  builtinTricky: TrickyEntry[]
  questions: Array<Omit<Question, 'type'> & { type: string }>
}

const file = raw as BankFile

function asType(value: string): QuestionType {
  if (value === 'single' || value === 'multi' || value === 'judge') return value
  return 'single'
}

export const questions: Question[] = file.questions.map((item) => ({
  ...item,
  type: asType(item.type),
}))

export const chapters: ChapterInfo[] = file.chapters
export const sources: BankSource[] = file.sources
export const correctionCount = file.corrections
export const builtinTricky: TrickyEntry[] = file.builtinTricky
export const trickyTagById = new Map(builtinTricky.map((item) => [item.id, item.tags]))

export const questionMap = new Map(questions.map((item) => [item.id, item]))

export const chapterName = new Map(chapters.map((item) => [item.id, item.name]))

export function questionsInChapter(chapterId: string) {
  return questions.filter((item) => item.chapter === chapterId)
}

export function sameAnswer(selected: string[], answer: string[]) {
  if (selected.length !== answer.length) return false
  const left = [...selected].sort().join('\u0001')
  const right = [...answer].sort().join('\u0001')
  return left === right
}

export function orderedOptions(question: Question, order: string[] | undefined) {
  if (!order?.length) return question.options
  const map = new Map(question.options.map((item) => [item.key, item]))
  const next = order.map((key) => map.get(key)).filter((item) => item != null)
  return next.length === question.options.length ? next : question.options
}

export function typeLabel(type: QuestionType) {
  if (type === 'judge') return '判断题'
  if (type === 'multi') return '多选题'
  return '单选题'
}
