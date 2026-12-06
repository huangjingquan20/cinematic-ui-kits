import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export interface GalleryStop {
  id: string;
  name: string;
  hallCode: string;
}

export interface DrawerToastBadgeProps {
  deskTitle?: string;
  hallTag?: string;
  drawerTitle?: string;
  stops?: GalleryStop[];
  className?: string;
}

interface ToastEntry {
  id: number;
  text: string;
}

const DEFAULT_STOPS: GalleryStop[] = [
  { id: 's1', name: '罗马洞石穹廊 · 雕塑单体', hallCode: 'HALL G1' },
  { id: 's2', name: '素石与古铜器物恒温展柜', hallCode: 'HALL G2' },
  { id: 's3', name: '北向锯齿天窗漫射中庭', hallCode: 'HALL G3' },
];

const GALLERY_NOTICES = [
  'G1 穹廊天窗照度已自动平衡至 420 lx',
  '14:30 策展人导览尚余 3 席，请至服务台领取耳机',
  '《静默穹顶》32cm 复刻件新批次已入馆藏柜',
  'G2 展厅恒湿系统稳定维持 48% 相对湿度',
];

const STYLES = `
.k10-fbk-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 560px;
  min-height: 314px;
  margin: 0 auto;
  padding: 12px 14px 118px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  overflow: hidden;
  overflow: clip;
}
.k10-fbk-root,
.k10-fbk-root *,
.k10-fbk-root *::before,
.k10-fbk-root *::after {
  box-sizing: border-box;
}
.k10-fbk-main {
  display: block;
}
.k10-fbk-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.k10-fbk-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--k10-text, #262320);
}
.k10-fbk-tag {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-accent, #7c634b);
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.k10-fbk-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.k10-fbk-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  line-height: 1.3;
  background-color: var(--k10-plinth, #f8f5ef);
  border: 1px solid var(--k10-border, #d5ccbe);
  color: var(--k10-text, #262320);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.k10-fbk-badge--open {
  background-color: var(--k10-accent-soft, rgba(124, 99, 75, 0.11));
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
  font-weight: 600;
}
.k10-fbk-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--k10-accent, #7c634b);
  animation: k10-fbk-breathe 2.4s ease-in-out infinite;
}
@keyframes k10-fbk-breathe {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.75); }
}
.k10-fbk-badge--mono {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
}
.k10-fbk-console {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.k10-fbk-btn {
  appearance: none;
  padding: 7px 12px;
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: 999px;
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
  transition: background-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    border-color 0.22s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-fbk-btn:hover {
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
}
.k10-fbk-btn--primary {
  background-color: var(--k10-accent, #7c634b);
  border-color: var(--k10-accent-deep, #5e4936);
  color: #f8f5ef;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(94, 73, 54, 0.22);
}
.k10-fbk-btn--primary:hover {
  background-color: var(--k10-accent-deep, #5e4936);
  color: #f8f5ef;
}
.k10-fbk-hint {
  margin: 10px 0 0;
  font-size: 11.5px;
  color: var(--k10-muted, #5c554c);
}
.k10-fbk-backdrop {
  position: absolute;
  inset: 0;
  background-color: rgba(38, 35, 32, 0.34);
  opacity: 0;
  pointer-events: none;
  z-index: 15;
  transition: opacity 0.26s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-fbk-root[data-open='true'] .k10-fbk-backdrop {
  opacity: 1;
  pointer-events: auto;
}
.k10-fbk-drawer {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: min(84%, 284px);
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  border-left: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: -12px 0 28px rgba(38, 35, 32, 0.18);
  z-index: 20;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  overflow: clip;
  clip-path: inset(0 0 0 100%);
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
  transition: clip-path 0.3s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    opacity 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    visibility 0s linear 0.3s;
}
.k10-fbk-root[data-open='true'] .k10-fbk-drawer {
  clip-path: inset(0 0 0 -40px);
  opacity: 1;
  pointer-events: auto;
  visibility: visible;
  transition: clip-path 0.3s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    opacity 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    visibility 0s linear 0s;
}
.k10-fbk-dhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  background-color: var(--k10-surface, #eae3d6);
  border-bottom: 1px solid var(--k10-border, #d5ccbe);
}
.k10-fbk-dtitle {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--k10-text, #262320);
}
.k10-fbk-close {
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid var(--k10-border, #d5ccbe);
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-size: 14px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.k10-fbk-close:hover {
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
}
.k10-fbk-dcta-band {
  padding: 8px 12px;
  background-color: var(--k10-bg, #f2ede4);
  border-bottom: 1px solid var(--k10-border, #d5ccbe);
}
.k10-fbk-dcta {
  appearance: none;
  width: 100%;
  padding: 7px 11px;
  border: 1px solid var(--k10-accent-deep, #5e4936);
  border-radius: 999px;
  background-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.k10-fbk-dcta:hover {
  background-color: var(--k10-accent-deep, #5e4936);
}
.k10-fbk-stops {
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 11.5px;
}
.k10-fbk-stop {
  padding: 6px 8px;
  border-radius: 6px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
.k10-fbk-scode {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-accent, #7c634b);
  flex-shrink: 0;
}
.k10-fbk-sname {
  color: var(--k10-text, #262320);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k10-fbk-toasts {
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 8px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  pointer-events: none;
}
.k10-fbk-toast {
  pointer-events: auto;
  max-width: min(100%, 300px);
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 9px 6px;
  border-radius: 7px;
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: 0 5px 14px rgba(38, 35, 32, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.85);
  font-size: 11.5px;
  line-height: 1.28;
  animation: k10-fbk-slide 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
@keyframes k10-fbk-slide {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.k10-fbk-tdot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--k10-accent, #7c634b);
  flex-shrink: 0;
}
.k10-fbk-tmsg {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k10-fbk-tdismiss {
  appearance: none;
  flex-shrink: 0;
  border: 0;
  background: transparent;
  color: var(--k10-muted, #5c554c);
  font-size: 13px;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
}
.k10-fbk-tdismiss:hover {
  color: var(--k10-accent-deep, #5e4936);
}
.k10-fbk-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k10-fbk-root { padding: 10px 10px 116px; }
  .k10-fbk-btn { padding: 6px 10px; font-size: 11.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-fbk-root,
  .k10-fbk-root *,
  .k10-fbk-root *::before,
  .k10-fbk-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k10-fbk-drawer,
  .k10-fbk-drawer *,
  .k10-fbk-backdrop {
    transition: none !important;
  }
}
`;

