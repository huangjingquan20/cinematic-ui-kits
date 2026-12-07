import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';

export interface DrawerToastBadgeProps {
  defaultDrawerOpen?: boolean;
  autoDismissMs?: number;
  jobCode?: string;
  className?: string;
}

interface FilmSlipToast {
  id: number;
  tone: 'amber' | 'safelight';
  text: string;
}

const NEG_FRAMES = [
  { id: '22A', info: 'FRAME 22A · D-Min 0.13 · Gamma 0.60' },
  { id: '23A', info: 'FRAME 23A · D-Min 0.14 · Gamma 0.62' },
  { id: '24A', info: 'FRAME 24A · D-Min 0.15 · Gamma 0.64' },
];

const STYLES = `
.k20-fb-root,
.k20-fb-root *,
.k20-fb-root *::before,
.k20-fb-root *::after {
  box-sizing: border-box;
}
.k20-fb-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 314px;
  max-height: 365px;
  margin: 0 auto;
  background: var(--k20-bg, #161311);
  color: var(--k20-text, #f3e9dc);
  font-family: var(--k20-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.24));
  border-radius: var(--k20-radius-md, 8px);
  box-shadow: 0 18px 40px -20px rgba(0, 0, 0, 0.85);
  overflow: hidden;
}
.k20-fb-stage { padding: 14px; display: flex; flex-direction: column; gap: 12px; }
.k20-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.k20-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.14));
  border-radius: var(--k20-radius-sm, 4px);
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k20-text, #f3e9dc);
}
.k20-badge-rec {
  border-color: rgba(201, 64, 48, 0.55);
  color: #fca5a5;
  box-shadow: 0 0 12px rgba(201, 64, 48, 0.24);
}
.k20-rec-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--k20-safelight, #c94030);
  box-shadow: 0 0 8px var(--k20-safelight, #c94030);
  animation: k20-safelight-pulse 1.5s ease-in-out infinite;
}
@keyframes k20-safelight-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.35; transform: scale(0.82); }
}
.k20-badge-amber { border-color: rgba(232, 156, 74, 0.42); color: var(--k20-accent, #e89c4a); }
.k20-fb-console {
  padding: 14px;
  background: var(--k20-surface, #211c18);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.2));
  border-radius: var(--k20-radius-sm, 4px);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k20-fb-kicker {
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--k20-accent, #e89c4a);
}
.k20-fb-desc { margin: 0; font-size: 12.5px; line-height: 1.58; color: var(--k20-text-muted, #b5a28f); }
.k20-fb-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.k20-fb-btn {
  appearance: none;
  padding: 8px 12px;
  border-radius: var(--k20-radius-sm, 4px);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 140ms var(--k20-ease-shutter, cubic-bezier(0.22, 1.28, 0.36, 1)),
    filter 160ms ease,
    border-color 160ms ease;
}
.k20-fb-btn:active {
  transform: translateY(1px) scale(0.98);
}
.k20-fb-btn-amber {
  background: linear-gradient(180deg, #e89c4a 0%, #c87b2d 100%);
  color: #161311;
  border: 1px solid #f5b96b;
}
.k20-fb-btn-brass {
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid var(--k20-brass, #c89b54);
}
.k20-fb-btn-red {
  background: rgba(201, 64, 48, 0.16);
  color: #fca5a5;
  border: 1px solid var(--k20-safelight, #c94030);
}
.k20-drawer-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(10, 8, 7, 0.72);
  opacity: 0;
  pointer-events: none;
  transition: opacity 220ms ease;
  z-index: 10;
}
.k20-fb-root[data-drawer-open="true"] .k20-drawer-backdrop { opacity: 1; pointer-events: auto; }
.k20-drawer-panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(278px, 88%);
  background: var(--k20-surface-hi, #2a231e);
  border-left: 1px solid rgba(232, 156, 74, 0.35);
  display: flex;
  transform: translate3d(102%, 0, 0);
  transition: transform 260ms var(--k20-ease-gate, cubic-bezier(0.25, 0.9, 0.3, 1));
  z-index: 20;
  visibility: hidden;
}
.k20-fb-root[data-drawer-open="true"] .k20-drawer-panel { transform: translate3d(0, 0, 0); visibility: visible; }
.k20-drawer-sprocket {
  width: 13px;
  flex-shrink: 0;
  background-color: var(--k20-bg-deep, #0d0b0a);
  background-image:
    linear-gradient(90deg, #0d0b0a 0 2.5px, transparent 2.5px 10.5px, #0d0b0a 10.5px 13px),
    repeating-linear-gradient(180deg, transparent 0 6px, #251f1a 6px 14px, transparent 14px 22px);
  border-right: 1px solid rgba(232, 156, 74, 0.16);
}
.k20-drawer-inner {
  flex: 1 1 auto;
  min-width: 0;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
}
.k20-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k20-border, rgba(232, 156, 74, 0.2));
}
.k20-drawer-title { margin: 0; font-size: 13.5px; font-weight: 700; color: var(--k20-text, #f3e9dc); }
.k20-drawer-close {
  appearance: none;
  width: 26px;
  height: 26px;
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid var(--k20-border, rgba(232, 156, 74, 0.26));
  border-radius: 3px;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
}
.k20-neg-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
.k20-neg-btn {
  appearance: none;
  padding: 10px 4px;
  background: radial-gradient(circle at 50% 35%, rgba(245, 158, 11, 0.2), #120e0c 85%);
  color: var(--k20-text-muted, #b5a28f);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.16));
  border-radius: 3px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}
.k20-neg-btn[aria-pressed="true"] {
  border-color: var(--k20-halation, #f59e0b);
  color: var(--k20-text, #f3e9dc);
  box-shadow: 0 0 12px rgba(245, 158, 11, 0.28);
}
.k20-neg-readout {
  margin-top: 8px;
  padding: 8px 9px;
  background: var(--k20-bg-deep, #0d0b0a);
  border: 1px solid var(--k20-border-subtle, rgba(243, 233, 220, 0.1));
  border-radius: 3px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 10.5px;
  line-height: 1.5;
  color: var(--k20-accent, #e89c4a);
}
.k20-pick-btn {
  appearance: none;
  width: 100%;
  padding: 8px 10px;
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid var(--k20-brass, #c89b54);
  border-radius: 3px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.k20-pick-btn[aria-pressed="true"] {
  background: var(--k20-accent, #e89c4a);
  color: #161311;
  border-color: var(--k20-halation, #f59e0b);
}
.k20-toast-stack {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: min(260px, calc(100% - 24px));
  pointer-events: none;
}
.k20-toast-slip {
  position: relative;
  pointer-events: auto;
  padding: 8px 10px 10px;
  background: var(--k20-bg-deep, #0d0b0a);
  color: var(--k20-text, #f3e9dc);
  border: 1px solid rgba(232, 156, 74, 0.42);
  border-left: 3px solid var(--k20-accent, #e89c4a);
  border-radius: 3px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.72);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k20-font-mono, ui-monospace, Menlo, monospace);
  font-size: 11px;
  overflow: hidden;
}
.k20-toast-slip[data-tone="safelight"] {
  border-color: rgba(201, 64, 48, 0.55);
  border-left-color: var(--k20-safelight, #c94030);
}
.k20-toast-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--k20-halation, #f59e0b);
  transform-origin: left center;
  animation: k20-slip-countdown var(--k20-toast-ms, 3400ms) linear forwards;
}
.k20-toast-slip[data-tone="safelight"] .k20-toast-bar { background: var(--k20-safelight, #c94030); }
@keyframes k20-slip-countdown {
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
}
.k20-toast-x {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k20-text-muted, #b5a28f);
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 0 3px;
}
.k20-fb-root :focus-visible {
  outline: 2px solid var(--k20-halation, #f59e0b);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22);
}
@media (prefers-reduced-motion: reduce) {
  .k20-fb-root *,
  .k20-fb-root *::before,
  .k20-fb-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k20-rec-dot,
  .k20-toast-bar { animation: none !important; }
}
`;

