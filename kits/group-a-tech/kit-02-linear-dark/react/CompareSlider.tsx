import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';

export interface CompareSliderProps {
  beforeLabel?: string;
  afterLabel?: string;
  defaultPercent?: number;
  onChange?: (percent: number) => void;
  className?: string;
}

const STYLES = `
.k02-root[data-k02-r-compare],
.k02-root[data-k02-r-compare] *,
.k02-root[data-k02-r-compare] *::before,
.k02-root[data-k02-r-compare] *::after {
  box-sizing: border-box;
}
.k02-root[data-k02-r-compare] {
  --k02-bg: #09090b;
  --k02-surface: #121217;
  --k02-accent: #818cf8;
  --k02-accent-soft: #c7d2fe;
  --k02-text: #f4f4f5;
  --k02-text-3: #71717a;
  --k02-hairline: rgba(255, 255, 255, 0.08);
  --k02-hairline-strong: rgba(255, 255, 255, 0.16);
  --k02-font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  --k02-font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-family: var(--k02-font-sans);
  color: var(--k02-text);
  width: 100%;
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k02-cmp-frame {
  width: 100%;
  max-width: 532px;
  border-radius: 10px;
  background: var(--k02-bg);
  border: 1px solid var(--k02-hairline-strong);
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14);
  overflow: hidden;
}
.k02-cmp-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px; background: var(--k02-surface); border-bottom: 1px solid var(--k02-hairline); font-size: 12px; }
.k02-cmp-meta { font-family: var(--k02-font-mono); font-size: 11px; color: var(--k02-accent-soft); }
.k02-cmp-stage { position: relative; width: 100%; height: 224px; background: var(--k02-bg); touch-action: none; user-select: none; cursor: ew-resize; overflow: hidden; }
.k02-cmp-plane { position: absolute; inset: 0; width: 100%; height: 100%; }
.k02-cmp-plane--turbo { clip-path: inset(0 calc(100% - var(--k02-pos, 50%)) 0 0); }
.k02-cmp-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.k02-cmp-line { position: absolute; top: 0; bottom: 0; left: var(--k02-pos, 50%); width: 1px; background: rgba(244, 244, 245, 0.72); pointer-events: none; z-index: 4; }
.k02-cmp-knob {
  position: absolute;
  top: 50%;
  left: var(--k02-pos, 50%);
  transform: translate(-50%, -50%);
  height: 28px;
  padding: 0 9px;
  border-radius: 6px;
  background: rgba(18, 18, 23, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.28);
  color: var(--k02-text);
  font-family: var(--k02-font-mono);
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: ew-resize;
  z-index: 5;
}
.k02-cmp-foot { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; background: var(--k02-surface); border-top: 1px solid var(--k02-hairline); font-family: var(--k02-font-mono); font-size: 10.5px; color: var(--k02-text-3); }
.k02-root[data-k02-r-compare] :focus-visible { outline: 2px solid var(--k02-accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .k02-cmp-knob { transition: none; } }
`;

