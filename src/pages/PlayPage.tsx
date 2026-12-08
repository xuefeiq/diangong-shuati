import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { QuestionCard } from '../components/QuestionCard.tsx'
import { ConfirmDialog } from '../components/Ui.tsx'
import { IconStar } from '../components/Icons.tsx'
import { questionMap, sameAnswer } from '../lib/bank.ts'
import { EXAM_RULES, formatDuration } from '../lib/exam.ts'
import { useStore } from '../state/store.tsx'
import type { ExamRecord, Question } from '../lib/types.ts'

function backTarget(mode: string) {
  if (mode === 'exam') return '/exam'
  if (mode === 'chapter') return '/chapters'
  if (mode === 'search') return '/search'
  if (mode === 'wrong') return '/wrong'
  if (mode === 'favorite') return '/favorites'
  if (mode === 'tricky') return '/tricky'
  if (mode === 'sequential' || mode === 'random' || mode === 'judge' || mode === 'single') return '/basic'
  return '/'
}

function buzz(enabled: boolean) {
  if (!enabled || !navigator.vibrate) return
  navigator.vibrate(12)
}

export function PlayPage() {
  const navigate = useNavigate()
  const store = useStore()
  const session = store.session
  const [now, setNow] = useState(0)
  const [sheet, setSheet] = useState(false)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [toast, setToast] = useState('')
  const [summary, setSummary] = useState(false)
  const submittedRef = useRef(false)
  const gradingRef = useRef<string | null>(null)

  useEffect(() => {
    if (session?.mode !== 'exam') return undefined
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(timer)
  }, [session?.mode, session?.id])

  const question: Question | undefined = session ? questionMap.get(session.questionIds[session.index] ?? '') : undefined
  const draft = session && question ? session.answers[question.id] : undefined
  const remainMs = session?.deadlineAt ? session.deadlineAt - now : 0

  const blankCount = useMemo(() => {
    if (!session) return 0
    return session.questionIds.filter((id) => !(session.answers[id]?.selected.length)).length
  }, [session])

  function submitExam(auto: boolean) {
    if (!session || session.mode !== 'exam' || submittedRef.current) return
    submittedRef.current = true
    const items = session.questionIds.map((id) => {
      const current = questionMap.get(id)
      const answer = session.answers[id]
      const selected = answer?.selected ?? []
      const blank = selected.length === 0
      const correct = current ? sameAnswer(selected, current.answer) : false
      return {
        questionId: id,
        selected,
        marked: answer?.marked ?? false,
        optionOrder: session.optionOrder[id] ?? [],
        correct,
        blank,
      }
    })
    const correctCount = items.filter((item) => item.correct).length
    const exam: ExamRecord = {
      id: session.id,
      at: Date.now(),
      durationSec: Math.round((Date.now() - session.startedAt) / 1000),
      score: correctCount,
      total: items.length,
      passed: correctCount >= EXAM_RULES.passScore,
      autoSubmitted: auto,
      correctCount,
      wrongCount: items.filter((item) => !item.blank && !item.correct).length,
      blankCount: items.filter((item) => item.blank).length,
      judgeCorrect: items.filter((item) => questionMap.get(item.questionId)?.type === 'judge' && item.correct).length,
      judgeTotal: items.filter((item) => questionMap.get(item.questionId)?.type === 'judge').length,
      singleCorrect: items.filter((item) => questionMap.get(item.questionId)?.type === 'single' && item.correct).length,
      singleTotal: items.filter((item) => questionMap.get(item.questionId)?.type === 'single').length,
      items,
    }
    store.commitExam(exam)
    navigate(`/result/${exam.id}`, { replace: true })
  }

  useEffect(() => {
    if (session?.mode === 'exam' && session.deadlineAt && remainMs <= 0) {
      submitExam(true)
    }
    // 只在倒计时到点时交卷
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainMs, session?.id, session?.mode])

  if (!session || !question) {
    return (
      <div className="page">
        <div className="stack">
          <div className="empty">
            <h2>没有进行中的练习</h2>
            <p>从题库首页选一种练法，或直接开始模拟考试。</p>
            <button type="button" className="btn primary" onClick={() => navigate('/')}>回题库</button>
          </div>
        </div>
      </div>
    )
  }

  const active = session
  const currentQuestion = question
  const revealed = active.mode !== 'exam' && Boolean(draft?.graded)
  const locked = revealed
  const selected = draft?.selected ?? []

  const writeAnswer = (nextSelected: string[], graded: boolean) => {
    store.patchSession((current) => ({
      ...current,
      answers: {
        ...current.answers,
        [currentQuestion.id]: {
          selected: nextSelected,
          graded,
          marked: current.answers[currentQuestion.id]?.marked ?? false,
        },
      },
    }))
  }

  const choose = (key: string) => {
    if (locked) return
    buzz(store.settings.haptic)
    if (currentQuestion.type === 'multi') {
      const next = selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key]
      writeAnswer(next, false)
      return
    }
    if (active.mode === 'exam') {
      writeAnswer([key], false)
      return
    }
    if (gradingRef.current === currentQuestion.id) return
    gradingRef.current = currentQuestion.id
    writeAnswer([key], true)
    const removed = store.recordAnswer(currentQuestion.id, sameAnswer([key], currentQuestion.answer), active.mode)
    if (removed) setToast('连续答对 2 次，已移出错题本')
  }

  const confirmMulti = () => {
    if (selected.length === 0 || gradingRef.current === currentQuestion.id) return
    gradingRef.current = currentQuestion.id
    buzz(store.settings.haptic)
    writeAnswer(selected, true)
    const removed = store.recordAnswer(currentQuestion.id, sameAnswer(selected, currentQuestion.answer), active.mode)
    if (removed) setToast('连续答对 2 次，已移出错题本')
  }

  const move = (step: number) => {
    store.patchSession((current) => ({
      ...current,
      index: Math.min(current.questionIds.length - 1, Math.max(0, current.index + step)),
    }))
    setSummary(false)
  }

  const gradedCount = session.questionIds.filter((id) => session.answers[id]?.graded).length
  const correctCount = session.questionIds.filter((id) => {
    const current = questionMap.get(id)
    const answer = session.answers[id]
    return current && answer?.graded && sameAnswer(answer.selected, current.answer)
  }).length

  return (
    <div className="page play-page">
      <header className="topbar">
        <button type="button" className="icon-btn" aria-label="返回" onClick={() => navigate(backTarget(active.mode))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
        <div className="topbar-title">
          <h1>{session.title}</h1>
          {active.mode === 'exam' && active.deadlineAt && now > 0 && (
            <strong className={remainMs < 5 * 60 * 1000 ? 'time danger' : 'time'} aria-live="polite">
              {formatDuration(Math.ceil(Math.max(remainMs, 0) / 1000))}
            </strong>
          )}
        </div>
        <button
          type="button"
          className={`icon-btn ${store.isFavorite(question.id) ? 'on' : ''}`}
          aria-label={store.isFavorite(question.id) ? '取消收藏' : '收藏这道题'}
          aria-pressed={store.isFavorite(question.id)}
          onClick={() => {
            buzz(store.settings.haptic)
            store.toggleFavorite(question.id)
          }}
        >
          <IconStar color={store.isFavorite(question.id) ? '#f5a524' : 'currentColor'} filled={store.isFavorite(question.id)} />
        </button>
      </header>

      {summary ? (
        <div className="stack">
          <section className="score-card">
            <p>本组已判分 {gradedCount} 题</p>
            <strong>{correctCount}</strong>
            <span>答对 {correctCount} · 答错 {gradedCount - correctCount}</span>
          </section>
          <button type="button" className="btn primary block" onClick={() => navigate('/')}>回题库</button>
          <button type="button" className="btn ghost block" onClick={() => setSummary(false)}>回到最后一题</button>
        </div>
      ) : (
        <>
          <QuestionCard
            question={question}
            index={session.index}
            total={session.questionIds.length}
            optionOrder={session.optionOrder[question.id]}
            selected={selected}
            revealed={revealed}
            locked={locked}
            onToggle={choose}
          />
          {question.type === 'multi' && session.mode !== 'exam' && !revealed && (
            <div className="inline-action">
              <button type="button" className="btn primary" disabled={selected.length === 0} onClick={confirmMulti}>确认答案</button>
            </div>
          )}
          <footer className="play-footer">
            <button type="button" disabled={session.index === 0} onClick={() => move(-1)}>上一题</button>
            <button
              type="button"
              className={draft?.marked ? 'marked' : ''}
              onClick={() => store.patchSession((current) => ({
                ...current,
                answers: {
                  ...current.answers,
                  [question.id]: {
                    selected,
                    graded: draft?.graded ?? false,
                    marked: !draft?.marked,
                  },
                },
              }))}
            >
              {draft?.marked ? '已标记' : '标记'}
            </button>
            {session.mode === 'exam' && (
              <button type="button" onClick={() => setSheet(true)}>答题卡</button>
            )}
            {session.index < session.questionIds.length - 1 ? (
              <button type="button" className="next" onClick={() => move(1)}>下一题</button>
            ) : session.mode === 'exam' ? (
              <button type="button" className="next" onClick={() => setConfirmSubmit(true)}>交卷</button>
            ) : (
              <button type="button" className="next" onClick={() => setSummary(true)}>完成本组</button>
            )}
          </footer>
        </>
      )}

      {sheet && (
        <div className="mask" onClick={() => setSheet(false)} role="presentation">
          <div className="sheet" role="dialog" aria-label="答题卡" onClick={(event) => event.stopPropagation()}>
            <header>
              <h2>答题卡</h2>
              <button type="button" onClick={() => setSheet(false)}>关闭</button>
            </header>
            <div className="grid">
              {session.questionIds.map((id, index) => {
                const answer = session.answers[id]
                const cls = [
                  index === session.index ? 'current' : '',
                  answer?.selected.length ? 'filled' : '',
                  answer?.marked ? 'marked' : '',
                ].filter(Boolean).join(' ')
                return (
                  <button
                    key={id}
                    type="button"
                    className={cls}
                    onClick={() => {
                      store.patchSession((current) => ({ ...current, index }))
                      setSheet(false)
                    }}
                  >
                    {index + 1}
                  </button>
                )
              })}
            </div>
            <button type="button" className="btn primary block" onClick={() => { setSheet(false); setConfirmSubmit(true) }}>交卷</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmSubmit}
        title="交卷"
        body={blankCount > 0 ? `还有 ${blankCount} 题没做。未作答不得分，也不会写入错题本。` : '交卷后才能看解析和分数。'}
        confirmText="确定交卷"
        onClose={() => setConfirmSubmit(false)}
        onConfirm={() => {
          setConfirmSubmit(false)
          submitExam(false)
        }}
      />
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
