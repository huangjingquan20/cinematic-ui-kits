import { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  title?: string;
  heroLabel?: string;
  initialBagCount?: number;
  className?: string;
  onBuy?: (count: number) => void;
}

const STYLES = `
.k16-btn-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 500px;
  min-width: 0;
  padding: 18px;
  border-radius: var(--k16-radius-stage, 24px);
  background: linear-gradient(180deg, var(--k16-surface, #fffbfd) 0%, var(--k16-bg, #fff5fa) 100%);
  border: 2px solid var(--k16-border, #f5b8d9);
  color: var(--k16-text, #2a0f24);
  color-scheme: light;
  font-family: var(--k16-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 14px 28px rgba(196, 18, 107, 0.14), 0 5px 0 var(--k16-pink-lip, #efa1cb), inset 0 2px 0 rgba(255, 255, 255, 0.94);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 13px;
}
[data-canvas-theme="dark"] .k16-btn-stage {
  box-shadow: 0 20px 42px rgba(0, 0, 0, 0.46), 0 5px 0 #d97db0, 0 0 0 1px rgba(255, 245, 250, 0.72), inset 0 2px 0 rgba(255, 255, 255, 0.94);
}
.k16-btn-stage *, .k16-btn-stage *::before, .k16-btn-stage *::after { box-sizing: border-box; }
.k16-btn-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k16-btn-title { margin: 0; font-size: 14px; font-weight: 900; color: var(--k16-text, #2a0f24); }
.k16-btn-tag { padding: 3px 9px; border-radius: 999px; background: var(--k16-lemon, #ffe047); color: var(--k16-text, #2a0f24); font-size: 11px; font-weight: 900; }
.k16-btn-herowrap { position: relative; display: flex; justify-content: center; padding: 6px 0; }
.k16-btn-hero {
  position: relative;
  z-index: 2;
  isolation: isolate;
  appearance: none;
  border: 0;
  width: 100%;
  min-height: 48px;
  padding: 12px 18px;
  border-radius: 999px;
  background: linear-gradient(180deg, var(--k16-accent-hi, #cf1873) 0%, var(--k16-accent-lo, #a80d5b) 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 900;
  letter-spacing: 0.02em;
  cursor: pointer;
  box-shadow: 0 5px 0 #7b0741, 0 10px 18px rgba(196, 18, 107, 0.28);
  transition: transform 260ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1)), box-shadow 200ms ease;
}
.k16-btn-hero::before {
  content: '';
  position: absolute;
  z-index: 0;
  left: 16px;
  right: 16px;
  top: 3px;
  height: 9px;
  border-radius: 999px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0));
  pointer-events: none;
}
.k16-btn-herotxt {
  position: relative;
  z-index: 1;
}
.k16-btn-hero:hover { transform: translateY(-2px) scale(1.018); }
.k16-btn-hero:active {
  transform: translateY(3px) scale(0.97);
  box-shadow: 0 2px 0 #7b0741, 0 4px 10px rgba(196, 18, 107, 0.22);
}
.k16-btn-burst { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.k16-btn-spark { position: absolute; top: 50%; left: 50%; width: 9px; height: 9px; border-radius: 999px; opacity: 0; transform: translate(-50%, -50%) scale(0.4); }
.k16-btn-herowrap[data-k16-burst="1"] .k16-btn-s1 { background: #ff3d9a; animation: k16-btn-p1 480ms ease-out; }
.k16-btn-herowrap[data-k16-burst="1"] .k16-btn-s2 { background: #ffe047; animation: k16-btn-p2 480ms ease-out; }
.k16-btn-herowrap[data-k16-burst="1"] .k16-btn-s3 { background: #6ef2c4; animation: k16-btn-p3 480ms ease-out; }
.k16-btn-herowrap[data-k16-burst="1"] .k16-btn-s4 { background: #7c2ae8; animation: k16-btn-p4 480ms ease-out; }
.k16-btn-herowrap[data-k16-burst="1"] .k16-btn-s5 { background: #ffe047; animation: k16-btn-p5 480ms ease-out; }
.k16-btn-herowrap[data-k16-burst="1"] .k16-btn-s6 { background: #6ef2c4; animation: k16-btn-p6 480ms ease-out; }
@keyframes k16-btn-p1 { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } 100% { opacity: 0; transform: translate(-110px, -32px) scale(1.2); } }
@keyframes k16-btn-p2 { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } 100% { opacity: 0; transform: translate(0, -34px) scale(1.25); } }
@keyframes k16-btn-p3 { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } 100% { opacity: 0; transform: translate(110px, -30px) scale(1.2); } }
@keyframes k16-btn-p4 { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } 100% { opacity: 0; transform: translate(-96px, 30px) scale(1.15); } }
@keyframes k16-btn-p5 { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } 100% { opacity: 0; transform: translate(0, 34px) scale(1.2); } }
@keyframes k16-btn-p6 { 0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); } 100% { opacity: 0; transform: translate(96px, 30px) scale(1.15); } }
.k16-btn-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
.k16-btn-chip {
  position: relative;
  appearance: none;
  border: 0;
  min-height: 40px;
  padding: 8px;
  border-radius: 16px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: transform 250ms var(--k16-ease-bounce, cubic-bezier(0.34, 1.56, 0.64, 1));
}
.k16-btn-chip:hover { transform: translateY(-2px) scale(1.03); }
.k16-btn-chip:active { transform: translateY(2px) scale(0.95); }
.k16-btn-hero:focus-visible, .k16-btn-chip:focus-visible { outline: 3px solid var(--k16-focus, #7c2ae8); outline-offset: 2px; }
.k16-btn-lemon { background: var(--k16-lemon, #ffe047); color: var(--k16-text, #2a0f24); box-shadow: 0 4px 0 var(--k16-lemon-lip, #d4b000), inset 0 5px 7px rgba(255, 255, 255, 0.6); }
.k16-btn-mint { background: var(--k16-mint, #6ef2c4); color: var(--k16-text, #2a0f24); box-shadow: 0 4px 0 var(--k16-mint-lip, #1db987), inset 0 5px 7px rgba(255, 255, 255, 0.6); }
.k16-btn-grape { background: var(--k16-grape, #7c2ae8); color: #ffffff; box-shadow: 0 4px 0 var(--k16-grape-lip, #5516ad), inset 0 5px 7px rgba(255, 255, 255, 0.3); }
.k16-btn-tray {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 16px;
  background: var(--k16-tray, #ffe9f4);
  border: 1.5px solid var(--k16-border, #f5b8d9);
  font-size: 12px;
}
.k16-btn-msg { font-weight: 800; color: var(--k16-text, #2a0f24); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.k16-btn-bag { padding: 3px 9px; border-radius: 999px; background: var(--k16-surface, #fffbfd); color: var(--k16-accent-deep, #c4126b); font-size: 11px; font-weight: 900; flex-shrink: 0; }
@media (max-width: 420px) {
  .k16-btn-stage { padding: 13px; border-radius: 20px; }
  .k16-btn-row { grid-template-columns: 1fr; gap: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .k16-btn-stage, .k16-btn-stage *, .k16-btn-stage *::before, .k16-btn-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function ActionButtons({
  title = 'FIZZPOP 快闪爆珠按钮',
  heroLabel = '立即抢购爆珠箱 +1',
  initialBagCount = 1,
  className = '',
  onBuy,
}: ActionButtonsProps) {
  const [bagCount, setBagCount] = useState(() =>
    Number.isFinite(initialBagCount) ? Math.max(0, Math.floor(initialBagCount)) : 1
  );
  const [quickAdded, setQuickAdded] = useState(false);
  const [hasCoupon, setHasCoupon] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(128);
  const [burst, setBurst] = useState(false);
  const [burstSeq, setBurstSeq] = useState(0);
  const [msg, setMsg] = useState('点击主按钮触发 6 颗糖珠火花');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleBuy = () => {
    const next = bagCount + 1;
    setBagCount(next);
    setMsg(`已极速抢购第 ${next} 箱草莓气泡水！`);
    setBurst(true);
    setBurstSeq((seq) => seq + 1);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBurst(false);
      timerRef.current = null;
    }, 500);
    if (onBuy) onBuy(next);
  };

  return (
    <div className={`k16-btn-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k16-btn-top">
        <h3 className="k16-btn-title">{title}</h3>
        <span className="k16-btn-tag">弹簧过冲 · 糖珠火花</span>
      </div>

      <div className="k16-btn-herowrap" data-k16-burst={burst ? '1' : '0'}>
        <div key={burstSeq} className="k16-btn-burst" aria-hidden="true">
          <span className="k16-btn-spark k16-btn-s1" />
          <span className="k16-btn-spark k16-btn-s2" />
          <span className="k16-btn-spark k16-btn-s3" />
          <span className="k16-btn-spark k16-btn-s4" />
          <span className="k16-btn-spark k16-btn-s5" />
          <span className="k16-btn-spark k16-btn-s6" />
        </div>
        <button type="button" className="k16-btn-hero" onClick={handleBuy}>
          <span className="k16-btn-herotxt">{heroLabel}</span>
        </button>
      </div>

      <div className="k16-btn-row">
        <button
          type="button"
          className="k16-btn-chip k16-btn-lemon"
          aria-pressed={quickAdded}
          onClick={() => {
            const next = !quickAdded;
            setQuickAdded(next);
            setMsg(next ? '柠檬味尝鲜箱已加入购物袋' : '已取消柠檬味快捷加购');
          }}
        >
          {quickAdded ? '已进购物袋' : '加购 1 箱'}
        </button>

        <button
          type="button"
          className="k16-btn-chip k16-btn-mint"
          aria-pressed={hasCoupon}
          onClick={() => {
            const next = !hasCoupon;
            setHasCoupon(next);
            setMsg(next ? '¥15 快闪糖果券已放入卡包' : '已收起糖果券选择');
          }}
        >
          {hasCoupon ? '已领满99减15' : '领 ¥15 糖果券'}
        </button>

        <button
          type="button"
          className="k16-btn-chip k16-btn-grape"
          aria-pressed={liked}
          onClick={() => {
            const next = !liked;
            setLiked(next);
            setLikes((prev) => prev + (next ? 1 : -1));
            setMsg(next ? '多巴胺人气值 +1，热度飙升！' : '已取消本次种草');
          }}
        >
          {`${liked ? '已种草 ' : '种草 '}${likes}`}
        </button>
      </div>

      <div className="k16-btn-tray" aria-live="polite">
        <span className="k16-btn-msg">{msg}</span>
        <span className="k16-btn-bag">{`购物袋 ${bagCount} 件`}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
