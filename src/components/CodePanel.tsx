import { useEffect, useRef } from 'react';
import { Highlight, themes } from 'prism-react-renderer';

type Cell = { code: string; output: string };

function CodeBlock({
  code,
  activeLines = [],
  showLineNumbers = true,
}: {
  code: string;
  activeLines?: number[];
  showLineNumbers?: boolean;
}) {
  const active = new Set(activeLines);
  return (
    <Highlight theme={themes.vsDark} code={code.trimEnd()} language="python">
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre className="code-pre">
          {tokens.map((line, i) => {
            const n = i + 1;
            const lineProps = getLineProps({ line });
            return (
              <div
                key={n}
                {...lineProps}
                className={`code-line${
                  active.has(n) ? ' is-active' : ''
                } ${lineProps.className ?? ''}`}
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
}: {
  cells: Cell[];
  activeIndex: number;
}) {
  const activeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  return (
    <div className="code-panel nb">
      {cells.map((c, i) => {
        const isActive = i === activeIndex;
        return (
          <div
            key={i}
            ref={isActive ? activeRef : undefined}
            className={`nb-cell${isActive ? ' is-active' : ''}`}
          >
            <div className="nb-in">
              <span className="nb-prompt">In&nbsp;[{i + 1}]:</span>
              <div className="nb-code-wrap">
                <CodeBlock code={c.code} showLineNumbers={false} />
              </div>
            </div>
            <div className="nb-out">
              <span className="nb-out-prompt">Out&nbsp;[{i + 1}]:</span>
              <pre className="nb-out-text">{c.output}</pre>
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
}: {
  code: string;
  activeLines: number[];
  output?: string;
  step: number;
  cells?: Cell[];
  activeIndex: number;
}) {
  if (cells && cells.length > 0) {
    return <NotebookCells cells={cells} activeIndex={activeIndex} />;
  }

  return (
    <div className="code-panel nb">
      <div className="nb-in">
        <span className="nb-prompt">In&nbsp;[1]:</span>
        <div className="nb-code-wrap">
          <CodeBlock code={code} activeLines={activeLines} />
        </div>
      </div>

      {output && (
        <div className="nb-out">
          <span className="nb-out-prompt">Out&nbsp;[{step}]:</span>
          <pre className="nb-out-text">{output}</pre>
        </div>
      )}
    </div>
  );
}
