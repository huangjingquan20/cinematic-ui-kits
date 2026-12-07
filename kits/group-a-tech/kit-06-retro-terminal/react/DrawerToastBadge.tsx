import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface SyslogToastEntry {
  seq: number;
  tone: 'ok' | 'warn';
  line: string;
}

export interface DrawerToastBadgeProps {
  paneTitle?: string;
  promptLine?: string;
  className?: string;
}

const IRQ_CSS = `
@keyframes k06-irq-led {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.3; }
}
.k06-irq-root {
  color-scheme: dark;
  position: relative;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  min-height: 300px;
  margin: 0 auto;
  padding: 10px 12px 104px;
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
.k06-irq-root, .k06-irq-root *, .k06-irq-root *::before, .k06-irq-root *::after { box-sizing: border-box; }
.k06-irq-leds {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
  margin-bottom: 10px;
}
.k06-irq-led {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 6px;
  background: var(--k06-surface-2, #102112);
  border: 1px solid var(--k06-border, #19381d);
  font-size: 10px;
  font-weight: 700;
  color: var(--k06-text, #dcfce2);
  white-space: nowrap;
}
.k06-irq-lamp { width: 7px; height: 7px; display: inline-block; background: var(--k06-accent, #39ff14); box-shadow: 0 0 6px var(--k06-accent, #39ff14); }
.k06-irq-lamp-blink { animation: k06-irq-led 1.1s step-end infinite; }
.k06-irq-lamp-amber { background: var(--k06-accent-alt, #ffb000); box-shadow: 0 0 6px var(--k06-accent-alt, #ffb000); animation: k06-irq-led 1.6s step-end infinite; }
.k06-irq-panel { padding: 11px; background: var(--k06-bg, #050a05); border: 1px solid var(--k06-border, #19381d); }
.k06-irq-label { font-size: 10.5px; color: var(--k06-muted, #7ec989); margin-bottom: 9px; }
.k06-irq-btns { display: flex; flex-wrap: wrap; gap: 7px; }
.k06-irq-btn {
  appearance: none;
  border: 1px solid var(--k06-phosphor-dim, #1db954);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-text, #dcfce2);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 7px 10px;
  border-radius: 0;
  cursor: pointer;
  box-shadow: 0 2px 0 #19381d;
  white-space: nowrap;
}
.k06-irq-btn:hover { border-color: var(--k06-accent, #39ff14); background: #17301a; }
.k06-irq-btn-open { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); border-color: var(--k06-accent, #39ff14); }
.k06-irq-btn-open:hover { background: #6aff4d; color: var(--k06-bg, #050a05); }
.k06-irq-btn-warn { border-color: var(--k06-accent-alt, #ffb000); color: var(--k06-accent-alt, #ffb000); }
.k06-irq-echo { margin-top: 9px; font-size: 10px; color: var(--k06-muted, #7ec989); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-irq-backdrop { position: absolute; inset: 0; z-index: 15; background: rgba(3, 8, 3, 0.65); }
.k06-irq-drawer {
  position: absolute;
  top: 8px;
  right: 8px;
  bottom: 98px;
  width: min(260px, calc(100% - 16px));
  z-index: 20;
  padding: 10px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-accent, #39ff14);
  box-shadow: -10px 0 24px rgba(0, 0, 0, 0.85);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
  overflow: hidden;
}
.k06-irq-backdrop[hidden], .k06-irq-drawer[hidden] { display: none !important; }
.k06-irq-dhead { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding-bottom: 6px; border-bottom: 1px dashed var(--k06-border, #19381d); }
.k06-irq-dtitle { margin: 0; font-size: 11px; font-weight: 800; color: var(--k06-accent, #39ff14); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-irq-close {
  appearance: none;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-text, #dcfce2);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 0;
  cursor: pointer;
  flex-shrink: 0;
}
.k06-irq-close:hover { border-color: var(--k06-accent, #39ff14); color: var(--k06-accent, #39ff14); }
.k06-irq-proc { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; font-size: 10.5px; color: var(--k06-text, #dcfce2); }
.k06-irq-proc li { display: flex; justify-content: space-between; gap: 6px; white-space: nowrap; }
.k06-irq-proc span:first-child { color: var(--k06-muted, #7ec989); }
.k06-irq-wp {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-text, #dcfce2);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  padding: 6px 8px;
  border-radius: 0;
  cursor: pointer;
}
.k06-irq-wp[aria-pressed="true"] { border-color: var(--k06-accent-alt, #ffb000); color: var(--k06-accent-alt, #ffb000); }
.k06-irq-toasts {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  z-index: 30;
  display: flex;
  flex-direction: column-reverse;
  gap: 4px;
  pointer-events: none;
}
.k06-irq-toast {
  height: 24px;
  max-height: 24px;
  padding: 0 7px;
  background: rgba(5, 10, 5, 0.96);
  border: 1px solid var(--k06-accent, #39ff14);
  border-left: 3px solid var(--k06-accent, #39ff14);
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
  overflow: hidden;
}
.k06-irq-toast[data-tone="warn"] { border-color: var(--k06-accent-alt, #ffb000); border-left-color: var(--k06-accent-alt, #ffb000); }
.k06-irq-tmsg { flex: 1 1 auto; min-width: 0; font-size: 10px; color: var(--k06-text, #dcfce2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-irq-tx { appearance: none; border: 0; background: transparent; color: var(--k06-muted, #7ec989); font-family: inherit; font-size: 11px; font-weight: 700; padding: 0 3px; cursor: pointer; flex-shrink: 0; }
.k06-irq-tx:hover { color: var(--k06-text, #dcfce2); }
.k06-irq-btn:focus-visible, .k06-irq-close:focus-visible, .k06-irq-wp:focus-visible, .k06-irq-tx:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k06-irq-root, .k06-irq-root *, .k06-irq-root *::before, .k06-irq-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k06-irq-lamp-blink, .k06-irq-lamp-amber { animation: none !important; opacity: 1; }
}
`;

