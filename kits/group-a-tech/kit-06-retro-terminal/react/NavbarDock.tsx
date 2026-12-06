import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface TtyRouteNode {
  id: string;
  tag: string;
  path: string;
  command: string;
  pid: string;
}

export interface NavbarDockProps {
  hostBanner?: string;
  nodes?: readonly TtyRouteNode[];
  defaultNodeIndex?: number;
  className?: string;
  onSelectNode?: (node: TtyRouteNode, index: number) => void;
}

const DEFAULT_NODES: readonly TtyRouteNode[] = [
  { id: 'sys', tag: '[1:SYS]', path: '/sys', command: 'uname -a && uptime', pid: 'PID 0001' },
  { id: 'mem', tag: '[2:MEM]', path: '/mem', command: 'vmstat -s 64K', pid: 'PID 0142' },
  { id: 'net', tag: '[3:NET]', path: '/net', command: 'netstat -rn ttyS0', pid: 'PID 0208' },
  { id: 'dev', tag: '[4:DEV]', path: '/dev', command: 'ls -l /dev/vt906', pid: 'PID 0419' }
];

const FALLBACK_NODE: TtyRouteNode = {
  id: 'sys',
  tag: '[1:SYS]',
  path: '/sys',
  command: 'uname -a && uptime',
  pid: 'PID 0001'
};

const TERM_CSS = `
@keyframes k06-tty-blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
.k06-tty-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 12px;
  border-radius: 2px;
  background-color: var(--k06-surface, #0b160c);
  background-image: repeating-linear-gradient(
    0deg,
    rgba(57, 255, 20, 0.035) 0px,
    rgba(57, 255, 20, 0.035) 1px,
    transparent 1px,
    transparent 3px
  );
  color: var(--k06-text, #dcfce2);
  font-family: var(--k06-font-term, "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace);
  border: 1px solid var(--k06-border, #19381d);
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.7), 0 14px 30px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-tty-root[data-scan="raw"] { background-image: none; }
.k06-tty-root, .k06-tty-root *, .k06-tty-root *::before, .k06-tty-root *::after { box-sizing: border-box; }
.k06-tty-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px dashed var(--k06-border, #19381d);
  font-size: 11px;
}
.k06-tty-host { color: var(--k06-accent, #39ff14); font-weight: 700; text-shadow: 0 0 6px rgba(57, 255, 20, 0.32); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-tty-scan {
  appearance: none;
  flex-shrink: 0;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-accent-alt, #ffb000);
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 7px;
  border-radius: 0;
  cursor: pointer;
  white-space: nowrap;
}
.k06-tty-scan:hover { border-color: var(--k06-accent-alt, #ffb000); }
.k06-tty-nav {
  position: relative;
  display: grid;
  gap: 4px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
  padding: 4px 4px 7px;
}
.k06-tty-rail {
  position: absolute;
  left: 0;
  bottom: 2px;
  height: 2px;
  background: var(--k06-accent, #39ff14);
  box-shadow: 0 0 8px rgba(57, 255, 20, 0.6);
  transition: transform 160ms steps(6, end), width 160ms steps(6, end);
  pointer-events: none;
}
.k06-tty-link {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--k06-muted, #7ec989);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 7px 4px;
  border-radius: 0;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k06-tty-link:hover { color: var(--k06-text, #dcfce2); border-color: var(--k06-border, #19381d); }
.k06-tty-link[aria-current="page"] { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); border-color: var(--k06-accent, #39ff14); }
.k06-tty-prompt {
  margin-top: 9px;
  padding: 7px 9px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  min-width: 0;
}
.k06-tty-cmd { color: var(--k06-text, #dcfce2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.k06-tty-cursor { display: inline-block; color: var(--k06-accent, #39ff14); animation: k06-tty-blink 1s step-end infinite; }
.k06-tty-pid { color: var(--k06-muted, #7ec989); font-size: 10px; flex-shrink: 0; white-space: nowrap; }
.k06-tty-link:focus-visible, .k06-tty-scan:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k06-tty-root, .k06-tty-root *, .k06-tty-root *::before, .k06-tty-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k06-tty-cursor { animation: none !important; opacity: 1; }
}
`;

export function NavbarDock({
  hostBanner = 'TTY-06://MAINFRAME [ONLINE]',
  nodes = DEFAULT_NODES,
  defaultNodeIndex = 0,
  className = '',
  onSelectNode
}: NavbarDockProps) {
  const safeNodes = nodes.length > 0 ? nodes : DEFAULT_NODES;
  const [selected, setSelected] = useState<number>(() => Math.max(0, Math.min(defaultNodeIndex, safeNodes.length - 1)));
  const [scanlines, setScanlines] = useState<boolean>(true);
  const [rail, setRail] = useState<{ x: number; w: number }>({ x: 0, w: 0 });

  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIdx = Math.max(0, Math.min(selected, safeNodes.length - 1));
  const activeNode = safeNodes[safeIdx] ?? FALLBACK_NODE;

  const updateRail = () => {
    const el = linkRefs.current[safeIdx];
    if (!el) return;
    setRail({ x: el.offsetLeft, w: el.offsetWidth });
  };

  useLayoutEffect(() => {
    updateRail();
  }, [safeIdx, safeNodes.length]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(() => updateRail());
      obs.observe(nav);
      return () => obs.disconnect();
    }
    const handler = () => updateRail();
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [safeIdx]);

  return (
    <>
      <style>{TERM_CSS}</style>
      <section className={`k06-tty-root${className ? ` ${className}` : ''}`} data-scan={scanlines ? 'on' : 'raw'} aria-label="终端命令提示导航栏">
        <div className="k06-tty-top">
          <span className="k06-tty-host">{hostBanner}</span>
          <button
            type="button"
            className="k06-tty-scan"
            aria-pressed={scanlines}
            onClick={() => setScanlines((prev) => !prev)}
          >
            {scanlines ? 'CRT SCAN: ON' : 'CRT SCAN: RAW'}
          </button>
        </div>

        <nav
          ref={navRef}
          className="k06-tty-nav"
          aria-label="主机子系统导航"
          style={{ gridTemplateColumns: `repeat(${safeNodes.length}, minmax(0, 1fr))` }}
        >
          <span
            className="k06-tty-rail"
            aria-hidden="true"
            style={{ width: `${rail.w}px`, transform: `translateX(${rail.x}px)` }}
          />
          {safeNodes.map((node, idx) => (
            <button
              key={node.id}
              type="button"
              ref={(el) => {
                linkRefs.current[idx] = el;
              }}
              className="k06-tty-link"
              aria-current={idx === safeIdx ? 'page' : undefined}
              onClick={() => {
                setSelected(idx);
                onSelectNode?.(node, idx);
              }}
            >
              {node.tag}
            </button>
          ))}
        </nav>

        <div className="k06-tty-prompt" aria-live="polite">
          <span className="k06-tty-cmd">
            <span>
              root@tty06:{activeNode.path}# {activeNode.command}
            </span>
            <span className="k06-tty-cursor" aria-hidden="true">
              █
            </span>
          </span>
          <span className="k06-tty-pid">{activeNode.pid}</span>
        </div>
      </section>
    </>
  );
}

export default NavbarDock;
