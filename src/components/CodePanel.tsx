import { useEffect, useRef, type RefObject } from 'react';
import { Highlight, themes } from 'prism-react-renderer';

type Cell = { code: string; output: string };

/**
 * Keep the active line/cell inside the code panel without scrolling the page.
 * `scrollIntoView` would also move the document on narrow screens.
 */
function useRevealInPanel(ref: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const el = ref.current;
    const scroller = el?.closest('.code-panel') as HTMLElement | null;
    if (!el || !scroller) return;

    const e = el.getBoundingClientRect();
    const s = scroller.getBoundingClientRect();
    if (e.top >= s.top && e.bottom <= s.bottom) return;

    const top = scroller.scrollTop + (e.top - s.top) - (scroller.clientHeight - e.height) / 2;
    scroller.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [ref, key]);
}

function CodeBlock({
  code,
  activeLines = [],
  showLineNumbers = true,
  fontSize,
  wrap,
  onLineClick,
}: {
  code: string;
  activeLines?: number[];
  showLineNumbers?: boolean;
  fontSize: number;
  wrap: boolean;
  onLineClick?: (line: number) => void;
}) {
  const active = new Set(activeLines);
  const firstActive = activeLines.length ? Math.min(...activeLines) : -1;
  const activeRef = useRef<HTMLDivElement>(null);
  useRevealInPanel(activeRef, activeLines.join(','));

  return (
    <Highlight theme={themes.vsDark} code={code.trimEnd()} language="python">
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre className={`code-pre${wrap ? ' is-wrap' : ''}`} style={{ fontSize }}>
          {tokens.map((line, i) => {
            const n = i + 1;
            const lineProps = getLineProps({ line });
            const click = onLineClick ? () => onLineClick(n) : undefined;
            return (
              <div
                key={n}
                ref={n === firstActive ? activeRef : undefined}
                {...lineProps}
                className={`code-line${active.has(n) ? ' is-active' : ''}${
                  onLineClick ? ' is-clickable' : ''
                } ${lineProps.className ?? ''}`}
                onClick={click}
                onKeyDown={
                  click
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          click();
                        }
                      }
                    : undefined
                }
                role={click ? 'button' : undefined}
                tabIndex={click ? 0 : undefined}
                title={click ? '跳转到这一步' : undefined}
              >
                {showLineNumbers && <span className="code-ln">{n}</span>}
                <span className="code-content">
                  {line.map((token, k) => (
                    <span key={k} {...getTokenProps({ token })} />
                  ))}
                </span>
              </div>
            );
          })}
        </pre>
      )}
    </Highlight>
  );
}

function NotebookCells({
  cells,
  activeIndex,
  fontSize,
  wrap,
  onSelectCell,
}: {
  cells: Cell[];
  activeIndex: number;
  fontSize: number;
  wrap: boolean;
  onSelectCell?: (index: number) => void;
}) {
  const activeRef = useRef<HTMLDivElement>(null);
  useRevealInPanel(activeRef, String(activeIndex));

  return (
    <div className="code-panel nb">
      {cells.map((c, i) => {
        const isActive = i === activeIndex;
        const select = !isActive && onSelectCell ? () => onSelectCell(i) : undefined;
        return (
          <div
            key={i}
            ref={isActive ? activeRef : undefined}
            className={`nb-cell${isActive ? ' is-active' : ''}${
              select ? ' is-clickable' : ''
            }`}
            onClick={select}
            role={select ? 'button' : undefined}
            tabIndex={select ? 0 : undefined}
            onKeyDown={
              select
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select();
                    }
                  }
                : undefined
            }
            title={select ? '跳到这一步' : undefined}
          >
            <div className="nb-in">
              <span className="nb-prompt">In&nbsp;[{i + 1}]:</span>
              <div className="nb-code-wrap">
                <CodeBlock code={c.code} showLineNumbers={false} fontSize={fontSize} wrap={wrap} />
              </div>
            </div>
            <div className="nb-out">
              <span className="nb-out-prompt">Out&nbsp;[{i + 1}]:</span>
              <pre className="nb-out-text" style={{ fontSize, paddingLeft: 12 }}>
                {c.output}
              </pre>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CodePanel({
  code,
  activeLines,
  output,
  step,
  cells,
  activeIndex,
  fontSize,
  wrap,
  onLineClick,
  onSelectCell,
}: {
  code: string;
  activeLines: number[];
  output?: string;
  step: number;
  cells?: Cell[];
  activeIndex: number;
  fontSize: number;
  wrap: boolean;
  onLineClick?: (line: number) => void;
  onSelectCell?: (index: number) => void;
}) {
  if (cells && cells.length > 0) {
    return (
      <NotebookCells
        cells={cells}
        activeIndex={activeIndex}
        fontSize={fontSize}
        wrap={wrap}
        onSelectCell={onSelectCell}
      />
    );
  }

  return (
    <div className="code-panel nb">
      <div className="nb-in">
        <span className="nb-prompt">In&nbsp;[1]:</span>
        <div className="nb-code-wrap">
          <CodeBlock
            code={code}
            activeLines={activeLines}
            fontSize={fontSize}
            wrap={wrap}
            onLineClick={onLineClick}
          />
        </div>
      </div>

      {output && (
        <div className="nb-out">
          <span className="nb-out-prompt">Out&nbsp;[{step}]:</span>
          <pre className="nb-out-text" style={{ fontSize, paddingLeft: 52 }}>
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