export function DrawerToastBadge({
  defaultDrawerOpen = false,
  autoDismissMs = 3400,
  jobCode = 'CURRENT MAGAZINE · KODAK 5219 · 36 EXP',
  className = '',
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const headingId = `k20-drawer-title-${uid}`;

  const [drawerOpen, setDrawerOpen] = useState(defaultDrawerOpen);
  const [selectedFrame, setSelectedFrame] = useState('23A');
  const [pickedFrames, setPickedFrames] = useState<string[]>([]);
  const [toasts, setToasts] = useState<FilmSlipToast[]>([]);

  const seqRef = useRef(0);
  const timersRef = useRef<Map<number, number>>(new Map());
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const focusRafRef = useRef<number | null>(null);

  const dismissToast = useCallback((id: number) => {
    const tid = timersRef.current.get(id);
    if (tid !== undefined) {
      window.clearTimeout(tid);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const spawnToast = useCallback(
    (tone: 'amber' | 'safelight', text: string) => {
      seqRef.current += 1;
      const id = seqRef.current;
      setToasts((prev) => {
        if (prev.length >= 3) {
          const evicted = prev.slice(0, prev.length - 2);
          evicted.forEach((item) => {
            const oldTid = timersRef.current.get(item.id);
            if (oldTid !== undefined) {
              window.clearTimeout(oldTid);
              timersRef.current.delete(item.id);
            }
          });
          return [...prev.slice(prev.length - 2), { id, tone, text }];
        }
        return [...prev, { id, tone, text }];
      });
      const tid = window.setTimeout(() => {
        dismissToast(id);
      }, autoDismissMs);
      timersRef.current.set(id, tid);
    },
    [autoDismissMs, dismissToast]
  );

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    openBtnRef.current?.focus();
  }, []);

  const openDrawer = () => {
    setDrawerOpen(true);
    if (focusRafRef.current !== null) cancelAnimationFrame(focusRafRef.current);
    focusRafRef.current = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
      focusRafRef.current = null;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        e.preventDefault();
        closeDrawer();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      if (focusRafRef.current !== null) cancelAnimationFrame(focusRafRef.current);
      map.forEach((tid) => window.clearTimeout(tid));
      map.clear();
    };
  }, []);

  const currentFrameObj = NEG_FRAMES.find((f) => f.id === selectedFrame) ?? NEG_FRAMES[1];
  const isPicked = pickedFrames.includes(selectedFrame);

  const toastStyle = {
    '--k20-toast-ms': `${autoDismissMs}ms`,
  } as CSSProperties;

  return (
    <div
      className={`k20-fb-root ${className}`.trim()}
      data-k20-feedback=""
      data-drawer-open={drawerOpen ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div className="k20-fb-stage">
        <div className="k20-fb-badges" aria-label="暗房曝光状态徽章">
          <span className="k20-badge k20-badge-rec">
            <span className="k20-rec-dot" aria-hidden="true" />
            <span>REC · 暗房曝光中</span>
          </span>
          <span className="k20-badge k20-badge-amber">ECN-2 · 41.1°C 就绪</span>
          <span className="k20-badge">FRAME 24A · 500T</span>
        </div>

        <div className="k20-fb-console">
          <span className="k20-fb-kicker">{jobCode}</span>
          <p className="k20-fb-desc">
            点击开启暗房背光检片抽屉检查底片密度，或触发自动消退曝光通知条（支持按 Esc 或点击遮罩关闭抽屉）。
          </p>
          <div className="k20-fb-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k20-fb-btn k20-fb-btn-amber"
              onClick={openDrawer}
            >
              打开底片检片抽屉
            </button>
            <button
              type="button"
              className="k20-fb-btn k20-fb-btn-brass"
              onClick={() =>
                spawnToast('amber', `SLIP #${String(seqRef.current + 1).padStart(2, '0')} · ECN-2 冲扫完成`)
              }
            >
              弹出曝光完成条
            </button>
            <button
              type="button"
              className="k20-fb-btn k20-fb-btn-red"
              onClick={() => spawnToast('safelight', 'SAFELIGHT · 请勿开启白光门')}
            >
              弹出红灯安全提醒
            </button>
          </div>
        </div>
      </div>

      <div className="k20-drawer-backdrop" onClick={closeDrawer} />

      <aside
        className="k20-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        aria-hidden={!drawerOpen}
      >
        <div className="k20-drawer-sprocket" aria-hidden="true" />
        <div className="k20-drawer-inner">
          <div>
            <div className="k20-drawer-head">
              <h4 className="k20-drawer-title" id={headingId}>
                背光底片检片台
              </h4>
              <button
                ref={closeBtnRef}
                type="button"
                className="k20-drawer-close"
                aria-label="关闭检片抽屉"
                onClick={closeDrawer}
              >
                ×
              </button>
            </div>

            <div className="k20-neg-strip">
              {NEG_FRAMES.map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  className="k20-neg-btn"
                  aria-pressed={frame.id === selectedFrame}
                  onClick={() => setSelectedFrame(frame.id)}
                >
                  {frame.id}
                </button>
              ))}
            </div>

            <div className="k20-neg-readout">{currentFrameObj?.info ?? ''}</div>
          </div>

          <button
            type="button"
            className="k20-pick-btn"
            aria-pressed={isPicked}
            onClick={() => {
              if (isPicked) {
                setPickedFrames((prev) => prev.filter((id) => id !== selectedFrame));
              } else {
                setPickedFrames((prev) => [...prev, selectedFrame]);
                spawnToast('amber', `PICK #${selectedFrame} · 已加入暗房放相清单`);
              }
            }}
          >
            {isPicked ? `已精选放相 ✓ (${selectedFrame})` : `标记精选底片 (${selectedFrame})`}
          </button>
        </div>
      </aside>

      <div className="k20-toast-stack" role="status" aria-live="polite" style={toastStyle}>
        {toasts.map((toast) => (
          <div key={toast.id} className="k20-toast-slip" data-tone={toast.tone}>
            <span>{toast.text}</span>
            <button
              type="button"
              className="k20-toast-x"
              aria-label="关闭通知条"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
            <span className="k20-toast-bar" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
