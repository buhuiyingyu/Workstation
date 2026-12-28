import { Button } from '@/components/ui/button'
import { useState, type SyntheticEvent } from 'react'
import { tools } from './model'
import { Icon, Open } from './Shared'
import { arrowKeys } from './keyboard'
import { useWorkspace } from './workspace'

function KeyMark({ id }: { id: string }) {
  switch (id) {
    case 'site:Figma':
      return (
        <span className="figMark">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      )
    case 'site:Notion':
      return <span className="notionMark">N</span>
    case 'site:GitHub':
      return <Icon name="github" />
    case 'site:ChatGPT':
      return <Icon name="ai" />
    case 'site:MDN':
      return <Icon name="code" />
    case 'countText':
      return (
        <span className="letters">
          <b>A</b>
          <b>a</b>
        </span>
      )
    case 'json':
      return (
        <span className="braces">
          <b>{'{'}</b>
          <b>{'}'}</b>
        </span>
      )
    default:
      return <Icon name="link" />
  }
}
export default function FrequentTools() {
  const { data, show, go } = useWorkspace()
  const [hint, setHint] = useState('')
  function display(e: SyntheticEvent) {
    if (e.target instanceof HTMLElement || e.target instanceof SVGElement)
      setHint(e.target.closest<HTMLElement>('.launchTool')?.dataset.hint || '')
  }
  return (
    <section className="utilities">
      <div className="secHead">
        <h2>常用工具</h2>
        <Button
          variant="ghost"
          size="sm"
          data-do="pins"
          onClick={() => {
            setHint('')
            show('pins')
          }}
        >
          <Icon name="tune" />
          自定义
        </Button>
      </div>
      <div className="toolTray">
        <div
          id="toolset"
          onKeyDown={(e) => arrowKeys(e, '.launchTool', true)}
          onFocus={display}
          onBlur={() => setHint('')}
          onPointerOver={(e) => {
            if (e.pointerType !== 'touch') display(e)
          }}
          onPointerLeave={() => setHint('')}
        >
          {tools.map(
            (item, index) =>
              data.tools.includes(item.id) && (
                <Open
                  className="launchTool"
                  key={item.id}
                  item={item}
                  hint={
                    item.url
                      ? item.description
                      : item.id === 'json'
                        ? '整理代码'
                        : '输入文本'
                  }
                >
                  <span className={'badgeKey glyph' + index} aria-hidden="true">
                    <KeyMark id={item.id} />
                  </span>
                  <span className="toolName">{item.name}</span>
                  <span className="toolLaunch">
                    <Icon name={item.url ? 'out' : 'arrow'} />
                  </span>
                </Open>
              ),
          )}
          {!data.tools.length && (
            <Button
              variant="secondary"
              className="selectKeys"
              onClick={() => show('pins')}
            >
              <Icon name="plus" />
              选择常用工具
            </Button>
          )}
        </div>
        <div className="allTools">
          <Button variant="ghost" size="sm" onClick={() => go('toolbox')}>
            工具箱
            <Icon name="right" />
          </Button>
          <span />
          <Button variant="ghost" size="sm" onClick={() => go('resource')}>
            资源库
            <Icon name="right" />
          </Button>
          <span className="hint enter" key={hint} aria-hidden="true">
            {hint}
          </span>
        </div>
      </div>
    </section>
  )
}
