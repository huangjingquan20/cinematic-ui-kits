import React, { useCallback, useEffect, useId, useRef, useState } from 'react';

export interface HallmarkBadge {
  id: string;
  label: string;
  variant: 'live' | 'gold' | 'subtle';
}

export interface DrawerToastBadgeProps {
  badges?: HallmarkBadge[];
  conciergeTitle?: string;
  conciergeAdvisor?: string;
  toastDurationMs?: number;
  className?: string;
}

interface ConciergeToast {
  id: number;
  message: string;
}

const DEFAULT_BADGES: HallmarkBadge[] = [
  { id: 'live', label: 'ATELIER LIVE', variant: 'live' },
  { id: 'alloc', label: 'PRIVATE ALLOCATION', variant: 'gold' },
  { id: 'serial', label: 'NO. 019 / 088', variant: 'subtle' },
];

const TOAST_MESSAGES = [
  '配额确认 · 18K 鎏金版 NO.019 已为您保留',
  '沙龙预约 · 日内瓦制表师已接受私享档期',
  '养护提醒 · 专属双年精密校时礼遇已激活',
];

const STYLES = `
.k08-fb-wrap {
  --k08-bg: #0b0a09;
  --k08-surface: #161412;
  --k08-accent: #d4af37;
  --k08-gold-soft: #f3df9b;
  --k08-gold-foil: linear-gradient(125deg, #9b7a24 0%, #f5e19a 36%, #d4af37 64%, #8b6919 100%);
  --k08-text: #f5efe6;
  --k08-muted: #a89d8a;
  --k08-border: #2d261b;
  --k08-font-serif: Georgia, "Times New Roman", "Songti SC", "STSong", "Noto Serif SC", serif;
  --k08-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
  --k08-ease: cubic-bezier(0.22, 1, 0.36, 1);
  background: transparent;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 12px;
  font-family: var(--k08-font-sans);
  color: var(--k08-text);
  -webkit-font-smoothing: antialiased;
}
.k08-fb-wrap, .k08-fb-wrap *, .k08-fb-wrap *::before, .k08-fb-wrap *::after { box-sizing: border-box; }
.k08-fb-wrap :focus-visible { outline: 1.5px solid var(--k08-gold-soft); outline-offset: 2px; }
.k08-feedback-stage { position: relative; width: 100%; min-height: 296px; overflow: hidden; background: radial-gradient(320px circle at 50% -10%, rgba(212, 175, 55, 0.14), transparent 70%), linear-gradient(165deg, #181512 0%, #0b0a09 100%); border: 1px solid var(--k08-border); border-radius: 4px; padding: 16px; box-shadow: 0 20px 46px rgba(0, 0, 0, 0.56), inset 0 0 0 1px rgba(212, 175, 55, 0.14); }
.k08-hallmarks { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 18px; }
.k08-hallmark { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; font-size: 9.5px; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 600; }
.k08-hallmark-live { background: rgba(14, 12, 10, 0.9); border: 1px solid rgba(212, 175, 55, 0.34); color: var(--k08-gold-soft); clip-path: polygon(5px 0, calc(100% - 5px) 0, 100% 5px, 100% calc(100% - 5px), calc(100% - 5px) 100%, 5px 100%, 0 calc(100% - 5px), 0 5px); }
.k08-pulse-dot { position: relative; width: 6px; height: 6px; border-radius: 50%; background: var(--k08-gold-soft); display: inline-block; }
.k08-pulse-dot::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: var(--k08-accent); animation: k08-pulse 2s var(--k08-ease) infinite; }
@keyframes k08-pulse { 0% { transform: scale(1); opacity: 0.78; } 100% { transform: scale(2.3); opacity: 0; } }
.k08-hallmark-gold { background: rgba(212, 175, 55, 0.14); border: 1px solid rgba(243, 223, 155, 0.44); color: var(--k08-gold-soft); border-radius: 2px; }
.k08-hallmark-subtle { background: transparent; border: 1px solid var(--k08-border); color: var(--k08-muted); font-family: var(--k08-font-serif); font-variant-numeric: lining-nums tabular-nums; border-radius: 2px; }
.k08-fb-deck { padding: 16px; background: rgba(11, 10, 9, 0.56); border: 1px solid rgba(212, 175, 55, 0.18); border-radius: 2px; }
.k08-fb-title { margin: 0 0 6px; font-family: var(--k08-font-serif); font-size: 16px; font-weight: 600; color: var(--k08-text); letter-spacing: 0.04em; }
.k08-fb-sub { margin: 0 0 14px; font-size: 12px; color: var(--k08-muted); line-height: 1.55; }
.k08-fb-controls { display: flex; flex-wrap: wrap; gap: 10px; }
.k08-fb-btn-gold { appearance: none; border: 0; background: var(--k08-gold-foil); color: #0b0a09; padding: 9px 16px; font-family: var(--k08-font-serif); font-size: 12px; font-weight: 700; letter-spacing: 0.08em; cursor: pointer; clip-path: polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px); transition: filter 280ms var(--k08-ease); }
.k08-fb-btn-gold:hover { filter: brightness(1.06); }
.k08-fb-btn-velvet { appearance: none; border: 1px solid rgba(212, 175, 55, 0.38); background: #141210; color: var(--k08-gold-soft); padding: 9px 15px; border-radius: 2px; font-family: var(--k08-font-serif); font-size: 12px; letter-spacing: 0.06em; cursor: pointer; transition: border-color 300ms var(--k08-ease), background-color 300ms var(--k08-ease); }
.k08-fb-btn-velvet:hover { border-color: var(--k08-gold-soft); background: rgba(212, 175, 55, 0.14); }
.k08-veil { position: absolute; inset: 0; background: rgba(6, 5, 4, 0.74); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); z-index: 12; opacity: 0; pointer-events: none; transition: opacity 360ms var(--k08-ease); }
.k08-feedback-stage.k08-is-open .k08-veil { opacity: 1; pointer-events: auto; }
.k08-drawer { position: absolute; top: 0; right: 0; bottom: 0; width: min(296px, 86%); background: linear-gradient(165deg, #1b1713 0%, #0d0c0a 100%); border-left: 1px solid rgba(212, 175, 55, 0.38); box-shadow: -14px 0 36px rgba(0, 0, 0, 0.65); z-index: 18; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; transform: translate3d(100%, 0, 0); visibility: hidden; transition: transform 420ms var(--k08-ease), visibility 420ms var(--k08-ease); }
.k08-feedback-stage.k08-is-open .k08-drawer { transform: translate3d(0, 0, 0); visibility: visible; }
.k08-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding-bottom: 11px; border-bottom: 1px solid rgba(212, 175, 55, 0.22); }
.k08-drawer-kicker { display: block; font-size: 9px; letter-spacing: 0.18em; color: var(--k08-accent); }
.k08-drawer-title { margin: 2px 0 0; font-family: var(--k08-font-serif); font-size: 16px; color: var(--k08-gold-soft); font-weight: 600; }
.k08-drawer-close { appearance: none; border: 1px solid rgba(212, 175, 55, 0.36); background: transparent; color: var(--k08-gold-soft); width: 28px; height: 28px; border-radius: 2px; font-size: 16px; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.k08-drawer-close:hover { background: rgba(212, 175, 55, 0.18); }
.k08-drawer-body { padding: 12px 0; display: flex; flex-direction: column; gap: 8px; }
.k08-drawer-row { padding: 8px 10px; background: rgba(212, 175, 55, 0.06); border: 1px solid rgba(212, 175, 55, 0.18); border-radius: 2px; font-size: 11.5px; color: var(--k08-text); }
.k08-drawer-row-k { display: block; font-size: 9px; letter-spacing: 0.14em; color: var(--k08-accent); margin-bottom: 2px; }
.k08-toast-stack { position: absolute; left: 14px; right: 14px; bottom: 12px; z-index: 25; display: flex; flex-direction: column; gap: 7px; pointer-events: none; }
.k08-toast { pointer-events: auto; background: rgba(18, 16, 13, 0.96); border: 1px solid rgba(212, 175, 55, 0.36); border-left: 2.5px solid var(--k08-gold-soft); border-radius: 2px; padding: 9px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; box-shadow: 0 10px 26px rgba(0, 0, 0, 0.56); animation: k08-toast-rise 320ms var(--k08-ease); }
@keyframes k08-toast-rise { from { opacity: 0; transform: translate3d(0, 10px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
.k08-toast-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.k08-toast-gem { color: var(--k08-accent); font-size: 9px; flex-shrink: 0; }
.k08-toast-msg { font-family: var(--k08-font-serif); font-size: 11.5px; color: var(--k08-text); letter-spacing: 0.02em; }
.k08-toast-dismiss { appearance: none; border: 0; background: transparent; color: var(--k08-muted); font-size: 14px; line-height: 1; cursor: pointer; padding: 2px 4px; flex-shrink: 0; }
.k08-toast-dismiss:hover { color: var(--k08-gold-soft); }
@media (prefers-reduced-motion: reduce) {
  .k08-fb-wrap, .k08-fb-wrap *, .k08-fb-wrap *::before, .k08-fb-wrap *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;

export function DrawerToastBadge({
  badges = DEFAULT_BADGES,
  conciergeTitle = '私人礼宾室',
  conciergeAdvisor = '顾问 · 沈砚青 / Geneva Atelier',
  toastDurationMs = 3600,
  className = '',
}: DrawerToastBadgeProps): React.ReactElement {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<ConciergeToast[]>([]);

  const seqRef = useRef<number>(0);
  const msgIdxRef = useRef<number>(0);
  const timersRef = useRef<Map<number, number>>(new Map());
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string) => {
      seqRef.current += 1;
      const id = seqRef.current;
      setToasts((prev) => {
        const sliced = prev.length >= 2 ? prev.slice(prev.length - 1) : prev;
        return [...sliced, { id, message }];
      });
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, toastDurationMs);
      timersRef.current.set(id, timer);
    },
    [toastDurationMs]
  );

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) openBtnRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeDrawer]);

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timerId) => window.clearTimeout(timerId));
      map.clear();
    };
  }, []);

  return (
    <div className={['k08-stage', 'k08-fb-wrap', className].filter(Boolean).join(' ')}>
      <style>{STYLES}</style>
      <section
        className={open ? 'k08-feedback-stage k08-is-open' : 'k08-feedback-stage'}
        aria-label="私人礼宾抽屉与鎏金通知"
      >
        <div className="k08-hallmarks">
          {badges.map((badge) => (
            <span
              key={badge.id}
              className={
                badge.variant === 'live'
                  ? 'k08-hallmark k08-hallmark-live'
                  : badge.variant === 'gold'
                    ? 'k08-hallmark k08-hallmark-gold'
                    : 'k08-hallmark k08-hallmark-subtle'
              }
            >
              {badge.variant === 'live' ? <span className="k08-pulse-dot" aria-hidden="true" /> : null}
              {badge.variant === 'gold' ? (
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <polygon points="6,0.5 7.5,4.5 11.5,6 7.5,7.5 6,11.5 4.5,7.5 0.5,6 4.5,4.5" fill="currentColor" />
                </svg>
              ) : null}
              <span>{badge.label}</span>
            </span>
          ))}
        </div>

        <div className="k08-fb-deck">
          <h3 className="k08-fb-title">私人礼宾与配额动态</h3>
          <p className="k08-fb-sub">随时唤起礼宾档案抽屉，或触发工坊实时鎏金通知。</p>
          <div className="k08-fb-controls">
            <button
              ref={openBtnRef}
              type="button"
              className="k08-fb-btn-gold"
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              开启礼宾抽屉
            </button>
            <button
              type="button"
              className="k08-fb-btn-velvet"
              onClick={() => {
                const msg = TOAST_MESSAGES[msgIdxRef.current % TOAST_MESSAGES.length];
                msgIdxRef.current += 1;
                pushToast(msg);
              }}
            >
              推送配额通知
            </button>
          </div>
        </div>

        <div className="k08-veil" aria-hidden="true" onClick={() => closeDrawer(true)} />

        <aside
          className="k08-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${uid}-drawer-title`}
          aria-hidden={!open}
        >
          <div>
            <div className="k08-drawer-head">
              <div>
                <span className="k08-drawer-kicker">MAISON CONCIERGE</span>
                <h4 id={`${uid}-drawer-title`} className="k08-drawer-title">
                  {conciergeTitle}
                </h4>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="k08-drawer-close"
                aria-label="关闭礼宾抽屉"
                onClick={() => closeDrawer(true)}
              >
                ×
              </button>
            </div>

            <div className="k08-drawer-body">
              <div className="k08-drawer-row">
                <span className="k08-drawer-row-k">ALLOCATION</span>
                <span>专属编号 NO. 019 / 088 · 18K 鎏金版</span>
              </div>
              <div className="k08-drawer-row">
                <span className="k08-drawer-row-k">CONCIERGE ADVISOR</span>
                <span>{conciergeAdvisor}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="k08-fb-btn-gold"
            onClick={() => {
              closeDrawer(true);
              pushToast('礼宾已确认 · 顾问沈砚青已为您锁定私享档案');
            }}
          >
            确认私享礼宾
          </button>
        </aside>

        <div className="k08-toast-stack" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className="k08-toast" role="status" aria-live="polite">
              <div className="k08-toast-left">
                <span className="k08-toast-gem" aria-hidden="true">
                  ◆
                </span>
                <span className="k08-toast-msg">{toast.message}</span>
              </div>
              <button
                type="button"
                className="k08-toast-dismiss"
                aria-label="关闭通知"
                onClick={() => dismissToast(toast.id)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default DrawerToastBadge;
