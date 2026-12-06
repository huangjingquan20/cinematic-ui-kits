import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export interface ClippingEntry {
  id: string;
  title: string;
  page: string;
}

export interface DrawerToastBadgeProps {
  deskTitle?: string;
  editionTag?: string;
  drawerTitle?: string;
  clippings?: ClippingEntry[];
  className?: string;
}

interface ToastItem {
  id: number;
  text: string;
}

const DEFAULT_CLIPPINGS: ClippingEntry[] = [
  { id: 'c1', title: '丝绒折纸廓形 · 高定专题', page: 'P.018' },
  { id: 'c2', title: '巴黎玛黑区工坊手记', page: 'P.064' },
  { id: 'c3', title: '棉纸克重与油墨版权附录', page: 'P.112' },
];

const TOAST_MESSAGES = [
  'NO. 09 封面酒红专色打样已核准签印',
  '巴黎工坊高定专访稿件已定版归档',
  '典藏布函编号 #009–#050 已完成装帧',
  '新季秋冬别册目录已同步至剪报夹',
];

const STYLES = `
.k09-fbk-root {
  color-scheme: light;
  position: relative;
  width: 100%;
  max-width: 560px;
  min-height: 314px;
  margin: 0 auto;
  padding: 12px 14px 118px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  overflow: hidden;
  overflow: clip;
}
.k09-fbk-root,
.k09-fbk-root *,
.k09-fbk-root *::before,
.k09-fbk-root *::after {
  box-sizing: border-box;
}
.k09-fbk-main {
  display: block;
}
.k09-fbk-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  margin-bottom: 10px;
}
.k09-fbk-title {
  margin: 0;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 15px;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
}
.k09-fbk-edition {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  color: var(--k09-accent, #8c1d2c);
  letter-spacing: 0.08em;
  white-space: nowrap;
}
.k09-fbk-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.k09-fbk-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  font-size: 11px;
  line-height: 1.3;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  border-radius: 1px;
}
.k09-fbk-badge--live {
  border-color: var(--k09-accent, #8c1d2c);
  color: var(--k09-accent, #8c1d2c);
  background-color: var(--k09-accent-soft, rgba(140, 29, 44, 0.09));
  font-weight: 600;
}
.k09-fbk-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--k09-accent, #8c1d2c);
  animation: k09-fbk-pulse 2.2s ease-in-out infinite;
}
@keyframes k09-fbk-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.76); }
}
.k09-fbk-badge--mono {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.05em;
}
.k09-fbk-console {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.k09-fbk-btn {
  appearance: none;
  padding: 7px 12px;
  border: 1px solid var(--k09-border-ink, #1c1714);
  border-radius: 1px;
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.22s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-fbk-btn:hover {
  border-color: var(--k09-accent, #8c1d2c);
  color: var(--k09-accent, #8c1d2c);
}
.k09-fbk-btn--primary {
  background-color: var(--k09-accent, #8c1d2c);
  border-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
  font-weight: 600;
}
.k09-fbk-btn--primary:hover {
  background-color: var(--k09-accent-deep, #6b1320);
  border-color: var(--k09-accent-deep, #6b1320);
  color: #faf8f5;
}
.k09-fbk-note {
  margin: 10px 0 0;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 11.5px;
  color: var(--k09-muted, #635850);
}
.k09-fbk-backdrop {
  position: absolute;
  inset: 0;
  background-color: rgba(28, 23, 20, 0.36);
  opacity: 0;
  pointer-events: none;
  z-index: 15;
  transition: opacity 0.26s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-fbk-root[data-open='true'] .k09-fbk-backdrop {
  opacity: 1;
  pointer-events: auto;
}
.k09-fbk-drawer {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: min(84%, 284px);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  border-right: 2px solid var(--k09-border-ink, #1c1714);
  box-shadow: 12px 0 28px rgba(28, 23, 20, 0.18);
  z-index: 20;
  display: flex;
  flex-direction: column;
  transform: translate3d(-104%, 0, 0);
  visibility: hidden;
  transition: transform 0.3s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)), visibility 0s linear 0.3s;
}
.k09-fbk-root[data-open='true'] .k09-fbk-drawer {
  transform: translate3d(0, 0, 0);
  visibility: visible;
  transition: transform 0.3s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)), visibility 0s linear 0s;
}
.k09-fbk-dhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-surface, #f3eee6);
}
.k09-fbk-dtitle {
  margin: 0;
  font-family: var(--k09-font-serif, 'Didot', 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k09-text, #1c1714);
}
.k09-fbk-close {
  appearance: none;
  width: 24px;
  height: 24px;
  border: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  font-size: 14px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.k09-fbk-close:hover {
  border-color: var(--k09-accent, #8c1d2c);
  color: var(--k09-accent, #8c1d2c);
}
.k09-fbk-dcta-band {
  padding: 8px 12px;
  border-bottom: 1px solid var(--k09-border, #dfd7ca);
  background-color: var(--k09-bg, #faf8f5);
}
.k09-fbk-dcta {
  appearance: none;
  width: 100%;
  padding: 7px 10px;
  border: 1px solid var(--k09-accent, #8c1d2c);
  background-color: var(--k09-accent, #8c1d2c);
  color: #faf8f5;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
}
.k09-fbk-dcta:hover {
  background-color: var(--k09-accent-deep, #6b1320);
}
.k09-fbk-dlist {
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 11.5px;
}
.k09-fbk-ditem {
  padding-bottom: 6px;
  border-bottom: 1px dashed var(--k09-border, #dfd7ca);
  display: flex;
  justify-content: space-between;
  gap: 6px;
}
.k09-fbk-ditem:last-child {
  border-bottom: 0;
}
.k09-fbk-dp {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  color: var(--k09-accent, #8c1d2c);
  flex-shrink: 0;
}
.k09-fbk-dn {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  color: var(--k09-text, #1c1714);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k09-fbk-toasts {
  position: absolute;
  right: 10px;
  bottom: 8px;
  left: 10px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  pointer-events: none;
}
.k09-fbk-toast {
  pointer-events: auto;
  max-width: min(100%, 300px);
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 9px 6px;
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-text, #1c1714);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-left: 3px solid var(--k09-accent, #8c1d2c);
  box-shadow: 0 5px 14px rgba(28, 23, 20, 0.14);
  font-size: 11.5px;
  line-height: 1.28;
  animation: k09-fbk-toastin 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
@keyframes k09-fbk-toastin {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.k09-fbk-tmsg {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
}
.k09-fbk-tdismiss {
  appearance: none;
  flex-shrink: 0;
  border: 0;
  background: transparent;
  color: var(--k09-muted, #635850);
  font-size: 13px;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
}
.k09-fbk-tdismiss:hover {
  color: var(--k09-accent, #8c1d2c);
}
.k09-fbk-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: 2px;
}
@media (max-width: 420px) {
  .k09-fbk-root { padding: 10px 10px 116px; }
  .k09-fbk-btn { padding: 6px 9px; font-size: 11.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-fbk-root,
  .k09-fbk-root *,
  .k09-fbk-root *::before,
  .k09-fbk-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k09-fbk-drawer,
  .k09-fbk-drawer *,
  .k09-fbk-backdrop {
    transition: none !important;
  }
}
`;

