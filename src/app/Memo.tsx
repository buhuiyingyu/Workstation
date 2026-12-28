import { Icon } from './Shared'
import { useWorkspace } from './workspace'

export default function Memo({
  draftKey = 'quick',
  source = '随手记',
}: {
  draftKey?: string
  source?: string
}) {
  const { data, saveDraft, saveNote, unsaved, show } = useWorkspace()
  const text = data.drafts[draftKey] || ''
  const quick = draftKey === 'quick'
  return (
    <div className={quick ? '' : 'detailfoot'}>
      {!quick && (
        <div className="between">
          <h3>随手记</h3>
          <button className="light" onClick={() => show('notes')}>
            <Icon name="history" />
            历史记录
          </button>
        </div>
      )}
      <textarea
        rows={quick ? 6 : 3}
        maxLength={4000}
        aria-label="随手记"
        id={quick ? 'quick' : 'memo'}
        placeholder={quick ? '写下此刻的想法…' : '写下你的想法…'}
        value={text}
        onChange={(e) => saveDraft(draftKey, e.target.value)}
        onKeyDown={(e) => {
          if (
            !e.nativeEvent.isComposing &&
            e.key === 'Enter' &&
            (e.ctrlKey || e.metaKey)
          ) {
            e.preventDefault()
            saveNote(draftKey, source)
          }
        }}
      />
      <div className="between notefoot">
        <span className="mute" role="status">
          {text
            ? unsaved
              ? '未保存，请保留当前窗口'
              : '草稿已暂存'
            : 'Ctrl + Enter 保存'}
        </span>
        <button
          className="primary"
          disabled={!text.trim()}
          onClick={() => saveNote(draftKey, source)}
        >
          保存笔记
          <Icon name="enter" />
        </button>
      </div>
    </div>
  )
}