export function CompareSlider({
  beforeLabel = '传统串行 · 8m 42s (522s)',
  afterLabel = 'Turbo 增量引擎 · 0m 34s',
  defaultPercent = 50,
  onChange,
  className = '',
}: CompareSliderProps) {
  const [pct, setPct] = useState(Math.max(0, Math.min(100, defaultPercent)));
  const draggingRef = useRef(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);

  const commit = (val: number) => {
    const next = Math.max(0, Math.min(100, val));
    setPct(next);
    onChange?.(Math.round(next));
  };

  const fromPointer = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    commit(((clientX - rect.left) / rect.width) * 100);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    try {
      if (typeof e.currentTarget.setPointerCapture === 'function') {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    } catch {
      // Synthetic pointer events may not support capture
    }
    fromPointer(e.clientX);
    knobRef.current?.focus({ preventScroll: true });
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    fromPointer(e.clientX);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Safe guard for synthetic pointer up
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      commit(pct - step);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      commit(pct + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      commit(100);
    }
  };

  const rounded = Math.round(pct);
  const frameStyle = { '--k02-pos': `${pct.toFixed(2)}%` } as CSSProperties;

  return (
    <div className={`k02-root k02-stage ${className}`.trim()} data-k02-r-compare="">
      <style>{STYLES}</style>
      <section className="k02-cmp-frame" aria-label="构建流水线耗时对比滑块" style={frameStyle}>
        <div className="k02-cmp-bar">
          <span>构建流水线架构对比</span>
          <span className="k02-cmp-meta">Turbo 增量视图 {rounded}% · 15.3× 提速</span>
        </div>

        <div
          ref={stageRef}
          className="k02-cmp-stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="k02-cmp-plane">
            <svg className="k02-cmp-svg" viewBox="0 0 520 224" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="520" height="224" fill="#09090b" />
              <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                <line x1="110" y1="36" x2="110" y2="196" />
                <line x1="210" y1="36" x2="210" y2="196" />
                <line x1="310" y1="36" x2="310" y2="196" />
                <line x1="410" y1="36" x2="410" y2="196" />
                <line x1="20" y1="74" x2="500" y2="74" />
                <line x1="20" y1="114" x2="500" y2="114" />
                <line x1="20" y1="154" x2="500" y2="154" />
              </g>
              <text x="500" y="24" textAnchor="end" fill="#a1a1aa" fontSize="11" fontFamily="ui-monospace, monospace">
                {beforeLabel}
              </text>
              <text x="22" y="60" fill="#71717a" fontSize="10.5">全量克隆</text>
              <rect x="92" y="47" width="84" height="18" rx="4" fill="#18181f" stroke="#3f3f46" />
              <text x="134" y="59" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="ui-monospace, monospace">98s</text>
              <text x="22" y="100" fill="#71717a" fontSize="10.5">冷编译</text>
              <rect x="176" y="87" width="144" height="18" rx="4" fill="#27272a" stroke="#fbbf24" strokeOpacity="0.45" />
              <text x="248" y="99" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="ui-monospace, monospace">瓶颈 · 210s</text>
              <text x="22" y="140" fill="#71717a" fontSize="10.5">串行测试</text>
              <rect x="320" y="127" width="110" height="18" rx="4" fill="#18181f" stroke="#3f3f46" />
              <text x="375" y="139" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="ui-monospace, monospace">146s</text>
              <text x="22" y="180" fill="#71717a" fontSize="10.5">全量构建</text>
              <rect x="430" y="167" width="68" height="18" rx="4" fill="#18181f" stroke="#3f3f46" />
              <text x="464" y="179" textAnchor="middle" fill="#a1a1aa" fontSize="9.5" fontFamily="ui-monospace, monospace">68s</text>
            </svg>
          </div>

          <div className="k02-cmp-plane k02-cmp-plane--turbo">
            <svg className="k02-cmp-svg" viewBox="0 0 520 224" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="520" height="224" fill="#121217" />
              <g stroke="rgba(129,140,248,0.09)" strokeWidth="1">
                <line x1="110" y1="36" x2="110" y2="196" />
                <line x1="210" y1="36" x2="210" y2="196" />
                <line x1="310" y1="36" x2="310" y2="196" />
                <line x1="410" y1="36" x2="410" y2="196" />
                <line x1="20" y1="74" x2="500" y2="74" />
                <line x1="20" y1="114" x2="500" y2="114" />
                <line x1="20" y1="154" x2="500" y2="154" />
              </g>
              <text x="20" y="24" fill="#c7d2fe" fontSize="11" fontFamily="ui-monospace, monospace">
                {afterLabel}
              </text>
              <rect x="194" y="12" width="66" height="17" rx="4" fill="rgba(52,211,153,0.14)" stroke="rgba(52,211,153,0.45)" />
              <text x="227" y="24" textAnchor="middle" fill="#a7f3d0" fontSize="9.5" fontFamily="ui-monospace, monospace">15.3× 提速</text>
              <text x="22" y="60" fill="#a1a1aa" fontSize="10.5">哈希缓存</text>
              <rect x="92" y="47" width="62" height="18" rx="4" fill="rgba(129,140,248,0.18)" stroke="#818cf8" />
              <text x="123" y="59" textAnchor="middle" fill="#e0e7ff" fontSize="9.5" fontFamily="ui-monospace, monospace">命中 94%</text>
              <text x="22" y="100" fill="#a1a1aa" fontSize="10.5">增量切片</text>
              <rect x="112" y="87" width="76" height="18" rx="4" fill="rgba(129,140,248,0.22)" stroke="#c7d2fe" />
              <text x="150" y="99" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontFamily="ui-monospace, monospace">并行 11s</text>
              <text x="22" y="140" fill="#a1a1aa" fontSize="10.5">并发验证</text>
              <rect x="112" y="127" width="88" height="18" rx="4" fill="rgba(129,140,248,0.22)" stroke="#818cf8" />
              <text x="156" y="139" textAnchor="middle" fill="#e0e7ff" fontSize="9.5" fontFamily="ui-monospace, monospace">并行 14s</text>
              <text x="22" y="180" fill="#a1a1aa" fontSize="10.5">边缘分发</text>
              <rect x="200" y="167" width="60" height="18" rx="4" fill="rgba(52,211,153,0.18)" stroke="#34d399" />
              <text x="230" y="179" textAnchor="middle" fill="#a7f3d0" fontSize="9.5" fontFamily="ui-monospace, monospace">9s 完成</text>
            </svg>
          </div>

          <div className="k02-cmp-line" aria-hidden="true" />
          <div
            ref={knobRef}
            className="k02-cmp-knob"
            role="slider"
            tabIndex={0}
            aria-label="对比传统流水线与 Turbo 增量引擎"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={rounded}
            aria-valuetext={`Turbo 增量引擎覆盖 ${rounded}%`}
            onKeyDown={onKeyDown}
          >
            <span aria-hidden="true">⇆</span>
            <span>{rounded}%</span>
          </div>
        </div>

        <div className="k02-cmp-foot">
          <span>拖拽或使用 ← → 方向键微调（Shift +10%）</span>
          <span>CLIP-PATH 60FPS</span>
        </div>
      </section>
    </div>
  );
}

export default CompareSlider;
