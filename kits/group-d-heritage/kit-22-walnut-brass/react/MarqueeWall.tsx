import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export type TurntableRpm = 33 | 45;

export interface VinylNoteEntry {
  id: string;
  author: string;
  role: string;
  quote: string;
  labelColor: 'brass' | 'amber';
  pressing?: string;
}

export interface MarqueeWallProps {
  entries?: readonly VinylNoteEntry[];
  initialRpm?: TurntableRpm;
  className?: string;
}

const RPM_OPTIONS: readonly { readonly rpm: TurntableRpm; readonly label: string }[] = [
  { rpm: 33, label: '33⅓' },
  { rpm: 45, label: '45' },
];

const DEFAULT_ENTRIES: readonly VinylNoteEntry[] = [
  {
    id: 'n1',
    author: '林叙白',
    role: '黑胶母带混音师',
    quote: '300B 推书架监听箱时，大提琴松香味与木质共鸣极度克制而松弛。',
    labelColor: 'brass',
    pressing: '180g LP',
  },
  {
    id: 'n2',
    author: '陈砚青',
    role: '古典唱片藏家',
    quote: '深夜开到 -14dB 微声聆听，依然能清晰分辨大厅堂残响与换气细节。',
    labelColor: 'amber',
    pressing: 'VU -14dB',
  },
  {
    id: 'n3',
    author: '周致远',
    role: '声学空间建筑师',
    quote: '北美黑胡桃实木障板配实心黄铜旋钮，不开机也是一件家具艺术品。',
    labelColor: 'brass',
    pressing: 'MC 0.3mV',
  },
  {
    id: 'n4',
    author: '陆知音',
    role: '爵士乐录音棚主理',
    quote: '模拟 VU 表针随爵士萨克斯呼吸起落，人声厚度让人一听难忘。',
    labelColor: 'amber',
    pressing: '300B 8W',
  },
];

