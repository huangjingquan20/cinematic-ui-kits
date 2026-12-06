import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface SonarNavChannel {
  id: string;
  label: string;
  azimuth: number;
  freq: string;
  note: string;
}

export interface NavbarDockProps {
  brandCode?: string;
  channels?: SonarNavChannel[];
  defaultChannelId?: string;
  defaultCompact?: boolean;
  onSelectChannel?: (channel: SonarNavChannel) => void;
  className?: string;
}

const DEFAULT_CHANNELS: SonarNavChannel[] = [
  { id: 'scan', label: '扫描', azimuth: 42, freq: '14.8 kHz', note: '扫描阵列就绪' },
  { id: 'sonar', label: '声呐', azimuth: 118, freq: '24.2 kHz', note: '深海多波束回波' },
  { id: 'beacon', label: '信标', azimuth: 215, freq: '09.6 kHz', note: '海底信标已锁定' },
  { id: 'log', label: '日志', azimuth: 304, freq: '18.0 kHz', note: '遥测日志同步中' },
];

const STYLES = `
.k03-nav-root,
.k03-nav-root *,
.k03-nav-root *::before,
.k03-nav-root *::after { box-sizing: border-box; }
.k03-nav-root {
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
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
  position: relative;
}
.k03-nav-ruler {
  position: relative;
  height: 22px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #030d10;
  background-image:
    repeating-linear-gradient(90deg, rgba(16, 245, 160, 0.28) 0 1px, transparent 1px 12px),
    repeating-linear-gradient(90deg, rgba(56, 232, 255, 0.42) 0 1px, transparent 1px 60px);
  background-size: 100% 6px, 100% 10px;
  background-position: 0 bottom, 0 bottom;
  background-repeat: no-repeat;
  border-bottom: 1px solid rgba(19, 66, 76, 0.85);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--k03-muted, #7eb8b2);
  font-variant-numeric: tabular-nums;
}
.k03-nav-ruler-mark { opacity: 0.82; }
.k03-nav-ruler-pin {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 8px;
  height: 5px;
  background: var(--k03-accent, #10f5a0);
  clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
  transition: transform 0.28s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
  pointer-events: none;
}
.k03-nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  transition: padding 0.22s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
}
.k03-nav-root[data-compact="1"] .k03-nav-bar { padding: 6px 10px; }
.k03-nav-brand {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--k03-text, #e2fdf4);
}
.k03-nav-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--k03-accent, #10f5a0);
  box-shadow: 0 0 8px rgba(16, 245, 160, 0.72);
  animation: k03-nav-beacon 2.2s ease-in-out infinite;
  flex-shrink: 0;
}
@keyframes k03-nav-beacon {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.84); }
}
.k03-nav-brand-code { white-space: nowrap; }
.k03-nav-root[data-compact="1"] .k03-nav-brand-code { display: none; }
.k03-nav-track {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  background: rgba(4, 17, 20, 0.9);
  border: 1px solid rgba(19, 66, 76, 0.9);
  border-radius: 3px;
  min-width: 0;
  flex: 1 1 auto;
}
.k03-nav-reticle {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  border-radius: 2px;
  background: rgba(16, 245, 160, 0.14);
  border-left: 2px solid var(--k03-accent, #10f5a0);
  border-right: 2px solid var(--k03-accent, #10f5a0);
  box-shadow: inset 0 0 10px rgba(16, 245, 160, 0.16);
  transition:
    transform 0.26s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1)),
    width 0.26s var(--k03-ease, cubic-bezier(0.16, 1, 0.3, 1));
  pointer-events: none;
}
.k03-nav-item {
  position: relative;
  z-index: 1;
  flex: 1 1 0;
  min-width: 0;
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--k03-muted, #7eb8b2);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  padding: 6px 4px;
  border-radius: 2px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
  transition: color 0.18s ease;
}
.k03-nav-root[data-compact="1"] .k03-nav-item { padding: 4px 3px; font-size: 11px; }
.k03-nav-item:hover { color: var(--k03-text, #e2fdf4); }
.k03-nav-item[aria-current="page"] { color: var(--k03-accent, #10f5a0); font-weight: 600; }
.k03-nav-item:focus-visible,
.k03-nav-hud-btn:focus-visible { outline: 2px solid var(--k03-accent, #10f5a0); outline-offset: 2px; }
.k03-nav-deg {
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 9px;
  opacity: 0.72;
  font-variant-numeric: tabular-nums;
}
.k03-nav-root[data-compact="1"] .k03-nav-deg { display: none; }
.k03-nav-hud-btn {
  flex-shrink: 0;
  appearance: none;
  border: 1px solid var(--k03-border, #13424c);
  background: rgba(8, 32, 38, 0.9);
  color: var(--k03-text, #e2fdf4);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  padding: 6px 8px;
  border-radius: 3px;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;
}
.k03-nav-hud-btn:hover { border-color: var(--k03-accent, #10f5a0); }
.k03-nav-hud-btn[aria-pressed="true"] {
  background: var(--k03-accent, #10f5a0);
  border-color: var(--k03-accent, #10f5a0);
  color: var(--k03-ink-on-accent, #041114);
}
.k03-nav-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 12px;
  background: rgba(3, 13, 16, 0.92);
  border-top: 1px solid rgba(19, 66, 76, 0.72);
  font-family: var(--k03-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--k03-muted, #7eb8b2);
  font-variant-numeric: tabular-nums;
}
.k03-nav-root[data-compact="1"] .k03-nav-foot { padding: 5px 10px; font-size: 10px; }
.k03-nav-readout {
  color: var(--k03-accent, #10f5a0);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k03-nav-freq { color: var(--k03-accent-alt, #38e8ff); white-space: nowrap; flex-shrink: 0; }
@media (max-width: 420px) {
  .k03-nav-brand-code, .k03-nav-deg { display: none; }
  .k03-nav-bar { padding: 8px; gap: 6px; }
  .k03-nav-item { font-size: 11px; padding: 5px 2px; }
  .k03-nav-hud-btn { padding: 5px 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .k03-nav-root, .k03-nav-root *, .k03-nav-root *::before, .k03-nav-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k03-nav-dot { animation: none !important; }
}
`;

