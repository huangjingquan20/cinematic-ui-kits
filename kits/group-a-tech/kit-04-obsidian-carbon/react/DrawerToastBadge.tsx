import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface CarbonRadioToast {
  id: number;
  text: string;
  tone: 'info' | 'alert';
}

export interface DrawerToastBadgeProps {
  drawerTitle?: string;
  defaultOpen?: boolean;
  className?: string;
}

const STYLES = `
.k04-sht-stage,
.k04-sht-stage *,
.k04-sht-stage *::before,
.k04-sht-stage *::after { box-sizing: border-box; }
.k04-sht-stage {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 298px;
  margin: 0 auto;
  padding: 10px 12px 108px;
  background-color: var(--k04-surface, #16171b);
  background-image:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.026) 0 2px, transparent 2px 6px),
    repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.42) 0 2px, transparent 2px 6px);
  color: var(--k04-text, #f4f4f6);
  color-scheme: dark;
  border: 1px solid var(--k04-border, #2c2f38);
  border-top: 2px solid var(--k04-accent, #f97316);
  box-shadow: 0 16px 34px rgba(0, 0, 0, 0.46);
  font-family: var(--k04-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k04-sht-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 8px; }
.k04-sht-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 7px;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  background: #0d0e12;
  border: 1px solid var(--k04-border, #2c2f38);
  color: var(--k04-muted, #a1a5b0);
  white-space: nowrap;
}
.k04-sht-badge-pit {
  border-color: rgba(249, 115, 22, 0.55);
  background: rgba(249, 115, 22, 0.14);
  color: var(--k04-accent-alt, #fb923c);
}
.k04-sht-led {
  width: 6px;
  height: 6px;
  background: var(--k04-accent, #f97316);
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.9);
  animation: k04-sht-led 1.9s ease-in-out infinite;
}
@keyframes k04-sht-led { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
.k04-sht-caption { margin: 0 0 10px; font-size: 11px; line-height: 1.45; color: var(--k04-muted, #a1a5b0); }
.k04-sht-console { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.k04-sht-btn {
  appearance: none;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0d0e12;
  color: var(--k04-text, #f4f4f6);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 8px 6px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  clip-path: polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px);
  transition: transform 0.12s ease, border-color 0.16s ease;
}
.k04-sht-btn:active { transform: translateY(1.5px); }
.k04-sht-btn-primary {
  border-color: var(--k04-accent, #f97316);
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
}
.k04-sht-btn-alert { border-color: rgba(239, 68, 68, 0.55); background: rgba(239, 68, 68, 0.14); color: #fecaca; }
.k04-sht-btn:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-sht-btn-primary:focus-visible,
.k04-sht-limit-btn:focus-visible {
  outline: 2px solid var(--k04-ink-on-accent, #0a0a0c);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 2px var(--k04-text, #f4f4f6);
}
.k04-sht-limit-btn[aria-pressed="true"]:focus-visible {
  outline: 2px solid var(--k04-accent, #f97316);
  outline-offset: -3px;
  box-shadow: inset 0 0 0 1px rgba(249, 115, 22, 0.35);
}
.k04-sht-close:focus-visible,
.k04-sht-tx:focus-visible { outline: 2px solid var(--k04-accent, #f97316); outline-offset: 2px; }
.k04-sht-backdrop { position: absolute; inset: 0; z-index: 15; background: rgba(6, 6, 8, 0.62); }
.k04-sht-backdrop[hidden],
.k04-sht-drawer[hidden] { display: none !important; }
.k04-sht-drawer {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  max-height: 182px;
  z-index: 20;
  padding: 10px 12px 11px;
  background: linear-gradient(180deg, #1b1d24 0%, #101116 100%);
  border-bottom: 2px solid var(--k04-accent, #f97316);
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.6);
  transform: translateY(-106%);
  transition: transform 0.24s var(--k04-ease, cubic-bezier(0.2, 0.9, 0.25, 1));
  overflow: hidden;
  overflow: clip;
}
.k04-sht-drawer[data-open="1"] { transform: translateY(0); }
.k04-sht-d-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--k04-border, #2c2f38);
}
.k04-sht-d-title {
  margin: 0;
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--k04-accent-alt, #fb923c);
}
.k04-sht-close {
  appearance: none;
  width: 22px;
  height: 22px;
  border: 1px solid var(--k04-border, #2c2f38);
  background: #0d0e12;
  color: var(--k04-text, #f4f4f6);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.k04-sht-limit-btn {
  appearance: none;
  width: 100%;
  border: 0;
  background: var(--k04-accent, #f97316);
  color: var(--k04-ink-on-accent, #0a0a0c);
  font-family: inherit;
  font-size: 11px;
  font-weight: 800;
  padding: 6px 10px;
  cursor: pointer;
  clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
  white-space: nowrap;
}
.k04-sht-limit-btn[aria-pressed="true"] {
  background: rgba(74, 222, 128, 0.16);
  color: #86efac;
  border: 1px solid rgba(74, 222, 128, 0.5);
  clip-path: none;
}
.k04-sht-d-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.k04-sht-d-cell { background: #0b0c10; border: 1px solid var(--k04-border, #2c2f38); padding: 5px 6px; font-family: var(--k04-mono, ui-monospace, monospace); }
.k04-sht-d-k { display: block; font-size: 9px; color: var(--k04-muted, #a1a5b0); }
.k04-sht-d-v { display: block; font-size: 11px; font-weight: 700; color: var(--k04-text, #f4f4f6); }
.k04-sht-toasts {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 4px;
  pointer-events: none;
}
.k04-sht-toast {
  height: 26px;
  max-height: 26px;
  width: 100%;
  padding: 0 7px 0 9px;
  background: rgba(12, 13, 17, 0.97);
  border: 1px solid var(--k04-border, #2c2f38);
  border-left: 3px solid var(--k04-accent, #f97316);
  color: var(--k04-text, #f4f4f6);
  font-family: var(--k04-mono, ui-monospace, monospace);
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  pointer-events: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
}
.k04-sht-toast[data-tone="alert"] { border-color: rgba(239, 68, 68, 0.52); border-left-color: var(--k04-danger, #ef4444); color: #fecaca; }
.k04-sht-ttxt { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k04-sht-tx {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k04-muted, #a1a5b0);
  font-size: 12px;
  line-height: 1;
  width: 16px;
  height: 16px;
  padding: 0;
  cursor: pointer;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.k04-sht-tx:hover { color: var(--k04-text, #f4f4f6); }
@media (prefers-reduced-motion: reduce) {
  .k04-sht-stage, .k04-sht-stage *, .k04-sht-stage *::before, .k04-sht-stage *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k04-sht-led { animation: none !important; }
}
`;

