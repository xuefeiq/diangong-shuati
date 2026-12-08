import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { DayStat, ExamRecord, QuestionStat, Session, Settings } from './types.ts'

interface DrillDB extends DBSchema {
  settings: { key: string; value: Settings }
  session: { key: string; value: Session }
  stats: { key: string; value: QuestionStat }
  days: { key: string; value: DayStat }
  exams: { key: string; value: ExamRecord }
  favorites: { key: string; value: number }
}

let database: Promise<IDBPDatabase<DrillDB>> | null = null

function getDb() {
  if (!database) {
    database = openDB<DrillDB>('electrician-drill', 1, {
      upgrade(db) {
        db.createObjectStore('settings')
        db.createObjectStore('session')
        db.createObjectStore('stats')
        db.createObjectStore('days')
        db.createObjectStore('exams')
        db.createObjectStore('favorites')
      },
    })
  }
  return database
}

export async function loadPersisted() {
  const db = await getDb()
  const [settings, session, stats, days, exams, favoriteKeys] = await Promise.all([
    db.get('settings', 'app'),
    db.get('session', 'current'),
    db.getAll('stats'),
    db.getAll('days'),
    db.getAll('exams'),
    db.getAllKeys('favorites'),
  ])
  return {
    settings: settings ?? null,
    session: session ?? null,
    stats,
    days,
    exams: exams.sort((a, b) => b.at - a.at),
    favorites: favoriteKeys.map(String),
  }
}

export async function saveSettings(settings: Settings) {
  const db = await getDb()
  await db.put('settings', settings, 'app')
}

export async function saveSession(session: Session | null) {
  const db = await getDb()
  if (!session) {
    await db.delete('session', 'current')
    return
  }
  await db.put('session', session, 'current')
}

export async function saveStat(stat: QuestionStat) {
  const db = await getDb()
  await db.put('stats', stat, stat.id)
}

export async function saveDay(day: DayStat) {
  const db = await getDb()
  await db.put('days', day, day.date)
}

export async function saveExam(exam: ExamRecord) {
  const db = await getDb()
  const existing = await db.get('exams', exam.id)
  if (existing) return existing
  await db.put('exams', exam, exam.id)
  return exam
}

export async function saveFavorite(id: string, on: boolean) {
  const db = await getDb()
  if (on) await db.put('favorites', Date.now(), id)
  else await db.delete('favorites', id)
}

export async function clearPersisted() {
  const db = await getDb()
  const tx = db.transaction(['settings', 'session', 'stats', 'days', 'exams', 'favorites'], 'readwrite')
  await Promise.all([
    tx.objectStore('settings').clear(),
    tx.objectStore('session').clear(),
    tx.objectStore('stats').clear(),
    tx.objectStore('days').clear(),
    tx.objectStore('exams').clear(),
    tx.objectStore('favorites').clear(),
    tx.done,
  ])
}
