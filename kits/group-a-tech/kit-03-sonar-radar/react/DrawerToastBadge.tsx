import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface SonarToastEntry {
  id: number;
  text: string;
  tone: 'info' | 'alert';
}

export interface DrawerToastBadgeProps {
  targetTitle?: string;
  defaultOpen?: boolean;
  className?: string;
}

const STYLES = `
.k03-fb-stage,
.k03-fb-stage *,
.k03-fb-stage *::before,
.k03-fb-stage *::after { box-sizing: border-box; }
.k03-fb-stage {
  position: relative;
  width: 100%;
  max-width: 540px;
  min-height: 298px;
  margin: 0 auto;
  padding: 10px 12px 108px;
  background-color: var(--k03-surface, #082026);
  background-image: linear-gradient(180deg, var(--k03-surface, #082026) 0%, var(--k03-bg, #041114) 100%);
  color: var(--k03-text, #e2fdf4);
  color-scheme: dark;
  border: 1px solid var(--k03-border, #13424c);
  border-radius: var(--k03-radius, 4px);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(16, 245, 160, 0.14);
  font-family: var(--k03-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  overflow: hidden;
  overflow: clip;
}
.k03-fb-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 8px; }
.k03-fb-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 7px;
  border-radius: 2px;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.9);
  color: var(--k03-muted, #7eb8b2);
  white-space: nowrap;
}
.k03-fb-badge-live {
  border-color: rgba(16, 245, 160, 0.45);
  background: rgba(16, 245, 160, 0.12);
  color: var(--k03-accent, #10f5a0);
}
.k03-fb-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--k03-accent, #10f5a0);
  box-shadow: 0 0 8px rgba(16, 245, 160, 0.85);
  animation: k03-fb-ping 2s ease-in-out infinite;
}
@keyframes k03-fb-ping {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.38; transform: scale(0.78); }
}
.k03-fb-caption { margin: 0 0 10px; font-size: 11px; line-height: 1.45; color: var(--k03-muted, #7eb8b2); }
.k03-fb-console { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.k03-fb-act {
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.92);
  color: var(--k03-text, #e2fdf4);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  padding: 8px 6px;
  border-radius: 3px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-fb-act-primary {
  border-color: var(--k03-accent, #10f5a0);
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
  font-weight: 700;
}
.k03-fb-act-warn {
  border-color: rgba(251, 113, 133, 0.5);
  background: rgba(251, 113, 133, 0.12);
  color: #fecdd3;
}
.k03-fb-act:hover { border-color: var(--k03-accent, #10f5a0); }
.k03-fb-act:focus-visible,
.k03-fb-close:focus-visible,
.k03-fb-silent-btn:focus-visible,
.k03-fb-toast-x:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
.k03-fb-backdrop { position: absolute; inset: 0; z-index: 15; background: rgba(2, 9, 11, 0.58); }
.k03-fb-backdrop[hidden],
.k03-fb-drawer[hidden] { display: none !important; }
.k03-fb-drawer {
  position: absolute;
  top: 8px;
  left: 8px;
  bottom: 106px;
  width: min(252px, calc(100% - 16px));
  z-index: 20;
  background-color: #051519;
  background-image: linear-gradient(180deg, #0b2931 0%, #051519 100%);
  border: 1px solid var(--k03-accent, #10f5a0);
  border-radius: 3px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.56);
  transform: translateX(-108%);
  transition: transform 0.24s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
  overflow: hidden;
  overflow: clip;
}
.k03-fb-drawer[data-open="1"] { transform: translateX(0); }
.k03-fb-d-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(19, 66, 76, 0.85);
}
.k03-fb-d-title {
  margin: 0;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  color: var(--k03-accent, #10f5a0);
  white-space: nowrap;
}
.k03-fb-close {
  appearance: none;
  width: 22px;
  height: 22px;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(4, 17, 20, 0.9);
  color: var(--k03-text, #e2fdf4);
  font-size: 13px;
  line-height: 1;
  border-radius: 2px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.k03-fb-silent-btn {
  appearance: none;
  width: 100%;
  border: 1px solid var(--k03-accent, #10f5a0);
  background: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 8px;
  border-radius: 2px;
  cursor: pointer;
  text-align: center;
  white-space: nowrap;
}
.k03-fb-silent-btn[aria-pressed="true"] {
  background: rgba(56, 232, 255, 0.16);
  border-color: var(--k03-accent-alt, #38e8ff);
  color: var(--k03-accent-alt, #38e8ff);
}
.k03-fb-d-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.k03-fb-d-cell {
  background: rgba(4, 17, 20, 0.85);
  border: 1px solid rgba(19, 66, 76, 0.8);
  border-radius: 2px;
  padding: 5px 6px;
  font-family: var(--k03-mono, ui-monospace, monospace);
}
.k03-fb-d-k { display: block; font-size: 9px; color: var(--k03-muted, #7eb8b2); }
.k03-fb-d-v { display: block; font-size: 11px; font-weight: 700; color: var(--k03-text, #e2fdf4); }
.k03-fb-toasts {
  position: absolute;
  right: 10px;
  bottom: 8px;
  z-index: 30;
  width: calc(100% - 20px);
  max-width: 316px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  pointer-events: none;
}
.k03-fb-toast {
  height: 26px;
  max-height: 26px;
  max-width: 100%;
  padding: 0 7px 0 9px;
  border-radius: 2px;
  border: 1px solid rgba(16, 245, 160, 0.48);
  border-left: 3px solid var(--k03-accent, #10f5a0);
  background: rgba(4, 21, 25, 0.96);
  color: var(--k03-text, #e2fdf4);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
.k03-fb-toast[data-tone="alert"] {
  border-color: rgba(251, 113, 133, 0.55);
  border-left-color: var(--k03-danger, #fb7185);
  color: #fecdd3;
}
.k03-fb-toast-txt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.k03-fb-toast-x {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k03-muted, #7eb8b2);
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
.k03-fb-toast-x:hover { color: var(--k03-text, #e2fdf4); }
@media (prefers-reduced-motion: reduce) {
  .k03-fb-stage, .k03-fb-stage *, .k03-fb-stage *::before, .k03-fb-stage *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k03-fb-dot { animation: none !important; }
}
`;

