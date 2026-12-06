import { useState, type PointerEvent } from 'react';

export interface FeatureCardProps {
  title?: string;
  description?: string;
  className?: string;
}

interface VuPreset {
  id: string;
  label: string;
  deg: number;
  db: string;
}

const PRESETS: readonly VuPreset[] = [
  { id: 'vocal', label: '人声暖调', deg: -16, db: '-3.2 dB' },
  { id: 'chamber', label: '室内弦乐', deg: 8, db: '-0.6 dB' },
  { id: 'vinyl', label: '黑胶低频', deg: 30, db: '+1.8 dB' },
];

const STYLES = `
.k22-fc-root,
.k22-fc-root *,
.k22-fc-root *::before,
.k22-fc-root *::after {
  box-sizing: border-box;
}
.k22-fc-root {
  position: relative;
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      90deg,
      rgba(212, 168, 83, 0.03) 0,
      rgba(212, 168, 83, 0.03) 2px,
      transparent 2px,
      transparent 13px
    ),
    linear-gradient(155deg, #32231a 0%, #1d140f 65%, #140d09 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 18px 36px rgba(10, 6, 3, 0.56), inset 0 1px 0 rgba(239, 208, 141, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k22-fc-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.k22-fc-kicker { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 10px; letter-spacing: 0.08em; color: var(--k22-accent, #d4a853); }
.k22-fc-presets { display: inline-flex; gap: 4px; flex-wrap: wrap; }
.k22-fc-preset {
  appearance: none;
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.32));
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text-muted, #c2ab8f);
  font-family: inherit;
  font-size: 10.5px;
  padding: 3px 7px;
  border-radius: 5px;
  cursor: pointer;
}
.k22-fc-preset[aria-pressed="true"] {
  background: linear-gradient(180deg, #e5c47b, #b6842c);
  border-color: #f4dca0;
  color: #1b1109;
  font-weight: 700;
}
.k22-fc-bezel {
  position: relative;
  padding: 10px;
  border-radius: 9px;
  background: linear-gradient(180deg, #3c2b20, #160f0b);
  border: 1.5px solid rgba(212, 168, 83, 0.45);
  box-shadow: inset 0 3px 12px rgba(0, 0, 0, 0.72);
  cursor: ew-resize;
}
.k22-fc-vu-window {
  position: relative;
  border-radius: 6px;
  background: radial-gradient(ellipse at 50% 88%, #fff4d6 0%, #f1dfb8 56%, #d9bd8a 100%);
  border: 1px solid #8a6424;
  padding: 6px 8px 4px;
  box-shadow: inset 0 2px 10px rgba(72, 46, 12, 0.35), 0 0 18px rgba(245, 158, 11, 0.2);
  overflow: hidden;
  overflow: clip;
}
.k22-fc-vu-svg { width: 100%; height: 122px; display: block; }
.k22-fc-needle-group { transform-origin: 170px 126px; transition: transform 240ms cubic-bezier(0.25, 0.9, 0.3, 1); }
.k22-fc-body { margin-top: 11px; }
.k22-fc-title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
.k22-fc-title { margin: 0; font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 15.5px; font-weight: 700; color: var(--k22-text, #f5ecdf); }
.k22-fc-db-badge { font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 11px; font-weight: 700; color: var(--k22-amber, #f59e0b); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.k22-fc-desc { margin: 0 0 10px; font-size: 12px; line-height: 1.48; color: var(--k22-text-muted, #c2ab8f); }
.k22-fc-specs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.k22-fc-spec { padding: 6px 8px; border-radius: 6px; background: var(--k22-surface-deep, #150e0a); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24)); min-width: 0; }
.k22-fc-spec-k { display: block; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k22-text-muted, #c2ab8f); }
.k22-fc-spec-v { display: block; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 11px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k22-fc-root button:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k22-fc-root *,
  .k22-fc-root *::before,
  .k22-fc-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-fc-needle-group { transition: none !important; }
}
`;

