import { questions } from './bank.ts'
import type { Question, Session, SessionMode } from './types.ts'

/** 多地应急管理部门公开口径，见关于页。 */
export const EXAM_RULES = {
  total: 100,
  judgeCount: 70,
  singleCount: 30,
  minutes: 120,
  passScore: 80,
  point: 1,
}

export function shuffle<T>(list: readonly T[]): T[] {
  const next = [...list]
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const current = next[index]
    next[index] = next[swap] as T
    next[swap] = current as T
  }
  return next
}

export function todayKey(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remain = seconds % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remain).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(remain).padStart(2, '0')}`
}

export function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp)
}

function optionOrderFor(list: Question[], enabled: boolean) {
  const order: Record<string, string[]> = {}
  if (!enabled) return order
  for (const question of list) {
    if (question.type === 'judge') continue
    order[question.id] = shuffle(question.options.map((item) => item.key))
  }
  return order
}

export function createSession(input: {
  mode: SessionMode
  title: string
  list: Question[]
  shuffleOptions: boolean
  chapterId?: string
  timed?: boolean
}): Session {
  const list = input.list
  return {
    id: `s-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    mode: input.mode,
    title: input.title,
    questionIds: list.map((item) => item.id),
    index: 0,
    startedAt: Date.now(),
    deadlineAt: input.timed ? Date.now() + EXAM_RULES.minutes * 60 * 1000 : null,
    optionOrder: optionOrderFor(list, input.shuffleOptions),
    answers: {},
    chapterId: input.chapterId ?? null,
  }
}

export function drawExamPaper() {
  const judges = shuffle(questions.filter((item) => item.type === 'judge')).slice(0, EXAM_RULES.judgeCount)
  const singles = shuffle(questions.filter((item) => item.type === 'single')).slice(0, EXAM_RULES.singleCount)
  if (judges.length < EXAM_RULES.judgeCount || singles.length < EXAM_RULES.singleCount) {
    return null
  }
  return [...judges, ...singles]
}

export function dayStreak(dates: string[], today = todayKey()) {
  const set = new Set(dates)
  const cursor = new Date(`${today}T12:00:00+08:00`)
  if (!set.has(today)) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (set.has(todayKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}
