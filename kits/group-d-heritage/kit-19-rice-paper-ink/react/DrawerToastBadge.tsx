import { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface StatusBadge {
  id: string;
  label: string;
  variant: 'live' | 'seal' | 'archival';
  chopChar?: string;
}

export interface DrawerToastBadgeProps {
  drawerTitle?: string;
  badges?: StatusBadge[];
  toastDurationMs?: number;
  className?: string;
}

interface ToastEntry {
  id: number;
  tone: 'ink' | 'seal';
  text: string;
}

const DEFAULT_BADGES: StatusBadge[] = [
  { id: 'kiln', label: '窑口开窑中', variant: 'live' },
  { id: 'limited', label: '限量 09/36', variant: 'seal' },
  { id: 'heritage', label: '非遗监制', variant: 'archival', chopChar: '鉴' },
];

const STYLES = `
.k19-fb-root,
.k19-fb-root *,
.k19-fb-root *::before,
.k19-fb-root *::after {
  box-sizing: border-box;
}
.k19-fb-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  min-height: 312px;
  max-height: 365px;
  margin: 0 auto;
  padding: 16px;
  color: var(--k19-text, #1c1917);
  font-family: var(--k19-font-sans, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif);
  background-color: var(--k19-bg, #f6f1e7);
  background-image:
    radial-gradient(120% 90% at 12% 8%, rgba(255, 252, 245, 0.72), transparent 55%),
    radial-gradient(90% 80% at 92% 94%, rgba(184, 155, 106, 0.14), transparent 60%),
    repeating-linear-gradient(112deg, rgba(28, 25, 23, 0.016) 0 1px, transparent 1px 11px);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: var(--k19-radius-lg, 6px);
  box-shadow: var(--k19-shadow, 0 10px 26px -14px rgba(28, 25, 23, 0.2), 0 1px 2px rgba(28, 25, 23, 0.06));
  overflow: hidden;
}
.k19-fb-grain {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: multiply;
}
.k19-fb-stage {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.k19-fb-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.k19-fb-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.18));
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--k19-ink-mid, #3b3530);
}
.k19-fb-badge-live {
  border-color: rgba(75, 99, 88, 0.42);
  color: var(--k19-celadon, #4b6358);
}
.k19-fb-pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--k19-celadon, #4b6358);
  animation: k19-kiln-pulse 2.2s ease-in-out infinite;
}
@keyframes k19-kiln-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(1.3); }
}
.k19-fb-badge-seal {
  border: 1.5px solid var(--k19-accent, #b83227);
  color: var(--k19-accent, #b83227);
}
.k19-fb-mini-chop {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  font-size: 10px;
  font-weight: 700;
  border-radius: 2px;
}
.k19-fb-console {
  padding: 14px;
  background: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
  border-radius: var(--k19-radius-md, 4px);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.k19-fb-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k19-text, #1c1917);
}
.k19-fb-desc {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--k19-muted, #625950);
}
.k19-fb-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.k19-fb-btn {
  appearance: none;
  padding: 8px 12px;
  border-radius: var(--k19-radius-sm, 2px);
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, transform 150ms ease;
}
.k19-fb-btn:active {
  transform: translateY(1px);
}
.k19-fb-btn-primary {
  background: var(--k19-accent, #b83227);
  color: var(--k19-surface, #fbf8f2);
  border: 1px solid var(--k19-accent-deep, #94251c);
}
.k19-fb-btn-primary:hover {
  background: var(--k19-accent-deep, #94251c);
}
.k19-fb-btn-ink {
  background: var(--k19-bg, #f6f1e7);
  color: var(--k19-text, #1c1917);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.28));
}
.k19-fb-btn-ink:hover {
  border-color: var(--k19-text, #1c1917);
}
.k19-fb-btn-celadon {
  background: transparent;
  color: var(--k19-celadon, #4b6358);
  border: 1px solid rgba(75, 99, 88, 0.45);
}
.k19-fb-btn-celadon:hover {
  background: var(--k19-celadon-soft, rgba(75, 99, 88, 0.11));
}
.k19-fb-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(28, 25, 23, 0.36);
  opacity: 0;
  pointer-events: none;
  transition: opacity 240ms ease;
  z-index: 10;
}
.k19-fb-root[data-drawer-open="true"] .k19-fb-backdrop {
  opacity: 1;
  pointer-events: auto;
}
.k19-fb-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(280px, 86%);
  background: var(--k19-surface, #fbf8f2);
  border-left: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.28));
  box-shadow: -12px 0 28px -12px rgba(28, 25, 23, 0.32);
  padding: 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  transform: translate3d(102%, 0, 0);
  transition: transform 280ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
  z-index: 20;
  visibility: hidden;
}
.k19-fb-root[data-drawer-open="true"] .k19-fb-drawer {
  transform: translate3d(0, 0, 0);
  visibility: visible;
}
.k19-fb-drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
}
.k19-fb-drawer-title {
  margin: 0;
  font-family: var(--k19-font-serif, "Songti SC", serif);
  font-size: 14.5px;
  font-weight: 700;
  color: var(--k19-text, #1c1917);
}
.k19-fb-close {
  appearance: none;
  width: 26px;
  height: 26px;
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.2));
  background: var(--k19-bg, #f6f1e7);
  color: var(--k19-ink-mid, #3b3530);
  border-radius: 2px;
  cursor: pointer;
  font-size: 15px;
  line-height: 1;
}
.k19-fb-ledger {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k19-fb-ledger-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  background: var(--k19-bg, #f6f1e7);
  border: 1px solid var(--k19-border, rgba(28, 25, 23, 0.14));
  border-radius: 2px;
  font-size: 12px;
}
.k19-fb-ledger-price {
  font-family: var(--k19-font-serif, serif);
  font-weight: 700;
  color: var(--k19-accent, #b83227);
  font-variant-numeric: tabular-nums;
}
.k19-fb-drawer-foot {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--k19-border, rgba(28, 25, 23, 0.16));
}
.k19-fb-total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 12.5px;
}
.k19-fb-total strong {
  font-family: var(--k19-font-serif, serif);
  font-size: 17px;
  color: var(--k19-accent, #b83227);
  font-variant-numeric: tabular-nums;
}
.k19-fb-toasts {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: calc(100% - 20px);
  width: 248px;
  pointer-events: none;
}
.k19-fb-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  background: var(--k19-surface, #fbf8f2);
  color: var(--k19-text, #1c1917);
  border: 1px solid var(--k19-border-strong, rgba(28, 25, 23, 0.24));
  border-left: 3px solid var(--k19-celadon, #4b6358);
  border-radius: var(--k19-radius-sm, 2px);
  box-shadow: 0 8px 20px -10px rgba(28, 25, 23, 0.35);
  font-size: 12px;
  animation: k19-toast-in 240ms var(--k19-ease-brush, cubic-bezier(0.22, 1, 0.36, 1));
}
.k19-fb-toast[data-tone="seal"] {
  border-left-color: var(--k19-accent, #b83227);
}
.k19-fb-toast-x {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k19-muted, #625950);
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 2px 4px;
}
@keyframes k19-toast-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.k19-fb-root :focus-visible {
  outline: 2px solid var(--k19-accent, #b83227);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(184, 50, 39, 0.14);
}
@media (prefers-reduced-motion: reduce) {
  .k19-fb-root *,
  .k19-fb-root *::before,
  .k19-fb-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  .k19-fb-pulse { animation: none !important; }
}
`;

export function DrawerToastBadge({
  drawerTitle = '雅集茶匣明细',
  badges = DEFAULT_BADGES,
  toastDurationMs = 3400,
  className = '',
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const grainId = `k19-grain-fb-${uid}`;
  const headingId = `k19-drawer-title-${uid}`;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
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

  const pushToast = useCallback(
    (tone: 'ink' | 'seal', text: string) => {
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
      const timerId = window.setTimeout(() => {
        dismissToast(id);
      }, toastDurationMs);
      timersRef.current.set(id, timerId);
    },
    [dismissToast, toastDurationMs]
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
    const timerMap = timersRef.current;
    return () => {
      if (focusRafRef.current !== null) cancelAnimationFrame(focusRafRef.current);
      timerMap.forEach((tid) => window.clearTimeout(tid));
      timerMap.clear();
    };
  }, []);

  return (
    <div
      className={`k19-fb-root ${className}`.trim()}
      data-k19-feedback=""
      data-drawer-open={drawerOpen ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <svg className="k19-fb-grain" aria-hidden="true">
        <defs>
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${grainId})`} />
      </svg>

      <div className="k19-fb-stage">
        <div className="k19-fb-badges" aria-label="窑口状态徽章">
          {badges.map((badge) => (
            <span
              key={badge.id}
              className={`k19-fb-badge ${
                badge.variant === 'live'
                  ? 'k19-fb-badge-live'
                  : badge.variant === 'seal'
                    ? 'k19-fb-badge-seal'
                    : ''
              }`.trim()}
            >
              {badge.variant === 'live' && <span className="k19-fb-pulse" aria-hidden="true" />}
              {badge.variant === 'archival' && (
                <span className="k19-fb-mini-chop" aria-hidden="true">
                  {badge.chopChar ?? '鉴'}
                </span>
              )}
              <span>{badge.label}</span>
            </span>
          ))}
        </div>

        <div className="k19-fb-console">
          <h3 className="k19-fb-title">松烟斋 · 雅集匣与墨笺提示</h3>
          <p className="k19-fb-desc">容器内滑出卷轴抽屉与自动消散墨笺通知，支持按 Esc 或点击遮罩收卷关闭。</p>
          <div className="k19-fb-actions">
            <button
              ref={openBtnRef}
              type="button"
              className="k19-fb-btn k19-fb-btn-primary"
              onClick={openDrawer}
            >
              展开茶匣明细
            </button>
            <button
              type="button"
              className="k19-fb-btn k19-fb-btn-ink"
              onClick={() => pushToast('ink', '墨笺传讯 · 新批泾县陈宣已入库')}
            >
              呈递墨笺提示
            </button>
            <button
              type="button"
              className="k19-fb-btn k19-fb-btn-celadon"
              onClick={() => pushToast('seal', `钤印成单回执 · 编号 SY-${100 + seqRef.current + 1}`)}
            >
              钤印成单回执
            </button>
          </div>
        </div>
      </div>

      <div className="k19-fb-backdrop" onClick={closeDrawer} />

      <aside
        className="k19-fb-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        aria-hidden={!drawerOpen}
      >
        <div>
          <div className="k19-fb-drawer-head">
            <h4 className="k19-fb-drawer-title" id={headingId}>
              {drawerTitle}
            </h4>
            <button
              ref={closeBtnRef}
              type="button"
              className="k19-fb-close"
              aria-label="关闭茶匣抽屉"
              onClick={closeDrawer}
            >
              ×
            </button>
          </div>

          <ul className="k19-fb-ledger">
            <li className="k19-fb-ledger-row">
              <span>烟雨青瓷礼盒</span>
              <span className="k19-fb-ledger-price">¥688</span>
            </li>
            <li className="k19-fb-ledger-row">
              <span>泾县净皮宣纸</span>
              <span className="k19-fb-ledger-price">¥168</span>
            </li>
          </ul>
        </div>

        <div className="k19-fb-drawer-foot">
          <div className="k19-fb-total">
            <span>匣内合计</span>
            <strong>¥856</strong>
          </div>
          <button
            type="button"
            className="k19-fb-btn k19-fb-btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              closeDrawer();
              pushToast('seal', '朱砂印契已成 · 雅集匣 ¥856 待发');
            }}
          >
            确认钤印下单
          </button>
        </div>
      </aside>

      <div className="k19-fb-toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="k19-fb-toast" data-tone={toast.tone}>
            <span>{toast.text}</span>
            <button
              type="button"
              className="k19-fb-toast-x"
              aria-label="关闭提示"
              onClick={() => dismissToast(toast.id)}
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
