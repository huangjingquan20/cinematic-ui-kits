import { useEffect, useRef, useState } from 'react';

export interface ActionButtonsProps {
  heading?: string;
  primaryLabel?: string;
  initialOrders?: number;
  className?: string;
  onReserve?: (count: number) => void;
}

const LEVELS = ['香氛档位 · 1 档微香', '香氛档位 · 2 档舒缓', '香氛档位 · 3 档沉浸'];

const STYLES = `
.k15-btn-stage {
  box-sizing: border-box;
  width: 100%;
  max-width: 500px;
  min-width: 0;
  padding: 20px;
  border-radius: var(--k15-radius-stage, 30px);
  background: linear-gradient(155deg, var(--k15-surface, #fff9f1) 0%, var(--k15-bg, #fdf6ec) 100%);
  border: 1.5px solid var(--k15-rim, #ead7c3);
  color: var(--k15-text, #33201c);
  color-scheme: light;
  font-family: var(--k15-font, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow:
    0 18px 36px rgba(99, 57, 41, 0.14),
    0 4px 10px rgba(99, 57, 41, 0.08),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.42);
  overflow: hidden;
  overflow: clip;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
[data-canvas-theme="dark"] .k15-btn-stage {
  box-shadow:
    0 22px 44px rgba(0, 0, 0, 0.44),
    0 0 0 1px rgba(255, 249, 241, 0.65),
    inset 0 6px 10px rgba(255, 255, 255, 0.92),
    inset 0 -6px 12px rgba(212, 174, 142, 0.44);
}
.k15-btn-stage *, .k15-btn-stage *::before, .k15-btn-stage *::after { box-sizing: border-box; }
.k15-btn-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.k15-btn-heading { margin: 0; font-size: 14px; font-weight: 800; color: var(--k15-text, #33201c); }
.k15-btn-sub { font-size: 11.5px; font-weight: 700; color: var(--k15-accent-deep, #b8382a); }
.k15-btn-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.k15-btn-pad {
  position: relative;
  appearance: none;
  border: 0;
  min-height: 48px;
  padding: 12px 14px;
  border-radius: 22px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  overflow: hidden;
  overflow: clip;
  transition: transform 220ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), box-shadow 220ms ease, background-color 200ms ease;
}
.k15-btn-pad:hover { transform: translateY(-2px) scale(1.015); }
.k15-btn-pad:active { transform: translateY(2px) scale(0.965); }
.k15-btn-pad:focus-visible { outline: 3px solid var(--k15-focus, #b8382a); outline-offset: 2px; }
.k15-btn-primary {
  background: var(--k15-accent-deep, #b8382a);
  color: #ffffff;
  box-shadow: 0 12px 20px rgba(184, 56, 42, 0.28), inset 0 5px 8px rgba(255, 198, 186, 0.45), inset 0 -6px 10px rgba(102, 22, 14, 0.42);
}
.k15-btn-primary:hover { background: var(--k15-accent-deep-hover, #9f2d21); }
.k15-btn-primary:active {
  box-shadow:
    0 4px 8px rgba(184, 56, 42, 0.22),
    inset 0 5px 10px rgba(84, 18, 12, 0.48),
    inset 0 -3px 6px rgba(255, 198, 186, 0.36);
}
.k15-btn-coral {
  background: var(--k15-accent, #ff7b6b);
  color: var(--k15-accent-ink, #2f1c19);
  box-shadow: 0 10px 18px rgba(196, 86, 72, 0.22), inset 0 5px 8px rgba(255, 228, 220, 0.72), inset 0 -6px 10px rgba(196, 72, 58, 0.34);
}
.k15-btn-coral:active {
  box-shadow: 0 3px 8px rgba(196, 86, 72, 0.16), inset 0 5px 9px rgba(176, 62, 48, 0.36);
}
.k15-btn-sage {
  background: var(--k15-sage, #b7e4c7);
  color: var(--k15-sage-ink, #1e4631);
  box-shadow: 0 10px 18px rgba(42, 102, 68, 0.16), inset 0 5px 8px rgba(255, 255, 255, 0.8), inset 0 -6px 10px rgba(96, 166, 124, 0.34);
}
.k15-btn-sage:active {
  box-shadow: 0 3px 8px rgba(42, 102, 68, 0.14), inset 0 5px 9px rgba(78, 142, 104, 0.34);
}
.k15-btn-butter {
  background: var(--k15-butter, #fde4a2);
  color: var(--k15-butter-ink, #33201c);
  box-shadow: 0 10px 18px rgba(164, 118, 44, 0.17), inset 0 5px 8px rgba(255, 255, 255, 0.82), inset 0 -6px 10px rgba(212, 164, 68, 0.38);
}
.k15-btn-butter:active {
  box-shadow: 0 3px 8px rgba(164, 118, 44, 0.14), inset 0 5px 9px rgba(188, 140, 52, 0.36);
}
.k15-btn-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.72;
  flex-shrink: 0;
  transition: transform 220ms var(--k15-ease-squish, cubic-bezier(0.22, 1.28, 0.36, 1)), opacity 200ms ease;
}
.k15-btn-sage[aria-pressed="true"] .k15-btn-dot { opacity: 1; transform: scale(1.25); }
.k15-btn-ring {
  position: absolute;
  inset: 4px;
  border-radius: 18px;
  border: 2px solid rgba(255, 236, 224, 0.75);
  opacity: 0;
  pointer-events: none;
}
.k15-btn-primary[data-k15-pulse="1"] .k15-btn-ring { animation: k15-btn-kilnpulse 420ms ease-out; }
@keyframes k15-btn-kilnpulse {
  0% { opacity: 0.9; transform: scale(0.92); }
  100% { opacity: 0; transform: scale(1.06); }
}
.k15-btn-well {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 20px;
  background: var(--k15-well, #f4e6d6);
  font-size: 12px;
  color: var(--k15-muted, #6e554e);
  box-shadow: inset 0 4px 9px rgba(138, 97, 73, 0.16), inset 0 -3px 6px rgba(255, 255, 255, 0.82);
}
.k15-btn-log {
  font-weight: 700;
  color: var(--k15-text, #33201c);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k15-btn-count {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--k15-surface, #fff9f1);
  color: var(--k15-accent-deep, #b8382a);
  font-size: 11px;
  font-weight: 800;
  flex-shrink: 0;
}
@media (max-width: 420px) {
  .k15-btn-stage { padding: 14px; border-radius: 24px; }
  .k15-btn-grid { grid-template-columns: 1fr; gap: 9px; }
  .k15-btn-pad { min-height: 44px; font-size: 12.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .k15-btn-stage, .k15-btn-stage *, .k15-btn-stage *::before, .k15-btn-stage *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
}
`;

