import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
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
    <div className={quick ? 'grid gap-4' : 'detailfoot grid gap-2'}>
      {!quick && (
        <div className="between">
          <h3>随手记</h3>
          <Button variant="ghost" size="sm" onClick={() => show('notes')}>
            <Icon name="history" />
            历史记录
          </Button>
        </div>
      )}
      <Textarea
        className="max-h-[50dvh]"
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
      <div className="flex flex-wrap items-center justify-end gap-2">
        {text && unsaved && (
          <span className="mr-auto text-sm text-destructive" role="alert">
            未保存，请保留当前窗口
          </span>
        )}
        <Button
          aria-keyshortcuts="Control+Enter Meta+Enter"
          disabled={!text.trim()}
          onClick={() => saveNote(draftKey, source)}
        >
          保存笔记
          <Icon name="enter" />
        </Button>
      </div>
    </div>
  )
}