export function DrawerToastBadge({
  deskTitle = '展厅导览与播报台',
  hallTag = 'GALLERY DESK · G1',
  drawerTitle = '策展导览清单',
  stops = DEFAULT_STOPS,
  className,
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const drawerId = `${uid}-drawer`;
  const titleId = `${uid}-dtitle`;

  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const [hint, setHint] = useState('右侧滑出策展导览抽屉，底部铭牌播报最多叠放 3 条。');

  const rootRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const toastSeqRef = useRef(0);
  const msgSeqRef = useRef(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const safeStops = stops.length > 0 ? stops : DEFAULT_STOPS;

  useLayoutEffect(() => {
    if (mainRef.current) {
      mainRef.current.inert = open;
    }
    if (drawerRef.current) {
      drawerRef.current.inert = !open;
    }
    if (open) {
      if (closeBtnRef.current) {
        closeBtnRef.current.focus({ preventScroll: true });
      } else {
        drawerRef.current?.focus({ preventScroll: true });
      }
    }
  }, [open]);

  useEffect(() => {
    const activeIds = new Set(toasts.map((item) => item.id));
    timersRef.current.forEach((timer, id) => {
      if (!activeIds.has(id)) {
        clearTimeout(timer);
        timersRef.current.delete(id);
      }
    });
  }, [toasts]);

  useLayoutEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback((text: string) => {
    toastSeqRef.current += 1;
    const id = toastSeqRef.current;

    setToasts((prev) => {
      const next = [...prev, { id, text }];
      return next.length > 3 ? next.slice(next.length - 3) : next;
    });

    const timer = setTimeout(() => {
      timersRef.current.delete(id);
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
    timersRef.current.set(id, timer);
  }, []);

  const clearToasts = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const openDrawer = useCallback(() => {
    if (mainRef.current) {
      mainRef.current.inert = true;
    }
    if (drawerRef.current) {
      drawerRef.current.inert = false;
    }
    setOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    if (mainRef.current) {
      mainRef.current.inert = false;
      mainRef.current.removeAttribute('aria-hidden');
    }
    openBtnRef.current?.focus({ preventScroll: true });
    if (drawerRef.current) {
      drawerRef.current.setAttribute('aria-hidden', 'true');
      drawerRef.current.inert = true;
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleDocKeyDown = (ev: globalThis.KeyboardEvent) => {
      const rootEl = rootRef.current;
      const drawerEl = drawerRef.current;
      if (!rootEl || !drawerEl) return;
      const active = document.activeElement;
      if (
        active instanceof Element &&
        !rootEl.contains(active) &&
        active.closest('[role="dialog"]')
      ) {
        return;
      }
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeDrawer();
        return;
      }
      if (ev.key === 'Tab') {
        const focusables = Array.from(drawerEl.querySelectorAll<HTMLElement>(focusableSelector));
        if (focusables.length === 0) {
          ev.preventDefault();
          drawerEl.focus({ preventScroll: true });
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (!drawerEl.contains(active) || active === drawerEl) {
          ev.preventDefault();
          (ev.shiftKey ? last : first).focus({ preventScroll: true });
          return;
        }
        if (ev.shiftKey && active === first) {
          ev.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!ev.shiftKey && active === last) {
          ev.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener('keydown', handleDocKeyDown);
    return () => {
      document.removeEventListener('keydown', handleDocKeyDown);
    };
  }, [open, closeDrawer]);

  const handleNotify = () => {
    const text = GALLERY_NOTICES[msgSeqRef.current % GALLERY_NOTICES.length] ?? GALLERY_NOTICES[0]!;
    msgSeqRef.current += 1;
    pushToast(text);
  };

  const handleReserve = () => {
    pushToast('已登记 14:30 北翼洞石穹廊专场导览席位');
    setHint('已登记专场席位，凭电子导览码提前 10 分钟入场。');
  };

  return (
    <div
      ref={rootRef}
      className={className ? `k10-fbk-root ${className}` : 'k10-fbk-root'}
      data-open={open ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div
        ref={mainRef}
        className="k10-fbk-main"
        data-k10-fbk-main=""
        aria-hidden={open || undefined}
      >
        <div className="k10-fbk-head">
          <h3 className="k10-fbk-title">{deskTitle}</h3>
          <span className="k10-fbk-tag">{hallTag}</span>
        </div>

        <div className="k10-fbk-badges" aria-label="展厅实时状态">
          <span className="k10-fbk-badge k10-fbk-badge--open">
            <span className="k10-fbk-dot" aria-hidden="true" />
            主展厅开放
          </span>
          <span className="k10-fbk-badge k10-fbk-badge--mono">420 LX</span>
          <span className="k10-fbk-badge k10-fbk-badge--mono">48% RH</span>
        </div>

        <div className="k10-fbk-console">
          <button
            ref={openBtnRef}
            type="button"
            className="k10-fbk-btn k10-fbk-btn--primary"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={() => (open ? closeDrawer() : openDrawer())}
          >
            打开策展导览
          </button>
          <button type="button" className="k10-fbk-btn" onClick={handleNotify}>
            发送展厅播报
          </button>
          <button type="button" className="k10-fbk-btn" onClick={clearToasts}>
            清除播报
          </button>
        </div>

        <p className="k10-fbk-hint">{hint}</p>
      </div>

      <div className="k10-fbk-backdrop" aria-hidden="true" onClick={closeDrawer} />

      <aside
        ref={drawerRef}
        id={drawerId}
        className="k10-fbk-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        tabIndex={-1}
      >
        <div className="k10-fbk-dhead">
          <h4 id={titleId} className="k10-fbk-dtitle">
            {drawerTitle}
          </h4>
          <button
            ref={closeBtnRef}
            type="button"
            className="k10-fbk-close"
            aria-label="关闭策展导览"
            onClick={closeDrawer}
          >
            ×
          </button>
        </div>

        <div className="k10-fbk-dcta-band">
          <button type="button" className="k10-fbk-dcta" onClick={handleReserve}>
            登记专场导览席位
          </button>
        </div>

        <div className="k10-fbk-stops">
          {safeStops.map((stop) => (
            <div key={stop.id} className="k10-fbk-stop">
              <span className="k10-fbk-sname">{stop.name}</span>
              <span className="k10-fbk-scode">{stop.hallCode}</span>
            </div>
          ))}
        </div>
      </aside>

      <div className="k10-fbk-toasts" role="status" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className="k10-fbk-toast">
            <span className="k10-fbk-tdot" aria-hidden="true" />
            <span className="k10-fbk-tmsg">{item.text}</span>
            <button
              type="button"
              className="k10-fbk-tdismiss"
              aria-label="关闭播报"
              onClick={() => dismissToast(item.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DrawerToastBadge;
