import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { QuestionCard } from '../components/QuestionCard.tsx'
import { IconStar } from '../components/Icons.tsx'
import { ConfirmDialog, PageHeader } from '../components/Ui.tsx'
import { questionMap, questions } from '../lib/bank.ts'
import { createSession, drawExamPaper, EXAM_RULES, formatDate, formatDuration } from '../lib/exam.ts'
import { useStore } from '../state/store.tsx'

export function ExamIntroPage() {
  const navigate = useNavigate()
  const store = useStore()
  const [drop, setDrop] = useState(false)
  const running = store.session
  const ready = questions.filter((item) => item.type === 'judge').length >= EXAM_RULES.judgeCount
    && questions.filter((item) => item.type === 'single').length >= EXAM_RULES.singleCount

  return (
    <div className="page">
      <PageHeader title="模拟考试" onBack={() => navigate('/')} />
      <div className="stack">
        <section className="panel">
          <h2>按公开的理论考试口径组卷</h2>
          <ul className="rule-list">
            <li>共 {EXAM_RULES.total} 题：判断题 {EXAM_RULES.judgeCount} 道，单选题 {EXAM_RULES.singleCount} 道</li>
            <li>每题 {EXAM_RULES.point} 分，答错不倒扣，没做不得分</li>
            <li>限时 {EXAM_RULES.minutes} 分钟，时间到自动交卷</li>
            <li>{EXAM_RULES.passScore} 分及以上合格</li>
            <li>交卷前不显示对错和解析</li>
          </ul>
          <p className="fine">这是练习卷，不是考试机构的正式抽题。各地系统以报考点当场说明为准。</p>
        </section>
        {running?.mode === 'exam' && (
          <button type="button" className="btn primary block" onClick={() => navigate('/play')}>继续未交卷的考试</button>
        )}
        {running && running.mode !== 'exam' && (
          <button type="button" className="btn ghost block" onClick={() => navigate('/play')}>继续{running.title}</button>
        )}
        <button
          type="button"
          className="btn primary block"
          disabled={!ready}
          onClick={() => {
            if (running) {
              setDrop(true)
              return
            }
            begin()
          }}
        >
          {running ? '开始新的模拟考试' : '开始模拟考试'}
        </button>
        {!ready && <p className="fine">题库里的判断题或单选题不够组卷。</p>}
      </div>
      <ConfirmDialog
        open={drop}
        title={running?.mode === 'exam' ? '重新抽一套题？' : '开始新的模拟考试？'}
        body={running?.mode === 'exam' ? '当前这场没交卷的答案会丢掉。' : `正在进行的「${running?.title ?? '练习'}」会被换掉，做到的进度不会保留。`}
        confirmText="重新开始"
        danger
        onClose={() => setDrop(false)}
        onConfirm={() => {
          setDrop(false)
          begin()
        }}
      />
    </div>
  )

  function begin() {
    const paper = drawExamPaper()
    if (!paper) return
    store.startSession(createSession({
      mode: 'exam',
      title: '模拟考试',
      list: paper,
      shuffleOptions: store.settings.shuffle,
      timed: true,
    }))
    navigate('/play')
  }
}

export function ResultPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const store = useStore()
  const exam = store.exams.find((item) => item.id === id)
  const [cursor, setCursor] = useState(0)
  const [filter, setFilter] = useState<'all' | 'wrong' | 'blank'>('all')
  const items = useMemo(() => {
    if (!exam) return []
    return exam.items.filter((item) => {
      if (filter === 'wrong') return !item.blank && !item.correct
      if (filter === 'blank') return item.blank
      return true
    })
  }, [exam, filter])
  const current = items[cursor]
  const question = current ? questionMap.get(current.questionId) : undefined

  if (!exam) {
    return (
      <div className="page">
        <PageHeader title="考试成绩" onBack={() => navigate('/history')} />
        <div className="empty"><h2>没有这场成绩</h2><p>它可能已被清空。</p></div>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader title="考试成绩" onBack={() => navigate('/')} />
      <div className="stack">
        <section className={`score-card ${exam.passed ? 'pass' : 'fail'}`}>
          <p>{exam.passed ? '合格' : '未合格'}{exam.autoSubmitted ? ' · 时间到自动交卷' : ''}</p>
          <strong>{exam.score}</strong>
          <span>满分 {exam.total} · 合格线 {EXAM_RULES.passScore} · 用时 {formatDuration(exam.durationSec)}</span>
          <span>{formatDate(exam.at)}</span>
        </section>
        <div className="split">
          <div><b>{exam.judgeCorrect}/{exam.judgeTotal}</b><span>判断题</span></div>
          <div><b>{exam.singleCorrect}/{exam.singleTotal}</b><span>单选题</span></div>
          <div><b>{exam.blankCount}</b><span>未作答</span></div>
        </div>
        <div className="filters" role="tablist" aria-label="看哪些题">
          {([
            ['all', '全部'],
            ['wrong', '错题'],
            ['blank', '未答'],
          ] as const).map(([key, label]) => (
            <button key={key} type="button" className={filter === key ? 'on' : ''} onClick={() => { setFilter(key); setCursor(0) }}>{label}</button>
          ))}
        </div>
        {question && current ? (
          <>
            <div className="review-tools">
              <button
                type="button"
                className="star-btn wide"
                aria-label={store.isFavorite(question.id) ? '取消收藏' : '收藏这道题'}
                aria-pressed={store.isFavorite(question.id)}
                onClick={() => store.toggleFavorite(question.id)}
              >
                <IconStar color={store.isFavorite(question.id) ? '#f5a524' : 'currentColor'} filled={store.isFavorite(question.id)} />
                <span>{store.isFavorite(question.id) ? '已收藏' : '收藏这道题'}</span>
              </button>
            </div>
            <QuestionCard
              question={question}
              index={cursor}
              total={items.length}
              optionOrder={current.optionOrder}
              selected={current.selected}
              revealed
              locked
              onToggle={() => undefined}
            />
            <div className="play-footer static">
              <button type="button" disabled={cursor === 0} onClick={() => setCursor((value) => value - 1)}>上一题</button>
              <span>{cursor + 1}/{items.length}</span>
              <button type="button" className="next" disabled={cursor >= items.length - 1} onClick={() => setCursor((value) => value + 1)}>下一题</button>
            </div>
          </>
        ) : (
          <p className="lead">这一类里没有题目。</p>
        )}
        <button type="button" className="btn ghost block" onClick={() => navigate('/exam')}>再考一套</button>
      </div>
    </div>
  )
}

export function HistoryPage() {
  const navigate = useNavigate()
  const store = useStore()
  return (
    <div className="page">
      <PageHeader title="考试记录" onBack={() => navigate('/me')} />
      <div className="stack">
        {store.exams.length === 0 ? (
          <div className="empty">
            <h2>还没有模拟考试</h2>
            <p>交卷后的分数和日期会留在这台手机上。</p>
            <button type="button" className="btn primary" onClick={() => navigate('/exam')}>去模拟考试</button>
          </div>
        ) : (
          <ul className="result-list">
            {store.exams.map((exam) => (
              <li key={exam.id}>
                <button type="button" onClick={() => navigate(`/result/${exam.id}`)}>
                  <small>{formatDate(exam.at)} · {formatDuration(exam.durationSec)} · {exam.passed ? '合格' : '未合格'}</small>
                  <span>{exam.score} 分</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
