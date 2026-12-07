import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export interface ProofSheetFrame {
  id: string;
  frame: string;
  spec: string;
}

export interface DrawerToastBadgeProps {
  kicker?: string;
  proofs?: ProofSheetFrame[];
  onApprove?: (frameCount: number) => void;
}

interface DarkroomLog {
  id: number;
  text: string;
}

const DEFAULT_PROOFS: ProofSheetFrame[] = [
  { id: '12a', frame: 'FRAME 12A', spec: 'D-MAX 2.28 · PASS' },
  { id: '14a', frame: 'FRAME 14A', spec: 'ZONE V · 120s DEV' },
  { id: '19a', frame: 'FRAME 19A', spec: 'GRADE 3 · BARYTA' },
];

const LOG_POOL = [
  'D-76 显影液恒温校验 20.0°C 通过',
  '16×20 硫酸钡相纸完成双浴无酸定影',
  'KRST 硒调色池反射密度读取 2.28',
  '流水脱硫 60min 结束 · 转入风干架',
];

const STYLES = `
.k12-sheet-root {
  position: relative;
  width: 100%;
  max-width: 100%;
  min-height: 336px;
  box-sizing: border-box;
  color-scheme: light;
  background-color: var(--k12-bg, #f4f4f2);
  color: var(--k12-text, #151514);
  border: 2px solid var(--k12-accent, #111111);
  border-radius: 0;
  box-shadow: 0 12px 28px rgba(17, 17, 17, 0.14);
  font-family: var(--k12-sans, 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k12-sheet-root *, .k12-sheet-root *::before, .k12-sheet-root *::after {
  box-sizing: border-box;
}
.k12-sheet-root [hidden] {
  display: none !important;
}
.k12-sheet-canvas {
  padding: 14px 14px 120px;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.k12-sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k12-border, #d0d0ca);
  flex-wrap: wrap;
}
.k12-sheet-kicker {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--k12-accent, #111111);
}
.k12-sheet-flags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.k12-sheet-flag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
.k12-sheet-flag-solid {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-sheet-lamp {
  width: 6px;
  height: 6px;
  background-color: var(--k12-accent, #111111);
  animation: k12-sheet-blink 1.6s steps(2, start) infinite;
}
@keyframes k12-sheet-blink {
  0% { opacity: 1; }
  100% { opacity: 0.2; }
}
.k12-sheet-deck {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px;
  background-color: var(--k12-surface, #fbfbf9);
  border: 1px solid var(--k12-border, #d0d0ca);
}
.k12-sheet-launch, .k12-sheet-stamp-btn {
  appearance: none;
  padding: 8px 13px;
  border-radius: 0;
  border: 2px solid var(--k12-accent, #111111);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
}
.k12-sheet-launch {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-sheet-launch:hover { background-color: #2c2c29; }
.k12-sheet-stamp-btn {
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
}
.k12-sheet-stamp-btn:hover { background-color: var(--k12-surface-recessed, #e7e7e2); }
.k12-sheet-launch:active, .k12-sheet-stamp-btn:active, .k12-sheet-dismiss:active, .k12-sheet-approve:active {
  transform: translateY(1px);
}
.k12-sheet-launch:focus-visible, .k12-sheet-stamp-btn:focus-visible, .k12-sheet-dismiss:focus-visible,
.k12-sheet-approve:focus-visible, .k12-sheet-panel:focus-visible {
  outline: 2px solid var(--k12-accent, #111111);
  outline-offset: 2px;
}
.k12-sheet-brief {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--k12-muted, #52524e);
}
.k12-sheet-scrim {
  position: absolute;
  inset: 0;
  z-index: 10;
  background-color: rgba(17, 17, 17, 0.45);
  animation: k12-sheet-scrim-in 0.18s ease;
}
@keyframes k12-sheet-scrim-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
.k12-sheet-panel {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 112px;
  width: min(268px, calc(100% - 16px));
  z-index: 12;
  background-color: var(--k12-surface, #fbfbf9);
  border-right: 2px solid var(--k12-accent, #111111);
  border-bottom: 2px solid var(--k12-accent, #111111);
  box-shadow: 10px 10px 26px rgba(17, 17, 17, 0.24);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  animation: k12-sheet-dock-in 0.22s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
@keyframes k12-sheet-dock-in {
  from { opacity: 0; transform: translate3d(-16px, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
.k12-sheet-panel-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--k12-border, #d0d0ca);
}
.k12-sheet-panel-title {
  margin: 0;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--k12-accent, #111111);
}
.k12-sheet-dismiss {
  appearance: none;
  padding: 3px 8px;
  border-radius: 0;
  border: 1px solid var(--k12-accent, #111111);
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}
.k12-sheet-dismiss:hover {
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
}
.k12-sheet-approve {
  appearance: none;
  width: 100%;
  padding: 7px 10px;
  border-radius: 0;
  border: 2px solid var(--k12-accent, #111111);
  background-color: var(--k12-accent, #111111);
  color: var(--k12-surface, #fbfbf9);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}
.k12-sheet-approve:hover {
  background-color: var(--k12-surface, #fbfbf9);
  color: var(--k12-accent, #111111);
}
.k12-sheet-scroll { overflow-y: auto; min-height: 0; }
.k12-sheet-proofs {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 11px;
}
.k12-sheet-proofs tr { border-bottom: 1px solid var(--k12-border, #d0d0ca); }
.k12-sheet-proofs tr:last-child { border-bottom: none; }
.k12-sheet-proofs th {
  text-align: left;
  padding: 5px 4px 5px 0;
  font-weight: 700;
  color: var(--k12-accent, #111111);
}
.k12-sheet-proofs td {
  text-align: right;
  padding: 5px 0;
  color: var(--k12-muted, #52524e);
}
.k12-sheet-stamps {
  position: absolute;
  right: 10px;
  bottom: 8px;
  z-index: 20;
  max-width: min(286px, calc(100% - 20px));
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  pointer-events: none;
}
.k12-sheet-stamp {
  height: 28px;
  max-width: 100%;
  padding: 0 10px 0 8px;
  background-color: var(--k12-surface, #fbfbf9);
  border: 1px solid var(--k12-accent, #111111);
  border-left: 4px solid var(--k12-accent, #111111);
  color: var(--k12-text, #151514);
  box-shadow: 0 6px 14px rgba(17, 17, 17, 0.16);
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  pointer-events: none;
  animation: k12-sheet-stamp-in 0.18s var(--k12-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
@keyframes k12-sheet-stamp-in {
  from { opacity: 0; transform: translate3d(10px, 4px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
.k12-sheet-stamp-id {
  font-family: var(--k12-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  color: var(--k12-accent, #111111);
  flex-shrink: 0;
}
.k12-sheet-stamp-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
@media (max-width: 440px) {
  .k12-sheet-canvas { padding: 12px 12px 120px; }
}
@media (prefers-reduced-motion: reduce) {
  .k12-sheet-root *, .k12-sheet-root *::before, .k12-sheet-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k12-sheet-lamp, .k12-sheet-panel, .k12-sheet-scrim, .k12-sheet-stamp {
    animation: none !important;
  }
}
`;