function formatAzm(azm: number): string {
  const safe = Number.isFinite(azm) ? azm : 0;
  const n = Math.max(0, Math.min(360, Math.round(safe)));
  return String(n).padStart(3, '0');
}

export function NavbarDock({
  brandCode = 'ABYSSAL-03',
  channels = DEFAULT_CHANNELS,
  defaultChannelId,
  defaultCompact = false,
  onSelectChannel,
  className = '',
}: NavbarDockProps) {
  const safeChannels = channels.length > 0 ? channels : DEFAULT_CHANNELS;
  const initialIndex = Math.max(
    0,
    safeChannels.findIndex((c) => c.id === defaultChannelId)
  );
  const [activeIdx, setActiveIdx] = useState<number>(initialIndex);
  const [compact, setCompact] = useState<boolean>(defaultCompact);
  const [reticle, setReticle] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const [pinX, setPinX] = useState<number>(28);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const clampedIdx = Math.max(0, Math.min(activeIdx, safeChannels.length - 1));
  const activeChannel = safeChannels[clampedIdx] ?? safeChannels[0]!;

  const syncGeometry = useCallback(() => {
    const btn = btnRefs.current[clampedIdx];
    if (btn) {
      setReticle({ left: btn.offsetLeft, width: btn.offsetWidth });
    }
    const ruler = rulerRef.current;
    if (ruler) {
      const span = Math.max(0, ruler.clientWidth - 28);
      const safeAzm = Number.isFinite(activeChannel.azimuth)
        ? Math.max(0, Math.min(360, activeChannel.azimuth))
        : 0;
      setPinX(10 + (safeAzm / 360) * span);
    }
  }, [activeChannel.azimuth, clampedIdx]);

  useEffect(() => {
    const raf = requestAnimationFrame(syncGeometry);
    const track = trackRef.current;
    const ruler = rulerRef.current;
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncGeometry);
      if (track) ro.observe(track);
      if (ruler) ro.observe(ruler);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
  }, [syncGeometry, compact]);

  const selectIndex = (idx: number, moveFocus: boolean) => {
    const ch = safeChannels[idx];
    if (!ch) return;
    setActiveIdx(idx);
    onSelectChannel?.(ch);
    if (moveFocus) {
      btnRefs.current[idx]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (idx: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectIndex((idx + 1) % safeChannels.length, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectIndex((idx - 1 + safeChannels.length) % safeChannels.length, true);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectIndex(0, true);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectIndex(safeChannels.length - 1, true);
    }
  };

  return (
    <>
      <style>{STYLES}</style>
      <nav
        className={`k03-nav-root ${className}`.trim()}
        aria-label="声呐方位导航"
        data-compact={compact ? '1' : '0'}
      >
        <div className="k03-nav-ruler" ref={rulerRef} aria-hidden="true">
          <span className="k03-nav-ruler-mark">000°</span>
          <span className="k03-nav-ruler-mark">090°</span>
          <span className="k03-nav-ruler-mark">180°</span>
          <span className="k03-nav-ruler-mark">270°</span>
          <span
            className="k03-nav-ruler-pin"
            style={{ transform: `translateX(${pinX.toFixed(1)}px)` }}
          />
        </div>
        <div className="k03-nav-bar">
          <div className="k03-nav-brand">
            <span className="k03-nav-dot" aria-hidden="true" />
            <span className="k03-nav-brand-code">{brandCode}</span>
          </div>
          <div className="k03-nav-track" ref={trackRef}>
            <div
              className="k03-nav-reticle"
              aria-hidden="true"
              style={{
                width: `${reticle.width}px`,
                transform: `translateX(${reticle.left}px)`,
              }}
            />
            {safeChannels.map((ch, idx) => (
              <button
                key={ch.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className="k03-nav-item"
                aria-current={idx === clampedIdx ? 'page' : undefined}
                onClick={() => selectIndex(idx, false)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
              >
                <span>{ch.label}</span>
                <span className="k03-nav-deg">{formatAzm(ch.azimuth)}°</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="k03-nav-hud-btn"
            aria-pressed={compact}
            onClick={() => setCompact((v) => !v)}
          >
            {compact ? '展开' : 'HUD'}
          </button>
        </div>
        <div className="k03-nav-foot" aria-live="polite">
          <span className="k03-nav-readout">
            AZM {formatAzm(activeChannel.azimuth)}° · {activeChannel.note}
          </span>
          <span className="k03-nav-freq">{activeChannel.freq}</span>
        </div>
      </nav>
    </>
  );
}

export default NavbarDock;