export function ActionButtons({
  heading = '云陶软泥触控垫',
  primaryLabel = '预约开窑体验',
  initialOrders = 1,
  className = '',
  onReserve,
}: ActionButtonsProps) {
  const [orders, setOrders] = useState(() =>
    Number.isFinite(initialOrders) ? Math.max(0, Math.floor(initialOrders)) : 1
  );
  const [fav, setFav] = useState(false);
  const [mist, setMist] = useState(true);
  const [levelIdx, setLevelIdx] = useState(1);
  const [pulse, setPulse] = useState(false);
  const [pulseSeq, setPulseSeq] = useState(0);
  const [log, setLog] = useState('轻按任意软泥枕按钮，感受捏塑回弹');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleReserve = () => {
    const next = orders + 1;
    setOrders(next);
    setLog(`已登记第 ${next} 批手工窑烧名额`);
    setPulse(true);
    setPulseSeq((seq) => seq + 1);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPulse(false);
      timerRef.current = null;
    }, 440);
    if (onReserve) onReserve(next);
  };

  return (
    <div className={`k15-btn-stage ${className}`.trim()}>
      <style>{STYLES}</style>
      <div className="k15-btn-head">
        <h3 className="k15-btn-heading">{heading}</h3>
        <span className="k15-btn-sub">按压回弹 · 四色釉质</span>
      </div>

      <div className="k15-btn-grid">
        <button
          type="button"
          className="k15-btn-pad k15-btn-primary"
          data-k15-pulse={pulse ? '1' : '0'}
          onClick={handleReserve}
        >
          <span key={pulseSeq} className="k15-btn-ring" aria-hidden="true" />
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k15-btn-pad k15-btn-coral"
          aria-pressed={fav}
          onClick={() => {
            const next = !fav;
            setFav(next);
            setLog(next ? '已将奶杏珊瑚配方加入云盒' : '已从云盒移除当前釉色');
          }}
        >
          <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M10 17.2C6 14 2.5 11.2 2.5 7.4 2.5 4.8 4.5 3 6.9 3c1.4 0 2.5.7 3.1 1.7C10.6 3.7 11.7 3 13.1 3c2.4 0 4.4 1.8 4.4 4.4 0 3.8-3.5 6.6-7.5 9.8Z"
              fill="currentColor"
            />
          </svg>
          <span>{fav ? '已收云盒' : '收藏釉色'}</span>
        </button>

        <button
          type="button"
          className="k15-btn-pad k15-btn-sage"
          aria-pressed={mist}
          onClick={() => {
            const next = !mist;
            setMist(next);
            setLog(next ? '24dB 柔雾扩香已开启' : '扩香雾化已切换为静置待机');
          }}
        >
          <span className="k15-btn-dot" aria-hidden="true" />
          <span>{mist ? '轻雾 · 运行中' : '轻雾 · 待机中'}</span>
        </button>

        <button
          type="button"
          className="k15-btn-pad k15-btn-butter"
          onClick={() => {
            const next = (levelIdx + 1) % LEVELS.length;
            setLevelIdx(next);
            setLog(`已切换至 ${LEVELS[next] ?? LEVELS[0]}`);
          }}
        >
          <span>{`香氛档位 · ${levelIdx + 1} 档`}</span>
        </button>
      </div>

      <div className="k15-btn-well" aria-live="polite">
        <span className="k15-btn-log">{log}</span>
        <span className="k15-btn-count">{`已预约 ${orders} 次`}</span>
      </div>
    </div>
  );
}

export default ActionButtons;