export function DrawerToastBadge({
  deskTitle = '编辑部刊务台',
  editionTag = 'FOLIO DESK · NO. 09',
  drawerTitle = 'NO. 09 剪报夹',
  clippings = DEFAULT_CLIPPINGS,
  className,
}: DrawerToastBadgeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const drawerId = `${uid}-drawer`;
  const titleId = `${uid}-dtitle`;

  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [note, setNote] = useState('提示：点击左侧剪报夹或触发单行刊务通知（最多叠放 3 条）。');

  const rootRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const toastSeqRef = useRef(0);
  const msgSeqRef = useRef(0);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const safeClippings = clippings.length > 0 ? clippings : DEFAULT_CLIPPINGS;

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
    const text = TOAST_MESSAGES[msgSeqRef.current % TOAST_MESSAGES.length] ?? TOAST_MESSAGES[0]!;
    msgSeqRef.current += 1;
    pushToast(text);
  };

  const handleExport = () => {
    pushToast(`已导出 ${safeClippings.length} 篇剪报选读单（PDF 清单就绪）`);
    setNote('状态：剪报选读单已生成，可继续查阅其他栏目。');
  };

  return (
    <div
      ref={rootRef}
      className={className ? `k09-fbk-root ${className}` : 'k09-fbk-root'}
      data-open={open ? 'true' : 'false'}
    >
      <style>{STYLES}</style>
      <div
        ref={mainRef}
        className="k09-fbk-main"
        data-k09-fbk-main=""
        aria-hidden={open || undefined}
      >
        <div className="k09-fbk-head">
          <h3 className="k09-fbk-title">{deskTitle}</h3>
          <span className="k09-fbk-edition">{editionTag}</span>
        </div>

        <div className="k09-fbk-badges" aria-label="刊物状态徽章">
          <span className="k09-fbk-badge k09-fbk-badge--live">
            <span className="k09-fbk-dot" aria-hidden="true" />
            校样终审
          </span>
          <span className="k09-fbk-badge k09-fbk-badge--mono">EDITION 09/500</span>
          <span className="k09-fbk-badge">手工锁线</span>
        </div>

        <div className="k09-fbk-console">
          <button
            ref={openBtnRef}
            type="button"
            className="k09-fbk-btn k09-fbk-btn--primary"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={() => (open ? closeDrawer() : openDrawer())}
          >
            展开剪报夹
          </button>
          <button type="button" className="k09-fbk-btn" onClick={handleNotify}>
            推送刊务通知
          </button>
          <button type="button" className="k09-fbk-btn" onClick={clearToasts}>
            清空通知
          </button>
        </div>

        <p className="k09-fbk-note">{note}</p>
      </div>

      <div className="k09-fbk-backdrop" aria-hidden="true" onClick={closeDrawer} />

      <aside
        ref={drawerRef}
        id={drawerId}
        className="k09-fbk-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        tabIndex={-1}
      >
        <div className="k09-fbk-dhead">
          <h4 id={titleId} className="k09-fbk-dtitle">
            {drawerTitle}
          </h4>
          <button
            ref={closeBtnRef}
            type="button"
            className="k09-fbk-close"
            aria-label="关闭剪报夹"
            onClick={closeDrawer}
          >
            ×
          </button>
        </div>

        <div className="k09-fbk-dcta-band">
          <button type="button" className="k09-fbk-dcta" onClick={handleExport}>
            导出本期选读单
          </button>
        </div>

        <div className="k09-fbk-dlist">
          {safeClippings.map((item) => (
            <div key={item.id} className="k09-fbk-ditem">
              <span className="k09-fbk-dn">{item.title}</span>
              <span className="k09-fbk-dp">{item.page}</span>
            </div>
          ))}
        </div>
      </aside>

      <div className="k09-fbk-toasts" role="status" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className="k09-fbk-toast">
            <span className="k09-fbk-tmsg">{item.text}</span>
            <button
              type="button"
              className="k09-fbk-tdismiss"
              aria-label="关闭通知"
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
