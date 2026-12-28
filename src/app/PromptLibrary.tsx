import { useState } from 'react'
import { Copy, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { effects, type Prompt } from './prompts'
import { useWorkspace } from './workspace'
import MotionPreview from './MotionPreview'

export function PromptDetail({ prompt }: { prompt: Prompt }) {
  const { show, notify } = useWorkspace()
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt.body)
      notify('提示词已复制')
    } catch {
      notify('无法访问剪贴板，请选中提示词手动复制。')
    }
  }
  return (
    <>
      <div className="aspect-[2/1] overflow-hidden rounded-2xl">
        <MotionPreview prompt={prompt} />
      </div>
      <h2>{prompt.name}</h2>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Button onClick={copy}>
          <Copy />
          复制提示词
        </Button>
        <Button variant="outline" onClick={() => show({ editPrompt: prompt })}>
          <Pencil />
          编辑
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="删除提示词"
          title="删除提示词"
          onClick={() => show({ removePrompt: prompt })}
        >
          <Trash2 />
        </Button>
      </div>
      <p>{prompt.body}</p>
    </>
  )
}

export function PromptEditor({ prompt }: { prompt?: Prompt }) {
  const { savePrompt, show } = useWorkspace()
  const [name, setName] = useState(prompt?.name ?? '')
  const [body, setBody] = useState(prompt?.body ?? '')
  const [effect, setEffect] = useState<Prompt['effect']>(
    prompt?.effect ?? 'auto',
  )
  const ready = Boolean(name.trim() && body.trim())
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (ready)
          savePrompt({
            id: prompt?.id ?? 'prompt:' + Date.now(),
            name: name.trim(),
            body: body.trim(),
            effect,
          })
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="promptName">标题</Label>
        <Input
          id="promptName"
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="promptBody">提示词</Label>
        <Textarea
          id="promptBody"
          required
          className="min-h-28 max-h-[28dvh]"
          placeholder="输入或粘贴提示词"
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </div>
      <fieldset className="grid min-w-0 gap-2">
        <legend className="mb-2 text-sm font-medium">动效预览</legend>
        <div className="h-[clamp(90px,20dvh,168px)] overflow-hidden rounded-lg">
          <MotionPreview
            prompt={{ name: name.trim(), body: body.trim(), effect }}
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {(Object.keys(effects) as Prompt['effect'][]).map((key) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={effect === key ? 'secondary' : 'ghost'}
              aria-pressed={effect === key}
              onClick={() => setEffect(key)}
            >
              {effects[key]}
            </Button>
          ))}
        </div>
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => show(null)}>
          取消
        </Button>
        <Button type="submit" disabled={!ready}>
          保存提示词
        </Button>
      </div>
    </form>
  )
}

export function RemovePrompt({ prompt }: { prompt: Prompt }) {
  const { data, change, show, setDetail, notify } = useWorkspace()
  function remove() {
    if (
      change({
        prompts: data.prompts.filter((p) => p.id !== prompt.id),
        recent: data.recent.filter((visit) => visit.id !== prompt.id),
      })
    ) {
      setDetail(false)
      show(null)
      notify('提示词已删除')
    }
  }
  return (
    <>
      <p>删除「{prompt.name}」后无法恢复。</p>
      <div className="actions">
        <Button variant="secondary" onClick={() => show(null)}>
          取消
        </Button>
        <Button variant="destructive" onClick={remove}>
          确认删除
        </Button>
      </div>
    </>
  )
}
