import { chapterName, orderedOptions, sameAnswer, typeLabel } from '../lib/bank.ts'
import type { Question } from '../lib/types.ts'

export function QuestionCard({
  question,
  index,
  total,
  optionOrder,
  selected,
  revealed,
  locked,
  onToggle,
}: {
  question: Question
  index: number
  total: number
  optionOrder?: string[]
  selected: string[]
  revealed: boolean
  locked: boolean
  onToggle: (key: string) => void
}) {
  const options = orderedOptions(question, optionOrder)
  const answerText = question.answer
    .map((key) => question.options.find((item) => item.key === key)?.text ?? key)
    .join('、')
  const correct = sameAnswer(selected, question.answer)
  const verdict = selected.length === 0 ? '未作答' : correct ? '答对了' : '答错了'

  return (
    <article className="question">
      <div className="question-meta">
        <span>{typeLabel(question.type)}</span>
        <span>{chapterName.get(question.chapter) ?? '综合'}</span>
        <strong>{index + 1}/{total}</strong>
      </div>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${total ? ((index + 1) / total) * 100 : 0}%` }} />
      </div>
      <h2 className="stem">{question.stem}</h2>
      {question.type === 'multi' && !revealed && <p className="hint">多选题要选全所有正确选项，再确认。</p>}
      <div className="options" role={question.type === 'multi' ? 'group' : 'radiogroup'} aria-label="选项">
        {options.map((option) => {
          const chosen = selected.includes(option.key)
          const right = question.answer.includes(option.key)
          let state = ''
          if (revealed && right) state = 'right'
          else if (revealed && chosen && !right) state = 'wrong'
          else if (chosen) state = 'chosen'
          return (
            <button
              key={option.key}
              type="button"
              className={`option ${state}`}
              aria-pressed={chosen}
              disabled={locked}
              onClick={() => onToggle(option.key)}
            >
              {question.type === 'judge' ? (
                <span className="option-text">{option.text}</span>
              ) : (
                <>
                  <span className="letter">{option.key}</span>
                  <span className="option-text">{option.text}</span>
                </>
              )}
            </button>
          )
        })}
      </div>
      {revealed && (
        <div className={`explain ${correct ? 'ok' : 'bad'}`}>
          <strong>{verdict}</strong>
          <p>正确答案：{answerText}</p>
          <p>{question.explanation}</p>
        </div>
      )}
    </article>
  )
}
