import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState, PageHeader } from '../components/Ui.tsx'
import { builtinTricky, chapterName, questionMap, questions, questionsInChapter, trickyTagById } from '../lib/bank.ts'
import { chapters } from '../lib/bank.ts'
import { IconStar } from '../components/Icons.tsx'
import { createSession } from '../lib/exam.ts'
import { useStore } from '../state/store.tsx'
import type { Question } from '../lib/types.ts'

function defined<T>(item: T | null | undefined): item is T {
  return item != null
}

function useBackHome() {
  const navigate = useNavigate()
  return () => navigate('/')
}

export function BasicPage() {
  const navigate = useNavigate()
  const store = useStore()
  const back = useBackHome()
  const judges = questions.filter((item) => item.type === 'judge').length
  const singles = questions.filter((item) => item.type === 'single').length

  function open(list: Question[], title: string, mode: 'sequential' | 'random' | 'judge' | 'single') {
    const ordered = mode === 'random' ? [...list].sort(() => Math.random() - 0.5) : list
    store.startSession(createSession({
      mode,
      title,
      list: ordered,
      shuffleOptions: store.settings.shuffle,
    }))
    navigate('/play')
  }

  return (
    <div className="page">
      <PageHeader title="基础练习" onBack={back} />
      <div className="stack">
        <button type="button" className="choice-card" onClick={() => open(questions, '顺序练习', 'sequential')}>
          <strong>顺序练习</strong>
          <span>按题库顺序做完 {questions.length} 题，做完立刻看解析。</span>
        </button>
        <button type="button" className="choice-card" onClick={() => open(questions, '随机练习', 'random')}>
          <strong>随机练习</strong>
          <span>打乱全部题目，适合查漏。</span>
        </button>
        <button type="button" className="choice-card" onClick={() => open(questions.filter((item) => item.type === 'judge'), '判断题练习', 'judge')}>
          <strong>判断题</strong>
          <span>{judges} 题。正式理论考试里判断题占 70 分。</span>
        </button>
        <button type="button" className="choice-card" onClick={() => open(questions.filter((item) => item.type === 'single'), '单选题练习', 'single')}>
          <strong>单选题</strong>
          <span>{singles} 题。正式理论考试里单选题占 30 分。</span>
        </button>
      </div>
    </div>
  )
}