export function FeatureCard({
  title = '北美黑胡桃木声学障板 · 模拟 VU 表头',
  description = '横向滑动表盘或点击上方调音预设，实时驱动黄铜阻尼指针摆动，还原经典甲类功放的暖色模拟听感。',
  className = '',
}: FeatureCardProps = {}) {
  const [presetId, setPresetId] = useState<string>('vocal');
  const [needleDeg, setNeedleDeg] = useState<number>(-16);
  const [dbText, setDbText] = useState<string>('-3.2 dB');

  const handlePreset = (preset: VuPreset) => {
    setPresetId(preset.id);
    setNeedleDeg(preset.deg);
    setDbText(preset.db);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const deg = Math.round(-42 + ratio * 84);
    const dbNum = (-20 + ratio * 23).toFixed(1);
    setNeedleDeg(deg);
    setDbText(`${Number(dbNum) > 0 ? '+' : ''}${dbNum} dB`);
  };

  return (
    <div className={`k22-fc-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div className="k22-fc-header">
        <span className="k22-fc-kicker">ANALOG VU · 实时声压表头</span>
        <div className="k22-fc-presets" role="group" aria-label="声学调音模式">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="k22-fc-preset"
              aria-pressed={presetId === p.id}
              onClick={() => handlePreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="k22-fc-bezel" onPointerMove={handlePointerMove}>
        <div className="k22-fc-vu-window">
          <svg className="k22-fc-vu-svg" viewBox="0 0 340 122" fill="none" role="img" aria-label="胡桃木奶油背光模拟 VU 电平表">
            <path d="M58 92 A124 124 0 0 1 242 64" stroke="#2c2016" strokeWidth="2.2" />
            <path d="M242 64 A124 124 0 0 1 286 92" stroke="#991b1b" strokeWidth="3.2" />
            <g stroke="#2c2016" strokeWidth="1.4" fontFamily="monospace" fontSize="9.5" fill="#2c2016">
              <line x1="65" y1="86" x2="72" y2="92" />
              <text x="58" y="80" textAnchor="middle" stroke="none">-20</text>
              <line x1="104" y1="62" x2="109" y2="70" />
              <text x="98" y="55" textAnchor="middle" stroke="none">-10</text>
              <line x1="146" y1="49" x2="148" y2="58" />
              <text x="145" y="42" textAnchor="middle" stroke="none">-5</text>
              <line x1="194" y1="49" x2="192" y2="58" />
              <text x="195" y="42" textAnchor="middle" stroke="none">-2</text>
              <line x1="238" y1="61" x2="233" y2="69" />
              <text x="241" y="54" textAnchor="middle" stroke="none">0</text>
              <line x1="274" y1="84" x2="268" y2="91" stroke="#991b1b" />
              <text x="281" y="79" textAnchor="middle" stroke="none" fill="#991b1b">+3</text>
            </g>
            <text x="170" y="88" textAnchor="middle" fill="#5e4326" fontFamily="Georgia, serif" fontSize="14" fontWeight="700" letterSpacing="2">
              VU
            </text>
            <text x="170" y="102" textAnchor="middle" fill="#7c5d37" fontFamily="monospace" fontSize="8.5">
              KRONEN REFERENCE · 0dB = 1.228V
            </text>
            <g className="k22-fc-needle-group" style={{ transform: `rotate(${needleDeg}deg)` }}>
              <line x1="170" y1="126" x2="170" y2="32" stroke="#1e140c" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="170" y1="126" x2="170" y2="32" stroke="#b68124" strokeWidth="1" strokeLinecap="round" />
            </g>
            <circle cx="170" cy="118" r="10" fill="#2b1e15" stroke="#d4a853" strokeWidth="1.8" />
            <circle cx="170" cy="118" r="3.5" fill="#efd08d" />
          </svg>
        </div>
      </div>

      <div className="k22-fc-body">
        <div className="k22-fc-title-row">
          <h3 className="k22-fc-title">{title}</h3>
          <span className="k22-fc-db-badge">{dbText}</span>
        </div>
        <p className="k22-fc-desc">{description}</p>
        <div className="k22-fc-specs">
          <div className="k22-fc-spec">
            <span className="k22-fc-spec-k">箱体板厚</span>
            <span className="k22-fc-spec-v">22mm 黑胡桃</span>
          </div>
          <div className="k22-fc-spec">
            <span className="k22-fc-spec-k">灵敏度</span>
            <span className="k22-fc-spec-v">91 dB / 1W</span>
          </div>
          <div className="k22-fc-spec">
            <span className="k22-fc-spec-k">指针阻尼</span>
            <span className="k22-fc-spec-v">300ms 模拟态</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureCard;
