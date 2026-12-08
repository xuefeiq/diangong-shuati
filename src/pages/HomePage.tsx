import { useNavigate } from 'react-router-dom'
import { IconBasic, IconPractice, IconSearch, IconStar, IconTricky, IconVideo, IconWrong } from '../components/Icons.tsx'
import { questions } from '../lib/bank.ts'
import { useStore } from '../state/store.tsx'

export function HomePage() {
  const navigate = useNavigate()
  const store = useStore()
  const accuracy = store.totalAnswered ? Math.round((store.totalCorrect / store.totalAnswered) * 100) : 0
  const todayAccuracy = store.todayAnswered ? Math.round((store.todayCorrect / store.todayAnswered) * 100) : 0
  const session = store.session

  return (
    <div className="page home-page">
      <header className="home-top">
        <p className="subject">低压电工作业</p>
        <h1>电工特种作业证刷题</h1>
        <p className="offline-note">题库已装在本机，断网也能练</p>
        {store.error && <p className="banner">{store.error}</p>}
        <div className="stat-line" aria-label="学习统计">
          <span>今日 {store.todayAnswered} 题{store.todayAnswered > 0 ? ` · ${todayAccuracy}%` : ''}</span>
          <span>正确率 {store.totalAnswered ? `${accuracy}%` : '—'}</span>
          <span>连续 {store.streak} 天</span>
        </div>
        <p className="stat-sub">累计 {store.totalAnswered} / {questions.length} 题做过</p>
        {session && (
          <button type="button" className="resume" onClick={() => navigate('/play')}>
            <strong>{session.mode === 'exam' ? '继续模拟考试' : `继续${session.title}`}</strong>
            <span>{session.index + 1}/{session.questionIds.length}</span>
          </button>
        )}
      </header>

      <div className="orbit" aria-label="练习入口">
        <button type="button" className="orbit-item" onClick={() => navigate('/chapters')}>
          <IconPractice color="#2ec4b6" />
          <span>专项练习</span>
        </button>
        <button type="button" className="orbit-item" onClick={() => navigate('/basic')}>
          <IconBasic color="#3b82f6" />
          <span>基础练习</span>
        </button>
        <button type="button" className="orbit-main" onClick={() => navigate('/exam')}>
          <span>模拟考试</span>
        </button>
        <button type="button" className="orbit-item" onClick={() => navigate('/search')}>
          <IconSearch color="#f5a524" />
          <span>题库搜索</span>
        </button>
        <button type="button" className="orbit-item" onClick={() => navigate('/wrong')}>
          <IconWrong color="#ef5350" />
          <span>错题本</span>
        </button>
      </div>

      <div className="trio">
        <button type="button" onClick={() => navigate('/videos')}>
          <IconVideo color="#3b82f6" />
          <span>视频</span>
        </button>
        <button type="button" onClick={() => navigate('/tricky')}>
          <IconTricky color="#f43f5e" />
          <span>易错题练习</span>
        </button>
        <button type="button" onClick={() => navigate('/favorites')}>
          <IconStar color="#f5a524" />
          <span>题目收藏</span>
        </button>
      </div>
    </div>
  )
}
