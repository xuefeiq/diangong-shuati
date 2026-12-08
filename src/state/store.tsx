import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { questionMap } from '../lib/bank.ts'
import { clearPersisted, loadPersisted, saveDay, saveExam, saveFavorite, saveSession, saveSettings, saveStat } from '../lib/db.ts'
import { dayStreak, todayKey } from '../lib/exam.ts'
import {
  defaultSettings,
  type DayStat,
  type ExamRecord,
  type QuestionStat,
  type Session,
  type SessionMode,
  type Settings,
} from '../lib/types.ts'

interface StoreValue {
  ready: boolean
  error: string | null
  settings: Settings
  stats: Record<string, QuestionStat>
  favorites: string[]
  days: Record<string, DayStat>
  exams: ExamRecord[]
  session: Session | null
  todayAnswered: number
  todayCorrect: number
  totalAnswered: number
  totalCorrect: number
  streak: number
  wrongIds: string[]
  trickyIds: string[]
  updateSettings: (patch: Partial<Settings>) => void
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
  startSession: (session: Session) => void
  patchSession: (recipe: (session: Session) => Session) => void
  clearSession: () => void
  recordAnswer: (questionId: string, correct: boolean, mode: SessionMode) => boolean
  commitExam: (exam: ExamRecord) => void
  clearAll: () => Promise<void>
}

const StoreContext = createContext<StoreValue | null>(null)