const STYLES = `
.k22-vinyl-root,
.k22-vinyl-root *,
.k22-vinyl-root *::before,
.k22-vinyl-root *::after { box-sizing: border-box; }
@keyframes k22-plinth-spin {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
.k22-vinyl-root {
  --k22-reel-dur: 28s;
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 13px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(90deg, rgba(212, 168, 83, 0.028) 0, rgba(212, 168, 83, 0.028) 2px, transparent 2px, transparent 14px),
    linear-gradient(160deg, #2d2018 0%, #1d140f 65%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.4));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52);
  overflow: hidden;
  overflow: clip;
}
.k22-vinyl-root[data-rpm="45"] { --k22-reel-dur: 18s; }
.k22-plinth-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  margin-bottom: 10px;
  border-radius: 7px;
  background: linear-gradient(180deg, rgba(56, 39, 30, 0.85), rgba(21, 14, 10, 0.92));
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
}
.k22-plinth-title {
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k22-plinth-deck { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.k22-rpm-switch {
  display: inline-flex;
  align-items: center;
  padding: 2px;
  border-radius: 6px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.3));
  gap: 2px;
}
.k22-rpm-btn {
  appearance: none;
  border: 0;
  border-radius: 4px;
  padding: 3px 6px;
  background: transparent;
  color: var(--k22-text-muted, #c2ab8f);
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 140ms ease, color 140ms ease;
}
.k22-rpm-btn:hover { color: var(--k22-text, #f5ecdf); }
.k22-rpm-btn[aria-checked="true"] {
  background: linear-gradient(180deg, #efd08d 0%, #c9983b 55%, #ab7d29 100%);
  color: #1b1109;
  font-weight: 700;
}
.k22-cue-btn {
  appearance: none;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: 6px;
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  padding: 4px 8px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}
.k22-cue-btn:hover { border-color: var(--k22-accent-bright, #efd08d); }
.k22-cue-btn[aria-pressed="true"] {
  background: linear-gradient(180deg, #efd08d 0%, #c9983b 55%, #ab7d29 100%);
  border-color: #f5dfa6;
  color: #1b1109;
  font-weight: 700;
}
.k22-rpm-btn:focus-visible,
.k22-cue-btn:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-reel-stage {
  position: relative;
  width: 100%;
  padding: 6px 0;
  border-radius: 8px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
  overflow: hidden;
  overflow: clip;
}
.k22-reel-stage::before,
.k22-reel-stage::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 20px;
  z-index: 2;
  pointer-events: none;
}
.k22-reel-stage::before { left: 0; background: linear-gradient(90deg, #150e0a 0%, rgba(21, 14, 10, 0) 100%); }
.k22-reel-stage::after { right: 0; background: linear-gradient(270deg, #150e0a 0%, rgba(21, 14, 10, 0) 100%); }
.k22-reel-stage:focus-within::before,
.k22-reel-stage:focus-within::after { opacity: 0; }
.k22-reel-belt {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: k22-plinth-spin var(--k22-reel-dur, 28s) linear infinite;
}
.k22-reel-stage:hover .k22-reel-belt,
.k22-reel-stage:focus-within .k22-reel-belt,
.k22-vinyl-root[data-paused="true"] .k22-reel-belt { animation-play-state: paused; }
.k22-reel-stage:focus-within .k22-reel-belt { transform: translate3d(0, 0, 0) !important; }
.k22-reel-set { display: flex; gap: 10px; padding-right: 10px; flex-shrink: 0; }
.k22-plaque {
  width: 206px;
  flex-shrink: 0;
  padding: 10px 11px;
  border-radius: 7px;
  background: linear-gradient(165deg, #2b1e16 0%, #19110c 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
  border-top: 2px solid rgba(212, 168, 83, 0.58);
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.k22-plaque:focus-visible {
  outline: 2px solid var(--k22-amber, #f59e0b);
  outline-offset: -2px;
  border-color: var(--k22-amber, #f59e0b);
  box-shadow: inset 0 0 0 1px rgba(245, 158, 11, 0.55);
}
.k22-plaque-meta { display: flex; align-items: center; justify-content: space-between; gap: 7px; }
.k22-plaque-id { display: flex; align-items: center; gap: 7px; min-width: 0; }
.k22-plaque-disc { width: 28px; height: 28px; flex-shrink: 0; }
.k22-plaque-name {
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  line-height: 1.2;
  white-space: nowrap;
}
.k22-plaque-role {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9px;
  color: var(--k22-text-muted, #c2ab8f);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k22-plaque-press {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 8.5px;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
  background: rgba(212, 168, 83, 0.14);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28));
  color: var(--k22-accent-bright, #efd08d);
  white-space: nowrap;
  flex-shrink: 0;
}
.k22-plaque-quote { margin: 0; font-size: 11.5px; line-height: 1.44; color: var(--k22-text, #f5ecdf); }
.k22-plaque-empty {
  padding: 20px 12px;
  text-align: center;
  font-size: 12px;
  color: var(--k22-text-muted, #c2ab8f);
}
.k22-plinth-status {
  margin-top: 9px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  color: var(--k22-text-muted, #c2ab8f);
}
.k22-strobe-wrap { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.k22-strobe-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--k22-olive, #84cc16);
  box-shadow: 0 0 6px rgba(132, 204, 22, 0.65);
  flex-shrink: 0;
}
.k22-vinyl-root[data-paused="true"] .k22-strobe-dot {
  background: var(--k22-amber, #f59e0b);
  box-shadow: 0 0 6px rgba(245, 158, 11, 0.7);
}
.k22-plinth-hint { white-space: nowrap; flex-shrink: 0; }
@media (max-width: 390px) {
  .k22-plinth-bar { padding: 6px 8px; }
  .k22-plinth-title { font-size: 12px; }
  .k22-rpm-btn { padding: 3px 5px; font-size: 9.5px; }
  .k22-cue-btn { padding: 3px 6px; font-size: 9.5px; }
  .k22-plinth-status { font-size: 9px; }
}
@media (prefers-reduced-motion: reduce) {
  .k22-vinyl-root *,
  .k22-vinyl-root *::before,
  .k22-vinyl-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-reel-stage { overflow-x: auto; overflow-y: hidden; }
  .k22-reel-stage::before, .k22-reel-stage::after { display: none !important; }
  .k22-reel-belt { animation: none !important; transform: none !important; }
  .k22-reel-clone { display: none !important; }
}
`;