export function DrawerToastBadge({
  targetTitle = '目标档案 · B-02',
  defaultOpen = false,
  className = '',
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const [silentMode, setSilentMode] = useState<boolean>(false);
  const [toasts, setToasts] = useState<SonarToastEntry[]>([]);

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
      const entry: SonarToastEntry = { id, text: `#${id} ${text}`, tone };
      setToasts((prev) => {
        const next = [...prev, entry];
        if (next.length > 3) {
          return next.slice(next.length - 3);
        }
        return next;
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

  const toggleSilent = () => {
    const next = !silentMode;
    setSilentMode(next);
    pushToast(next ? '已切换至零辐射被动水听模式' : '已恢复主动声呐定时发射', 'info');
  };

  return (
    <>
      <style>{STYLES}</style>
      <section className={`k03-fb-stage ${className}`.trim()} aria-label="声呐抽屉与回波通知舞台">
        <div className="k03-fb-badges">
          <span className="k03-fb-badge k03-fb-badge-live">
            <span className="k03-fb-dot" aria-hidden="true" />
            <span>SONAR LIVE</span>
          </span>
          <span className="k03-fb-badge">DEPTH 6420M</span>
          <span className="k03-fb-badge">14.8 kHz</span>
        </div>
        <p className="k03-fb-caption">左侧浮窗档案抽屉与右下角单行回波通知栈协同分层，互不遮挡。</p>
        <div className="k03-fb-console">
          <button
            ref={openBtnRef}
            type="button"
            className="k03-fb-act k03-fb-act-primary"
            onClick={() => setOpen(true)}
          >
            目标档案
          </button>
          <button
            type="button"
            className="k03-fb-act"
            onClick={() => pushToast('收到 B-02 回波确认 · SNR 42dB', 'info')}
          >
            回波通知
          </button>
          <button
            type="button"
            className="k03-fb-act k03-fb-act-warn"
            onClick={() => pushToast('海沟侧壁强反射 · 建议降低发射增益', 'alert')}
          >
            异常告警
          </button>
        </div>

        <div className="k03-fb-backdrop" hidden={!open} onClick={() => closeDrawer(true)} />
        <aside
          className="k03-fb-drawer"
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${uid}-title`}
          aria-hidden={!open}
          data-open={open ? '1' : '0'}
          hidden={!open}
        >
          <div className="k03-fb-d-head">
            <h3 id={`${uid}-title`} className="k03-fb-d-title">
              {targetTitle}
            </h3>
            <button
              ref={closeBtnRef}
              type="button"
              className="k03-fb-close"
              aria-label="关闭抽屉"
              onClick={() => closeDrawer(true)}
            >
              ×
            </button>
          </div>
          <button
            type="button"
            className="k03-fb-silent-btn"
            aria-pressed={silentMode}
            onClick={toggleSilent}
          >
            {silentMode ? '静默监听：已启用' : '静默监听：关闭'}
          </button>
          <div className="k03-fb-d-grid">
            <div className="k03-fb-d-cell">
              <span className="k03-fb-d-k">方位 / 距离</span>
              <span className="k03-fb-d-v">042° · 2.4 NM</span>
            </div>
            <div className="k03-fb-d-cell">
              <span className="k03-fb-d-k">潜深 / 置信</span>
              <span className="k03-fb-d-v">-6420m · 98%</span>
            </div>
          </div>
        </aside>

        <div className="k03-fb-toasts" aria-live="polite" aria-atomic="false">
          {toasts.map((t) => (
            <div key={t.id} className="k03-fb-toast" role="status" data-tone={t.tone}>
              <span className="k03-fb-toast-txt">{t.text}</span>
              <button
                type="button"
                className="k03-fb-toast-x"
                aria-label="关闭通知"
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
