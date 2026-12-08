import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog, MenuRow, PageHeader } from '../components/Ui.tsx'
import { correctionCount, questions, sources } from '../lib/bank.ts'
import { EXAM_RULES } from '../lib/exam.ts'
import { useStore } from '../state/store.tsx'
import type { FontSize } from '../lib/types.ts'

const fonts: { id: FontSize; label: string }[] = [
  { id: 'sm', label: '小' },
  { id: 'md', label: '标准' },
  { id: 'lg', label: '大' },
  { id: 'xl', label: '超大' },
]

export function ProfilePage() {
  const navigate = useNavigate()
  const store = useStore()
  const accuracy = store.totalAnswered ? Math.round((store.totalCorrect / store.totalAnswered) * 100) : 0
  return (
    <div className="page">
      <header className="profile-head">
        <p>本地学习记录</p>
        <h1>我的</h1>
        <p>不登录，成绩只存在这台手机里。</p>
      </header>
      <div className="split profile-split">
        <div><b>{store.totalAnswered}</b><span>累计作答</span></div>
        <div><b>{accuracy}%</b><span>总正确率</span></div>
        <div><b>{store.streak}</b><span>连续天数</span></div>
      </div>
      <div className="menu">
        <div className="menu-note">
          <span>当前科目</span>
          <strong>低压电工作业</strong>
          <p>高压电工作业没有收进这一版。公开文本残缺、又没有可靠答案，不能拿来当题。</p>
        </div>
        <MenuRow title="考试记录" detail={`${store.exams.length} 场`} onClick={() => navigate('/history')} />
        <MenuRow title="考试规则" onClick={() => navigate('/rules')} />
        <MenuRow title="设置" onClick={() => navigate('/settings')} />
        <MenuRow title="关于题库" detail={`${questions.length} 题`} onClick={() => navigate('/about')} />
      </div>
    </div>
  )
}

export function SettingsPage() {
  const navigate = useNavigate()
  const store = useStore()
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="page">
      <PageHeader title="设置" onBack={() => navigate('/me')} />
      <div className="stack">
        <section className="panel">
          <h2>字号</h2>
          <div className="segmented" role="radiogroup" aria-label="字号">
            {fonts.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={store.settings.font === item.id}
                className={store.settings.font === item.id ? 'on' : ''}
                onClick={() => store.updateSettings({ font: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
        </section>
        <section className="panel switches">
          <Switch
            label="打乱选项"
            detail="单选题的选项顺序每次练习重新排列。判断题仍是“正确 / 错误”。"
            on={store.settings.shuffle}
            onChange={(shuffle) => store.updateSettings({ shuffle })}
          />
          <Switch
            label="按键振动"
            detail="点选项时短震一下。iPhone 上的 Safari 可能不振动，按下仍有缩放反馈。"
            on={store.settings.haptic}
            onChange={(haptic) => store.updateSettings({ haptic })}
          />
          <Switch
            label="深色显示"
            detail="光线暗的时候用。默认仍是浅色。"
            on={store.settings.theme === 'dark'}
            onChange={(dark) => store.updateSettings({ theme: dark ? 'dark' : 'light' })}
          />
        </section>
        <button type="button" className="btn danger block" onClick={() => setConfirm(true)}>清空本机学习记录</button>
      </div>
      <ConfirmDialog
        open={confirm}
        title="清空全部记录？"
        body="错题、收藏、考试成绩和做题统计都会删掉，题库本身还在。"
        confirmText="清空"
        danger
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          void store.clearAll().then(() => setConfirm(false))
        }}
      />
    </div>
  )
}

function Switch({
  label,
  detail,
  on,
  onChange,
}: {
  label: string
  detail: string
  on: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <button type="button" className="switch-row" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>
        <strong>{label}</strong>
        <small>{detail}</small>
      </span>
      <i className={on ? 'knob on' : 'knob'} />
    </button>
  )
}

export function RulesPage() {
  const navigate = useNavigate()
  return (
    <div className="page">
      <PageHeader title="考试规则" onBack={() => navigate('/me')} />
      <div className="stack prose">
        <p>本应用的模拟考试按下面这套公开口径计时、计分。它模拟的是特种作业操作证里的安全技术理论考试，不包含实操。</p>
        <h2>组卷和分数</h2>
        <ul>
          <li>计算机闭卷，标准化试题。</li>
          <li>{EXAM_RULES.total} 题，满分 100。判断题 {EXAM_RULES.judgeCount} 道，单项选择题 {EXAM_RULES.singleCount} 道。</li>
          <li>每题 1 分。答对得分，答错不倒扣，不答不得分。</li>
          <li>{EXAM_RULES.passScore} 分及以上合格。</li>
          <li>考试时间 {EXAM_RULES.minutes} 分钟。到时自动交卷，也可以提前交卷。</li>
        </ul>
        <h2>依据</h2>
        <ul>
          <li>深圳市应急管理局《关于开展 2025 年上半年安全生产资格考试工作的通知》：特种作业理论考试为计算机闭卷，120 分钟，满分 100，80 分合格。</li>
          <li>郑州市政策问答、青岛滨海学院 2025 年培训通知、多地培训机构的考前说明：电工理论卷为判断题 70 道、单选题 30 道，每题 1 分。</li>
          <li>应急管理部 2025 年《低压电工作业人员安全技术培训大纲和考核标准》：理论考核为计算机考试，百分制，80 分合格。初次取证还有实操；复审、换证考理论。</li>
        </ul>
        <p>正式试卷从统一题库随机抽取，各地考试端界面可能略有差别。练习时以报考点的当场说明为准。</p>
        <h2>这个应用里的差别</h2>
        <p>当前题库没有多选题。界面仍然支持多选：必须选全所有正确选项才算对。如果以后补进高压或其他工种，可以沿用同一套练习页。</p>
      </div>
    </div>
  )
}

export function AboutPage() {
  const navigate = useNavigate()
  const judges = questions.filter((item) => item.type === 'judge').length
  const singles = questions.filter((item) => item.type === 'single').length
  return (
    <div className="page">
      <PageHeader title="关于题库" onBack={() => navigate('/me')} />
      <div className="stack prose">
        <p>电工特种作业证刷题是一个装到 iPhone 主屏幕后可以离线使用的练习工具。它不连接账号，也不代替培训和正式考试。</p>
        <h2>现在装了多少题</h2>
        <ul>
          <li>低压电工作业：{questions.length} 题。判断题 {judges}，单选题 {singles}。</li>
          <li>高压电工作业：0 题。没有采用残缺、缺答案的公开网页文本，避免把不可靠答案当成标准答案。</li>
        </ul>
        <h2>题目从哪来</h2>
        {sources.map((source) => (
          <p key={source.id}><strong>{source.title}。</strong>{source.note}</p>
        ))}
        <p>其中 {correctionCount} 道判断题的原标注和电气安全要求明显矛盾，已改判，解析里写了原因。其余答案保持原题库标注。解析是根据题干和标准答案整理的说明，不是考试机构发布的官方解析。</p>
        <h2>请不要把它当成正式题库</h2>
        <p>应急管理部门的统一考试题库不向社会完整公布。这里的题是公开流传的练习题，用来熟悉考点和做题节奏。现场作业以规程、设备说明书和培训要求为准。</p>
      </div>
    </div>
  )
}