function emptyStat(id: string): QuestionStat {
  return { id, correct: 0, wrong: 0, reviewStreak: 0, inWrongBook: false, lastAt: Date.now() }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [stats, setStats] = useState<Record<string, QuestionStat>>({})
  const [favorites, setFavorites] = useState<string[]>([])
  const [days, setDays] = useState<Record<string, DayStat>>({})
  const [exams, setExams] = useState<ExamRecord[]>([])
  const [session, setSession] = useState<Session | null>(null)
  const queue = useRef(Promise.resolve())
  const favoriteSet = useRef(new Set<string>())
  const statsRef = useRef<Record<string, QuestionStat>>({})
  const daysRef = useRef<Record<string, DayStat>>({})
  const savedExamIds = useRef(new Set<string>())

  useEffect(() => {
    let cancelled = false
    loadPersisted()
      .then((data) => {
        if (cancelled) return
        if (data.settings) setSettings(data.settings)
        const statMap: Record<string, QuestionStat> = {}
        for (const stat of data.stats) statMap[stat.id] = stat
        setStats(statMap)
        statsRef.current = statMap
        const dayMap: Record<string, DayStat> = {}
        for (const day of data.days) dayMap[day.date] = day
        setDays(dayMap)
        daysRef.current = dayMap
        setExams(data.exams)
        savedExamIds.current = new Set(data.exams.map((item) => item.id))
        setFavorites(data.favorites)
        favoriteSet.current = new Set(data.favorites)
        if (data.session) {
          const ids = data.session.questionIds.filter((id) => questionMap.has(id))
          if (ids.length > 0) {
            const index = Math.min(data.session.index, ids.length - 1)
            setSession({ ...data.session, questionIds: ids, index })
          }
        }
        setReady(true)
      })
      .catch(() => {
        if (!cancelled) {
          setError('本地学习记录没有打开。可以先刷题，但进度可能存不住。')
          setReady(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme
    document.documentElement.dataset.font = settings.font
    const color = settings.theme === 'dark' ? '#101417' : '#ffffff'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
  }, [settings.font, settings.theme])

  const enqueue = useCallback((task: () => Promise<void>) => {
    queue.current = queue.current.then(task).catch(() => undefined)
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch }
      enqueue(() => saveSettings(next))
      return next
    })
  }, [enqueue])

  const toggleFavorite = useCallback((id: string) => {
    const on = !favoriteSet.current.has(id)
    if (on) favoriteSet.current.add(id)
    else favoriteSet.current.delete(id)
    setFavorites([...favoriteSet.current])
    enqueue(() => saveFavorite(id, on))
  }, [enqueue])

  const isFavorite = useCallback((id: string) => favoriteSet.current.has(id), [])

  const startSession = useCallback((next: Session) => {
    setSession(next)
    enqueue(() => saveSession(next))
  }, [enqueue])

  const patchSession = useCallback((recipe: (current: Session) => Session) => {
    setSession((current) => {
      if (!current) return current
      const next = recipe(current)
      enqueue(() => saveSession(next))
      return next
    })
  }, [enqueue])

  const clearSession = useCallback(() => {
    setSession(null)
    enqueue(() => saveSession(null))
  }, [enqueue])

  const recordAnswer = useCallback((questionId: string, correct: boolean, mode: SessionMode) => {
    const prev = statsRef.current[questionId] ?? emptyStat(questionId)
    const next: QuestionStat = {
      ...prev,
      lastAt: Date.now(),
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
    }
    let removed = false
    if (!correct) {
      next.inWrongBook = true
      next.reviewStreak = 0
    } else if (mode === 'wrong' || mode === 'tricky') {
      next.reviewStreak = prev.reviewStreak + 1
      if (prev.inWrongBook && next.reviewStreak >= 2) {
        next.inWrongBook = false
        next.reviewStreak = 0
        removed = true
      }
    }
    statsRef.current = { ...statsRef.current, [questionId]: next }
    setStats(statsRef.current)
    enqueue(() => saveStat(next))
    const date = todayKey()
    const prevDay = daysRef.current[date] ?? { date, answered: 0, correct: 0 }
    const nextDay = {
      date,
      answered: prevDay.answered + 1,
      correct: prevDay.correct + (correct ? 1 : 0),
    }
    daysRef.current = { ...daysRef.current, [date]: nextDay }
    setDays(daysRef.current)
    enqueue(() => saveDay(nextDay))
    return removed
  }, [enqueue])

  const commitExam = useCallback((exam: ExamRecord) => {
    if (savedExamIds.current.has(exam.id)) return
    savedExamIds.current.add(exam.id)
    for (const item of exam.items) {
      if (item.blank) continue
      recordAnswer(item.questionId, item.correct, 'exam')
    }
    setExams((current) => [exam, ...current.filter((item) => item.id !== exam.id)])
    setSession(null)
    enqueue(async () => {
      await saveExam(exam)
      await saveSession(null)
    })
  }, [enqueue, recordAnswer])

  const clearAll = useCallback(async () => {
    await clearPersisted()
    favoriteSet.current = new Set()
    statsRef.current = {}
    daysRef.current = {}
    setSettings(defaultSettings)
    setStats({})
    setFavorites([])
    setDays({})
    setExams([])
    savedExamIds.current = new Set()
    setSession(null)
  }, [])

  const today = todayKey()
  const todayStat = days[today]
  const totalAnswered = Object.values(stats).reduce((sum, item) => sum + item.correct + item.wrong, 0)
  const totalCorrect = Object.values(stats).reduce((sum, item) => sum + item.correct, 0)
  const wrongIds = Object.values(stats).filter((item) => item.inWrongBook).map((item) => item.id)
  const trickyIds = Object.values(stats)
    .filter((item) => item.wrong >= 2)
    .sort((a, b) => b.wrong - a.wrong || b.lastAt - a.lastAt)
    .map((item) => item.id)

  const value = useMemo<StoreValue>(() => ({
    ready,
    error,
    settings,
    stats,
    favorites,
    days,
    exams,
    session,
    todayAnswered: todayStat?.answered ?? 0,
    todayCorrect: todayStat?.correct ?? 0,
    totalAnswered,
    totalCorrect,
    streak: dayStreak(Object.keys(days).filter((date) => (days[date]?.answered ?? 0) > 0)),
    wrongIds,
    trickyIds,
    updateSettings,
    toggleFavorite,
    isFavorite,
    startSession,
    patchSession,
    clearSession,
    recordAnswer,
    commitExam,
    clearAll,
  }), [
    ready, error, settings, stats, favorites, days, exams, session,
    todayStat?.answered, todayStat?.correct, totalAnswered, totalCorrect,
    wrongIds, trickyIds, updateSettings, toggleFavorite, isFavorite,
    startSession, patchSession, clearSession, recordAnswer, commitExam, clearAll,
  ])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('学习记录还没有准备好')
  return value
}