export function DrawerToastBadge({
  drawerTitle = 'PIT-WALL · 维修区卷帘',
  defaultOpen = false,
  className = '',
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const [limiter, setLimiter] = useState<boolean>(false);
  const [toasts, setToasts] = useState<CarbonRadioToast[]>([]);

  const seqRef = useRef<number>(0);
  const timersRef = useRef<Map<number, number>>(new Map());
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, tone: 'info' | 'alert') => {
      seqRef.current += 1;
      const id = seqRef.current;
      const entry: CarbonRadioToast = { id, text: `RADIO #${id} · ${text}`, tone };
      setToasts((prev) => {
        const next = [...prev, entry];
        return next.length > 3 ? next.slice(next.length - 3) : next;
      });
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 6500);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    if (restoreFocus) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(raf);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, closeDrawer]);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  const toggleLimiter = () => {
    const next = !limiter;
    setLimiter(next);
    pushToast(next ? 'PIT LIMITER 60 km/h 已锁定' : 'PIT LIMITER 已解除 · 恢复全功率', 'info');
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k04-sht-stage ${className}`.trim()} aria-label="维修区卷帘抽屉与电台播报舞台">
        <div className="k04-sht-badges">
          <span className="k04-sht-badge k04-sht-badge-pit">
            <span className="k04-sht-led" aria-hidden="true" />
            <span>PIT READY</span>
          </span>
          <span className="k04-sht-badge">CARBON 3K</span>
          <span className="k04-sht-badge">BRAKE 88°C</span>
        </div>
        <p className="k04-sht-caption">顶部下翻维修卷帘与底部通栏电台播报栈分层隔离，零遮挡协同。</p>
        <div className="k04-sht-console">
          <button
            ref={openBtnRef}
            type="button"
            className="k04-sht-btn k04-sht-btn-primary"
            onClick={() => setOpen(true)}
          >
            维修抽屉
          </button>
          <button
            type="button"
            className="k04-sht-btn"
            onClick={() => pushToast('BOX THIS LAP · 换胎与前翼微调就绪', 'info')}
          >
            进站通知
          </button>
          <button
            type="button"
            className="k04-sht-btn k04-sht-btn-alert"
            onClick={() => pushToast('前右碳陶制动盘超温 740°C · 建议拉开跟车', 'alert')}
          >
            高温告警
          </button>
        </div>

        <div className="k04-sht-backdrop" hidden={!open} onClick={() => closeDrawer(true)} />
        <aside
          className="k04-sht-drawer"
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${uid}-title`}
          aria-hidden={!open}
          data-open={open ? '1' : '0'}
          hidden={!open}
        >
          <div className="k04-sht-d-head">
            <h3 id={`${uid}-title`} className="k04-sht-d-title">
              {drawerTitle}
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              className="k04-sht-close"
              aria-label="关闭抽屉"
              onClick={() => closeDrawer(true)}
            >
              ×
            </button>
          </div>
          <button
            type="button"
            className="k04-sht-limit-btn"
            aria-pressed={limiter}
            onClick={toggleLimiter}
          >
            {limiter ? '进站限速 60 km/h：已启用' : '进站限速 60 km/h：关闭'}
          </button>
          <div className="k04-sht-d-grid">
            <div className="k04-sht-d-cell">
              <span className="k04-sht-d-k">前胎温</span>
              <span className="k04-sht-d-v">94°C</span>
            </div>
            <div className="k04-sht-d-cell">
              <span className="k04-sht-d-k">后胎温</span>
              <span className="k04-sht-d-v">91°C</span>
            </div>
            <div className="k04-sht-d-cell">
              <span className="k04-sht-d-k">扭矩锁</span>
              <span className="k04-sht-d-v">42 N·m</span>
            </div>
          </div>
        </aside>

        <div className="k04-sht-toasts" aria-live="polite" aria-atomic="false">
          {toasts.map((t) => (
            <div key={t.id} className="k04-sht-toast" role="status" data-tone={t.tone}>
              <span className="k04-sht-ttxt">{t.text}</span>
              <button
                type="button"
                className="k04-sht-tx"
                aria-label="关闭播报"
                onClick={() => dismissToast(t.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default DrawerToastBadge;