export function MarqueeWall({
  entries = DEFAULT_ENTRIES,
  initialRpm = 33,
  className = '',
}: MarqueeWallProps = {}) {
  const [rpm, setRpm] = useState<TurntableRpm>(() => (initialRpm === 45 ? 45 : 33));
  const [paused, setPaused] = useState<boolean>(false);
  const rpmRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleRpmKeyDown = (evt: KeyboardEvent<HTMLDivElement>) => {
    const curIdx = RPM_OPTIONS.findIndex((opt) => opt.rpm === rpm);
    const safeIdx = curIdx >= 0 ? curIdx : 0;
    let nextIdx = safeIdx;
    if (evt.key === 'ArrowRight' || evt.key === 'ArrowLeft') {
      nextIdx = (safeIdx + 1) % RPM_OPTIONS.length;
    } else if (evt.key === 'Home') {
      nextIdx = 0;
    } else if (evt.key === 'End') {
      nextIdx = RPM_OPTIONS.length - 1;
    } else {
      return;
    }
    evt.preventDefault();
    const target = RPM_OPTIONS[nextIdx];
    if (!target) return;
    setRpm(target.rpm);
    rpmRefs.current[nextIdx]?.focus({ preventScroll: true });
  };

  const renderPlaques = (isClone: boolean) =>
    entries.map((item) => (
      <article
        key={`${isClone ? 'clone' : 'live'}-${item.id}`}
        className="k22-plaque"
        tabIndex={isClone ? undefined : 0}
      >
        <div className="k22-plaque-meta">
          <div className="k22-plaque-id">
            <svg className="k22-plaque-disc" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <circle cx="14" cy="14" r="12.5" fill="#120c08" stroke="#d4a853" strokeWidth="1" />
              <circle cx="14" cy="14" r="9.4" stroke="#5b432c" strokeWidth="0.7" />
              <circle cx="14" cy="14" r="6.8" stroke="#5b432c" strokeWidth="0.7" />
              <circle
                cx="14"
                cy="14"
                r="4.2"
                fill={item.labelColor === 'amber' ? '#f59e0b' : '#d4a853'}
              />
              <circle cx="14" cy="14" r="1.2" fill="#1b120b" />
            </svg>
            <div>
              <div className="k22-plaque-name">{item.author}</div>
              <div className="k22-plaque-role">{item.role}</div>
            </div>
          </div>
          <span className="k22-plaque-press">{item.pressing ?? '180g LP'}</span>
        </div>
        <p className="k22-plaque-quote">{item.quote}</p>
      </article>
    ));

  const statusText = paused
    ? '唱臂抬起 · 轨道已锁定'
    : rpm === 45
      ? '唱针落盘 · 45 RPM (18s/周)'
      : '唱针落盘 · 33⅓ RPM (28s/周)';

  return (
    <div
      className={`k22-vinyl-root${className ? ` ${className}` : ''}`}
      data-rpm={String(rpm)}
      data-paused={String(paused)}
    >
      <style>{STYLES}</style>

      <div className="k22-plinth-bar">
        <span className="k22-plinth-title">黑胶聆听手记</span>
        <div className="k22-plinth-deck">
          <div
            className="k22-rpm-switch"
            role="radiogroup"
            aria-label="唱盘转速切换"
            onKeyDown={handleRpmKeyDown}
          >
            {RPM_OPTIONS.map((opt, idx) => {
              const checked = rpm === opt.rpm;
              return (
                <button
                  key={opt.rpm}
                  ref={(el) => {
                    rpmRefs.current[idx] = el;
                  }}
                  type="button"
                  className="k22-rpm-btn"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  onClick={() => setRpm(opt.rpm)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="k22-cue-btn"
            aria-pressed={paused}
            onClick={() => setPaused((prev) => !prev)}
          >
            {paused ? '继续滚动' : '暂停滚动'}
          </button>
        </div>
      </div>

      <div className="k22-reel-stage" aria-label="声学工坊聆听铭牌轨道">
        {entries.length === 0 ? (
          <div className="k22-plaque-empty">暂无聆听手记</div>
        ) : (
          <div className="k22-reel-belt">
            <div className="k22-reel-set">{renderPlaques(false)}</div>
            <div className="k22-reel-set k22-reel-clone" aria-hidden="true">
              {renderPlaques(true)}
            </div>
          </div>
        )}
      </div>

      <div className="k22-plinth-status">
        <span className="k22-strobe-wrap">
          <span className="k22-strobe-dot" aria-hidden="true" />
          <span>{statusText}</span>
        </span>
        <span className="k22-plinth-hint">悬停或聚焦自动缓停</span>
      </div>
    </div>
  );
}

export default MarqueeWall;
