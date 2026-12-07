import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface TmuxWindowTab {
  id: string;
  label: string;
  lines: readonly string[];
}

export interface InteractiveTabsProps {
  windows?: readonly TmuxWindowTab[];
  defaultWindowIndex?: number;
  className?: string;
}

const DEFAULT_WINDOWS: readonly TmuxWindowTab[] = [
  {
    id: 'kernel',
    label: '0:kernel',
    lines: [
      '[OK] KERN-84 v4.12 POSIX-TTY scheduler online',
      'CLOCK: 14.318 MHz crystal lock · jitter 0.02us',
      'IRQ_TABLE: 16 vectors active · 0 unhandled traps',
      'RUNLEVEL 3 :: multi-user serial mainframe ready'
    ]
  },
  {
    id: 'dmesg',
    label: '1:dmesg',
    lines: [
      '[0.0041] vt906_crt: P31 phosphor beam calibrated',
      '[0.0189] rs232: ttyS0 9600 8N1 hardware FIFO ok',
      '[0.0412] tape0: magnetic reel parity check pass',
      '[0.0980] init: mounted /dev/rack0 read-write'
    ]
  },
  {
    id: 'netstat',
    label: '2:netstat',
    lines: [
      'PROTO  LOCAL          REMOTE         STATE',
      'TTY0   10.0.6.1:23    10.0.6.84:906  ESTAB',
      'UUCP   10.0.6.1:540   0.0.0.0:*      LISTEN',
      'RX: 184,920 pkts · TX: 184,918 pkts · ERR: 0'
    ]
  },
  {
    id: 'memmap',
    label: '3:memmap',
    lines: [
      '0x0000-0x3FFF  [16K] KERNEL_TEXT   LOCKED R-X',
      '0x4000-0xBFFF  [32K] USER_HEAP     ACTIVE RW-',
      '0xC000-0xDFFF  [ 8K] CRT_VRAM      MAPPED RW-',
      '0xE000-0xFFFF  [ 8K] ROM_BIOS      CHECKSUM OK'
    ]
  }
];

const FALLBACK_WINDOW: TmuxWindowTab = {
  id: 'kernel',
  label: '0:kernel',
  lines: ['[OK] KERN-84 v4.12 POSIX-TTY scheduler online']
};

const MUX_CSS = `
.k06-mux-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  border-radius: 2px;
  background-color: var(--k06-surface, #0b160c);
  background-image: repeating-linear-gradient(
    0deg,
    rgba(57, 255, 20, 0.032) 0px,
    rgba(57, 255, 20, 0.032) 1px,
    transparent 1px,
    transparent 3px
  );
  color: var(--k06-text, #dcfce2);
  font-family: var(--k06-font-term, "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace);
  border: 1px solid var(--k06-border, #19381d);
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.72), 0 14px 30px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-mux-root, .k06-mux-root *, .k06-mux-root *::before, .k06-mux-root *::after { box-sizing: border-box; }
.k06-mux-bar { display: grid; background: var(--k06-bg, #050a05); border-bottom: 1px solid var(--k06-border, #19381d); }
.k06-mux-tab {
  appearance: none;
  border: 0;
  border-right: 1px solid var(--k06-border, #19381d);
  background: transparent;
  color: var(--k06-muted, #7ec989);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 8px 6px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k06-mux-tab:last-child { border-right: 0; }
.k06-mux-tab:hover { color: var(--k06-text, #dcfce2); background: var(--k06-surface-2, #102112); }
.k06-mux-tab[aria-selected="true"] { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); }
.k06-mux-tab:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: -2px; }
.k06-mux-panel { padding: 12px; min-height: 126px; }
.k06-mux-panel[hidden] { display: none; }
.k06-mux-lines { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; line-height: 1.45; }
.k06-mux-line { display: flex; gap: 8px; min-width: 0; }
.k06-mux-ln { color: var(--k06-muted, #7ec989); flex-shrink: 0; user-select: none; }
.k06-mux-txt { color: var(--k06-text, #dcfce2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.k06-mux-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  background: var(--k06-accent, #39ff14);
  color: var(--k06-bg, #050a05);
  font-size: 10.5px;
  font-weight: 800;
}
.k06-mux-status-l { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-mux-status-r { white-space: nowrap; flex-shrink: 0; }
@media (prefers-reduced-motion: reduce) {
  .k06-mux-root, .k06-mux-root *, .k06-mux-root *::before, .k06-mux-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function InteractiveTabs({
  windows = DEFAULT_WINDOWS,
  defaultWindowIndex = 0,
  className = ''
}: InteractiveTabsProps) {
  const uid = useId().replace(/:/g, '');
  const safeWins = windows.length > 0 ? windows : DEFAULT_WINDOWS;
  const [activeIdx, setActiveIdx] = useState<number>(() => Math.max(0, Math.min(defaultWindowIndex, safeWins.length - 1)));
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIdx = Math.max(0, Math.min(activeIdx, safeWins.length - 1));
  const activeWin = safeWins[safeIdx] ?? FALLBACK_WINDOW;

  const activate = (next: number, focus: boolean) => {
    const clamped = Math.max(0, Math.min(next, safeWins.length - 1));
    setActiveIdx(clamped);
    if (focus) tabRefs.current[clamped]?.focus({ preventScroll: true });
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      activate((idx + 1) % safeWins.length, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      activate((idx + safeWins.length - 1) % safeWins.length, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      activate(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      activate(safeWins.length - 1, true);
    }
  };

  return (
    <>
      <style>{MUX_CSS}</style>
      <section className={`k06-mux-root${className ? ` ${className}` : ''}`} aria-label="终端复用器标签面板">
        <div
          className="k06-mux-bar"
          role="tablist"
          aria-label="TMUX 终端窗口"
          style={{ gridTemplateColumns: `repeat(${safeWins.length}, minmax(0, 1fr))` }}
        >
          {safeWins.map((win, idx) => {
            const active = idx === safeIdx;
            const tid = `k06-mux-${uid}-t-${idx}`;
            const pid = `k06-mux-${uid}-p-${idx}`;
            return (
              <button
                key={win.id}
                id={tid}
                type="button"
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                className="k06-mux-tab"
                role="tab"
                aria-selected={active}
                aria-controls={pid}
                tabIndex={active ? 0 : -1}
                onClick={() => activate(idx, false)}
                onKeyDown={(e) => onTabKey(e, idx)}
              >
                {win.label}
                {active ? '*' : ''}
              </button>
            );
          })}
        </div>

        {safeWins.map((win, idx) => {
          const tid = `k06-mux-${uid}-t-${idx}`;
          const pid = `k06-mux-${uid}-p-${idx}`;
          return (
            <div key={win.id} id={pid} className="k06-mux-panel" role="tabpanel" aria-labelledby={tid} hidden={idx !== safeIdx}>
              <ul className="k06-mux-lines">
                {win.lines.map((line, lIdx) => (
                  <li key={lIdx} className="k06-mux-line">
                    <span className="k06-mux-ln">{lIdx + 1 < 10 ? `0${lIdx + 1}` : String(lIdx + 1)} │</span>
                    <span className="k06-mux-txt">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}

        <div className="k06-mux-status" aria-live="polite">
          <span className="k06-mux-status-l">[TTY06] {activeWin.label}* │ 9600 BAUD</span>
          <span className="k06-mux-status-r">UTF-8 │ P31</span>
        </div>
      </section>
    </>
  );
}

export default InteractiveTabs;