export function ChaptersPage() {
  const navigate = useNavigate()
  const store = useStore()
  const back = useBackHome()

  return (
    <div className="page">
      <PageHeader title="专项练习" onBack={back} />
      <div className="stack">
        <p className="lead">按知识块练习。章节是按题干关键词归类的，方便对照培训大纲，不是官方卷面的章节号。</p>
        {chapters.map((chapter) => {
          const list = questionsInChapter(chapter.id)
          const answered = list.filter((item) => store.stats[item.id]).length
          return (
            <button
              key={chapter.id}
              type="button"
              className="choice-card"
              onClick={() => {
                store.startSession(createSession({
                  mode: 'chapter',
                  title: chapter.name,
                  list,
                  shuffleOptions: store.settings.shuffle,
                  chapterId: chapter.id,
                }))
                navigate('/play')
              }}
            >
              <strong>{chapter.name}</strong>
              <span>{chapter.count} 题 · 已做 {answered}</span>
              <i className="bar"><b style={{ width: `${chapter.count ? (answered / chapter.count) * 100 : 0}%` }} /></i>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function SearchPage() {
  const navigate = useNavigate()
  const store = useStore()
  const [query, setQuery] = useState('')
  const back = useBackHome()
  const result = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return []
    return questions.filter((item) => {
      const blob = `${item.stem}${item.options.map((option) => option.text).join('')}${chapterName.get(item.chapter) ?? ''}`.toLowerCase()
      return blob.includes(needle)
    }).slice(0, 80)
  }, [query])

  function practice(list: Question[], title: string, index = 0) {
    const session = createSession({
      mode: 'search',
      title,
      list,
      shuffleOptions: store.settings.shuffle,
    })
    session.index = index
    store.startSession(session)
    navigate('/play')
  }

  return (
    <div className="page">
      <PageHeader title="题库搜索" onBack={back} />
      <div className="stack">
        <label className="search-box">
          <span className="sr-only">搜索题目</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索题干或选项，例如兆欧表、接零"
            enterKeyHint="search"
          />
        </label>
        {query.trim() && result.length > 0 && (
          <button type="button" className="btn primary block" onClick={() => practice(result, `搜索：${query.trim()}`)}>
            练习这 {result.length} 道结果
          </button>
        )}
        {query.trim() && result.length === 0 && (
          <EmptyState title="没有找到题目" body="换一个更短的词试试，比如“漏电”或“接地”。" />
        )}
        {!query.trim() && <p className="lead">可以搜设备名、公式或法规名称。结果只来自已经装在手机里的题库。</p>}
        <ul className="result-list">
          {result.map((item, index) => (
            <li key={item.id} className="result-row">
              <button type="button" onClick={() => practice(result, `搜索：${query.trim()}`, index)}>
                <small>{chapterName.get(item.chapter)}</small>
                <span>{item.stem}</span>
              </button>
              <FavoriteToggle id={item.id} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function FavoriteToggle({ id }: { id: string }) {
  const store = useStore()
  const on = store.isFavorite(id)
  return (
    <button
      type="button"
      className="star-btn"
      aria-label={on ? '取消收藏' : '收藏这道题'}
      aria-pressed={on}
      onClick={() => store.toggleFavorite(id)}
    >
      <IconStar color={on ? '#f5a524' : 'currentColor'} filled={on} />
    </button>
  )
}

function practiceList(store: ReturnType<typeof useStore>, list: Question[], title: string, mode: 'wrong' | 'favorite' | 'tricky', index = 0) {
  const session = createSession({
    mode,
    title,
    list,
    shuffleOptions: store.settings.shuffle,
  })
  session.index = index
  store.startSession(session)
}

export function CollectionPage({ kind }: { kind: 'wrong' | 'favorite' | 'tricky' }) {
  const navigate = useNavigate()
  const store = useStore()
  const back = useBackHome()
  const personalMisses = Object.values(store.stats)
    .filter((item) => item.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || b.lastAt - a.lastAt)
    .map((item) => questionMap.get(item.id))
    .filter(defined)
  const personalIds = new Set(personalMisses.map((item) => item.id))
  const builtin = builtinTricky
    .map((item) => questionMap.get(item.id))
    .filter(defined)
    .filter((item) => !personalIds.has(item.id))
  const trickyList = [...personalMisses, ...builtin]
  const wrongList = store.wrongIds.map((id) => questionMap.get(id)).filter(defined)
  const favoriteList = store.favorites.map((id) => questionMap.get(id)).filter(defined)
  const list = kind === 'tricky' ? trickyList : kind === 'wrong' ? wrongList : favoriteList
  const mode = kind
  const title = kind === 'wrong' ? '错题本' : kind === 'favorite' ? '题目收藏' : '易错题练习'

  function openAt(index: number) {
    practiceList(store, list, title, mode, index)
    navigate('/play')
  }

  return (
    <div className="page">
      <PageHeader title={title} onBack={back} />
      <div className="stack">
        {kind === 'tricky' && (
          <p className="lead">
            共 {list.length} 题。你错过的 {personalMisses.length} 题排在前面，其余 {builtin.length} 题是从现有题库里预先挑出的易错题：判断题里说反的绝对化说法，带单位的安全限额，以及接地、漏电保护、安全用具和急救。
          </p>
        )}
        {kind === 'tricky' && list.length === 0 && (
          <EmptyState
            title="易错题没有载入"
            body="内置易错题应该随题库一起装在本机。如果这里是空的，请重新打开应用。"
            action={<button type="button" className="btn primary" onClick={() => navigate('/basic')}>去基础练习</button>}
          />
        )}
        {list.length === 0 && kind === 'wrong' && (
          <EmptyState
            title="错题本是空的"
            body="练习或模拟考试里选错的题会自动进来。在错题本里连续答对 2 次后，题目会移出。还没做过也没关系，可以先从下面开始。"
            action={(
              <div className="row-actions">
                <button type="button" className="btn primary" onClick={() => navigate('/basic')}>基础练习</button>
                <button type="button" className="btn ghost" onClick={() => navigate('/exam')}>模拟考试</button>
                <button type="button" className="btn ghost" onClick={() => navigate('/tricky')}>易错题练习</button>
              </div>
            )}
          />
        )}
        {list.length === 0 && kind === 'favorite' && (
          <EmptyState
            title="还没有收藏"
            body="做题时点右上角的星，这道题就会出现在这里。搜索结果、错题本、易错题和考试解析旁边也有同一颗星，再点一次就是取消收藏。"
            action={<button type="button" className="btn primary" onClick={() => navigate('/basic')}>去基础练习</button>}
          />
        )}
        {list.length > 0 && (
          <>
            <button type="button" className="btn primary block" onClick={() => openAt(0)}>
              开始练习 {list.length} 题
            </button>
            <ul className="result-list">
              {list.map((item, index) => {
                const misses = store.stats[item.id]?.wrong ?? 0
                const tags = trickyTagById.get(item.id) ?? []
                const note = kind === 'favorite'
                  ? chapterName.get(item.chapter)
                  : misses > 0
                    ? `${chapterName.get(item.chapter)} · 你错过 ${misses} 次`
                    : `${chapterName.get(item.chapter)} · 内置易错${tags.length ? ` · ${tags.join('、')}` : ''}`
                return (
                  <li key={item.id} className="result-row">
                    <button type="button" onClick={() => openAt(index)}>
                      <small>{note}</small>
                      <span>{item.stem}</span>
                    </button>
                    <FavoriteToggle id={item.id} />
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

export function VideoPage() {
  const navigate = useNavigate()
  return (
    <div className="page">
      <div className="stack video-empty">
        <EmptyState
          title="这里没有培训视频"
          body="官方实操和网课视频没有公开、可离线分发的版本，这个应用也不收录付费课程。理论考试靠把题做熟，视频入口先留在这里，避免点进去是坏的。"
          action={(
            <div className="row-actions">
              <button type="button" className="btn primary" onClick={() => navigate('/basic')}>去基础练习</button>
              <button type="button" className="btn ghost" onClick={() => navigate('/exam')}>去模拟考试</button>
            </div>
          )}
        />
      </div>
    </div>
  )
}