export function DrawerToastBadge({
  paneTitle = 'TTY-06::SYSCTL',
  promptLine = 'root@tty06:/proc# sysctl --console',
  className = ''
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const titleId = `k06-irq-${uid}-title`;

  const [paneOpen, setPaneOpen] = useState<boolean>(false);
  const [writeProtect, setWriteProtect] = useState<boolean>(false);
  const [logs, setLogs] = useState<readonly SyslogToastEntry[]>([]);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const counterRef = useRef<number>(0);
  const timeoutsRef = useRef<Map<number, number>>(new Map());

  const removeLog = useCallback((seq: number) => {
    const handle = timeoutsRef.current.get(seq);
    if (handle !== undefined) {
      window.clearTimeout(handle);
      timeoutsRef.current.delete(seq);
    }
    setLogs((prev) => prev.filter((item) => item.seq !== seq));
  }, []);

  const appendLog = useCallback((tone: 'ok' | 'warn', body: string) => {
    counterRef.current += 1;
    const seq = counterRef.current;
    const prefix = tone === 'warn' ? `[WARN #${seq}]` : `[OK #${seq}]`;
    const entry: SyslogToastEntry = { seq, tone, line: `${prefix} ${body}` };

    setLogs((prev) => {
      const merged = [...prev, entry];
      return merged.length > 3 ? merged.slice(merged.length - 3) : merged;
    });

    const handle = window.setTimeout(() => {
      timeoutsRef.current.delete(seq);
      setLogs((prev) => prev.filter((item) => item.seq !== seq));
    }, 4200);
    timeoutsRef.current.set(seq, handle);
  }, []);

  const closePane = useCallback(() => {
    triggerRef.current?.focus({ preventScroll: true });
    setPaneOpen(false);
  }, []);

  useEffect(() => {
    if (paneOpen) {
      closeRef.current?.focus({ preventScroll: true });
    }
  }, [paneOpen]);

  useEffect(() => {
    if (!paneOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePane();
      }
    };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [paneOpen, closePane]);

  useEffect(() => {
    const map = timeoutsRef.current;
    return () => {
      map.forEach((t) => window.clearTimeout(t));
      map.clear();
    };
  }, []);

  return (
    <>
      <style>{IRQ_CSS}</style>
      <section className={`k06-irq-root${className ? ` ${className}` : ''}`} aria-label="右侧终端抽屉与硬件状态灯组">
        <div className="k06-irq-leds" aria-label="机架硬件状态灯">
          <span className="k06-irq-led">
            <span className="k06-irq-lamp" aria-hidden="true" />
            PWR
          </span>
          <span className="k06-irq-led">
            <span className="k06-irq-lamp k06-irq-lamp-blink" aria-hidden="true" />
            TXD
          </span>
          <span className="k06-irq-led">
            <span className="k06-irq-lamp" aria-hidden="true" />
            RXD
          </span>
          <span className="k06-irq-led">
            <span className="k06-irq-lamp k06-irq-lamp-amber" aria-hidden="true" />
            IRQ
          </span>
        </div>

        <div className="k06-irq-panel">
          <div className="k06-irq-label">{promptLine}</div>
          <div className="k06-irq-btns">
            <button
              ref={triggerRef}
              type="button"
              className="k06-irq-btn k06-irq-btn-open"
              aria-expanded={paneOpen}
              onClick={() => setPaneOpen(true)}
            >
              [ &gt; OPEN_TTY ]
            </button>
            <button
              type="button"
              className="k06-irq-btn"
              onClick={() => appendLog('ok', 'KERN_SYNC ttyS0 FRAME CRC 0x9F2A PASS')}
            >
              [ + SYSLOG ]
            </button>
            <button
              type="button"
              className="k06-irq-btn k06-irq-btn-warn"
              onClick={() => appendLog('warn', 'IRQ #07 UART FIFO THRESHOLD > 80%')}
            >
              [ ! KERN_WARN ]
            </button>
          </div>
          <div className="k06-irq-echo">
            {paneOpen ? 'TTY-06::SYSCTL ACTIVE :: PRESS ESC OR [X] TO CLOSE' : 'SYSLOG LANE RESERVED BELOW :: TTY PANE STANDBY'}
          </div>
        </div>

        <div className="k06-irq-backdrop" hidden={!paneOpen} aria-hidden={!paneOpen} onClick={closePane} />

        <aside
          className="k06-irq-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-hidden={!paneOpen}
          data-open={paneOpen ? '1' : '0'}
          hidden={!paneOpen}
        >
          <div className="k06-irq-dhead">
            <h4 id={titleId} className="k06-irq-dtitle">
              {paneTitle}
            </h4>
            <button ref={closeRef} type="button" className="k06-irq-close" aria-label="关闭终端窗格" onClick={closePane}>
              [X]
            </button>
          </div>

          <ul className="k06-irq-proc">
            <li>
              <span>/proc/uart</span>
              <span>9600-8N1</span>
            </li>
            <li>
              <span>/proc/irq</span>
              <span>MASKED=0</span>
            </li>
            <li>
              <span>/proc/rom</span>
              <span>{writeProtect ? 'RO_LOCKED' : 'RW_UNLOCK'}</span>
            </li>
            <li>
              <span>/proc/crt</span>
              <span>P31_60HZ</span>
            </li>
          </ul>

          <button
            type="button"
            className="k06-irq-wp"
            aria-pressed={writeProtect}
            onClick={() => {
              const next = !writeProtect;
              setWriteProtect(next);
              appendLog(next ? 'warn' : 'ok', next ? 'ROM WRITE_PROTECT ENABLED' : 'ROM WRITE_PROTECT CLEARED');
            }}
          >
            {writeProtect ? 'WRITE_PROTECT: ON' : 'WRITE_PROTECT: OFF'}
          </button>
        </aside>

        <div className="k06-irq-toasts" aria-live="polite" aria-label="底部系统日志通知栈">
          {logs.map((item) => (
            <div key={item.seq} className="k06-irq-toast" data-tone={item.tone} role="status">
              <span className="k06-irq-tmsg">{item.line}</span>
              <button
                type="button"
                className="k06-irq-tx"
                aria-label="关闭日志通知"
                onClick={() => removeLog(item.seq)}
              >
                [x]
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default DrawerToastBadge;