export function DrawerToastBadge({
  kicker = 'DARKROOM DISPATCH · 印相核验',
  proofs,
  onApprove,
}: DrawerToastBadgeProps = {}) {
  const safeProofs = proofs && proofs.length > 0 ? proofs : DEFAULT_PROOFS;

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const headingId = `k12-sheet-h-${uid}`;

  const [sheetOpen, setSheetOpen] = useState(false);
  const [logs, setLogs] = useState<DarkroomLog[]>([]);

  const rootRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const launchRef = useRef<HTMLButtonElement | null>(null);
  const dismissRef = useRef<HTMLButtonElement | null>(null);
  const serialRef = useRef(0);
  const timeoutsRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const appendLog = useCallback((custom?: string) => {
    serialRef.current += 1;
    const id = serialRef.current;
    const msg = custom ?? LOG_POOL[(id - 1) % LOG_POOL.length] ?? '';
    setLogs((prev) => [...prev.slice(-2), { id, text: msg }]);
  }, []);

  useEffect(() => {
    const liveIds = new Set(logs.map((entry) => entry.id));
    timeoutsRef.current.forEach((tid, id) => {
      if (!liveIds.has(id)) {
        clearTimeout(tid);
        timeoutsRef.current.delete(id);
      }
    });
    logs.forEach((entry) => {
      if (!timeoutsRef.current.has(entry.id)) {
        const tid = setTimeout(() => {
          timeoutsRef.current.delete(entry.id);
          setLogs((prev) => prev.filter((item) => item.id !== entry.id));
        }, 3800);
        timeoutsRef.current.set(entry.id, tid);
      }
    });
  }, [logs]);

  useEffect(() => {
    const map = timeoutsRef.current;
    return () => {
      map.forEach((tid) => clearTimeout(tid));
      map.clear();
    };
  }, []);

  const closeSheet = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.inert = false;
      canvas.removeAttribute('aria-hidden');
    }
    launchRef.current?.focus({ preventScroll: true });
    setSheetOpen(false);
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const panel = panelRef.current;
    if (!panel) return;

    if (!sheetOpen) {
      panel.inert = true;
      if (canvas) {
        canvas.inert = false;
        canvas.removeAttribute('aria-hidden');
      }
      return;
    }

    panel.inert = false;
    if (dismissRef.current) {
      dismissRef.current.focus({ preventScroll: true });
    } else {
      panel.focus({ preventScroll: true });
    }
    if (canvas) {
      canvas.inert = true;
      canvas.setAttribute('aria-hidden', 'true');
    }

    const trap = (ev: globalThis.KeyboardEvent) => {
      const rootEl = rootRef.current;
      if (!rootEl || !rootEl.isConnected) return;
      const focused = document.activeElement;
      if (focused && !rootEl.contains(focused) && focused.closest('[role="dialog"]')) return;

      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeSheet();
        return;
      }

      if (ev.key === 'Tab') {
        const nodes = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (nodes.length === 0) {
          ev.preventDefault();
          panel.focus({ preventScroll: true });
          return;
        }
        const head = nodes[0];
        const tail = nodes[nodes.length - 1];
        if (!head || !tail) return;
        if (ev.shiftKey) {
          if (!panel.contains(focused) || focused === head || focused === panel) {
            ev.preventDefault();
            tail.focus({ preventScroll: true });
          }
        } else if (!panel.contains(focused) || focused === tail) {
          ev.preventDefault();
          head.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', trap);
    return () => {
      document.removeEventListener('keydown', trap);
    };
  }, [sheetOpen, closeSheet]);

  const handleApprove = () => {
    appendLog(`已签发 ${safeProofs.length} 帧银盐样片印相合格章`);
    onApprove?.(safeProofs.length);
  };

  return (
    <section className="k12-sheet-root" ref={rootRef} aria-label="接触样片核验抽屉与暗房印戳日志">
      <style>{STYLES}</style>
      <div className="k12-sheet-canvas" ref={canvasRef}>
        <div className="k12-sheet-header">
          <span className="k12-sheet-kicker">{kicker}</span>
        </div>

        <div className="k12-sheet-flags">
          <span className="k12-sheet-flag k12-sheet-flag-solid">D-MAX 2.28</span>
          <span className="k12-sheet-flag">
            <span className="k12-sheet-lamp" aria-hidden="true" />
            <span>DARKROOM READY</span>
          </span>
          <span className="k12-sheet-flag">GRADE 3</span>
        </div>

        <div className="k12-sheet-deck">
          <button
            ref={launchRef}
            type="button"
            className="k12-sheet-launch"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
          >
            打开样片抽屉
          </button>
          <button type="button" className="k12-sheet-stamp-btn" onClick={() => appendLog()}>
            记录暗房日志
          </button>
        </div>

        <p className="k12-sheet-brief">
          左侧零圆角样片抽屉内置模态焦点锁闭，右下角印戳队列最多保留 3 条且全程零重叠。
        </p>
      </div>

      <div className="k12-sheet-scrim" hidden={!sheetOpen} onClick={closeSheet} />

      <aside
        ref={panelRef}
        className="k12-sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        aria-hidden={!sheetOpen}
        tabIndex={-1}
        hidden={!sheetOpen}
      >
        <div className="k12-sheet-panel-bar">
          <h3 className="k12-sheet-panel-title" id={headingId}>
            CONTACT PROOF · {safeProofs.length} 帧
          </h3>
          <button ref={dismissRef} type="button" className="k12-sheet-dismiss" onClick={closeSheet}>
            ESC 关闭
          </button>
        </div>

        <button type="button" className="k12-sheet-approve" onClick={handleApprove}>
          签发印相合格章
        </button>

        <div className="k12-sheet-scroll">
          <table className="k12-sheet-proofs">
            <tbody>
              {safeProofs.map((item) => (
                <tr key={item.id}>
                  <th>{item.frame}</th>
                  <td>{item.spec}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </aside>

      <div className="k12-sheet-stamps" role="status" aria-live="polite">
        {logs.map((rec) => (
          <div className="k12-sheet-stamp" key={rec.id}>
            <span className="k12-sheet-stamp-id">LOG #{String(rec.id).padStart(2, '0')}</span>
            <span className="k12-sheet-stamp-text">{rec.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DrawerToastBadge;
