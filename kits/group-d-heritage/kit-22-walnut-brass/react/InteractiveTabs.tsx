import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

export interface AcousticStageTab {
  id: string;
  label: string;
  heading: string;
  copy: string;
  curve: 'tube' | 'crossover' | 'cabinet';
  specs: readonly { k: string; v: string }[];
}

export interface InteractiveTabsProps {
  tabs?: readonly AcousticStageTab[];
  initialIndex?: number;
  className?: string;
  onChange?: (index: number, tab: AcousticStageTab) => void;
}

const DEFAULT_TABS: readonly AcousticStageTab[] = [
  {
    id: 'tube',
    label: '胆管放大',
    heading: '纯甲类单端三极管放大级',
    copy: '手工配对 300B 直热三极管与无氧铜 EI 输出牛，保留自然丰润的偶次谐波与丝绒般人声结像。',
    curve: 'tube',
    specs: [
      { k: '工作点', v: '纯甲类 65mA' },
      { k: '频宽', v: '18Hz–38kHz' },
      { k: '耦合电容', v: '油浸铜箔' },
    ],
  },
  {
    id: 'crossover',
    label: '分频声学',
    heading: '一阶相位一致无源分频器',
    copy: '定制空心电感配合低损耗聚丙烯电容，2.4kHz 分频点零相位反转，声场纵深通透自然。',
    curve: 'crossover',
    specs: [
      { k: '分频点', v: '2,400 Hz' },
      { k: '斜率', v: '6 dB / Oct' },
      { k: '相位差', v: '< 4.5°' },
    ],
  },
  {
    id: 'cabinet',
    label: '木作箱体',
    heading: '北美 FAS 级实木胡桃箱体',
    copy: '22mm 加厚指接黑胡桃木配内部矩阵加强筋与天然羊毛吸音棉，显著抑制箱声驻波染色。',
    curve: 'cabinet',
    specs: [
      { k: '前障板', v: '22mm 胡桃' },
      { k: '表面工艺', v: '手工木蜡油' },
      { k: '谐振衰减', v: '-18.4 dB' },
    ],
  },
];

const STYLES = `
.k22-tab-root,
.k22-tab-root *,
.k22-tab-root *::before,
.k22-tab-root *::after {
  box-sizing: border-box;
}
.k22-tab-root {
  position: relative;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 14px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    repeating-linear-gradient(
      0deg,
      rgba(212, 168, 83, 0.028) 0,
      rgba(212, 168, 83, 0.028) 1px,
      transparent 1px,
      transparent 7px
    ),
    linear-gradient(155deg, #2d2018 0%, #1a120d 72%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.4));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 16px 34px rgba(10, 6, 3, 0.52), inset 0 1px 0 rgba(239, 208, 141, 0.16);
  overflow: hidden;
  overflow: clip;
}
.k22-tab-strip {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px;
  margin-bottom: 11px;
  border-radius: 8px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.6);
}
.k22-tab-detent {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 6px;
  background: linear-gradient(180deg, #ecd08d 0%, #c69538 56%, #a87b29 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  pointer-events: none;
  transition: transform 240ms cubic-bezier(0.25, 0.9, 0.3, 1), width 240ms cubic-bezier(0.25, 0.9, 0.3, 1);
}
.k22-tab-btn {
  position: relative;
  z-index: 1;
  appearance: none;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--k22-text-muted, #c2ab8f);
  padding: 7px 6px;
  border-radius: 6px;
  font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k22-tab-btn:hover { color: var(--k22-text, #f5ecdf); }
.k22-tab-btn[aria-selected="true"] { color: #1c1209; }
.k22-tab-btn:focus-visible,
.k22-tab-panel:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-tab-panel { background: rgba(21, 14, 10, 0.72); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28)); border-radius: 8px; padding: 11px; }
.k22-tab-panel[hidden] { display: none; }
.k22-tab-scope { border-radius: 6px; background: #120c08; border: 1px solid rgba(212, 168, 83, 0.3); padding: 6px 8px; margin-bottom: 10px; }
.k22-tab-svg { width: 100%; height: 76px; display: block; }
.k22-tab-heading { margin: 0 0 4px; font-family: var(--k22-font-serif, Georgia, 'Songti SC', serif); font-size: 14px; font-weight: 700; color: var(--k22-accent-bright, #efd08d); }
.k22-tab-copy { margin: 0 0 10px; font-size: 12px; line-height: 1.48; color: var(--k22-text-muted, #c2ab8f); }
.k22-tab-pills { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.k22-tab-pill { padding: 5px 7px; border-radius: 6px; background: var(--k22-surface, #2a1d16); border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.26)); min-width: 0; }
.k22-tab-pill-k { display: block; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 9px; color: var(--k22-text-muted, #c2ab8f); }
.k22-tab-pill-v { display: block; font-family: var(--k22-font-mono, ui-monospace, monospace); font-size: 11px; font-weight: 700; color: var(--k22-text, #f5ecdf); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@media (prefers-reduced-motion: reduce) {
  .k22-tab-root *,
  .k22-tab-root *::before,
  .k22-tab-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-tab-detent { transition: none !important; }
}
`;

function CurveGraphic({ kind }: { kind: AcousticStageTab['curve'] }) {
  if (kind === 'crossover') {
    return (
      <svg className="k22-tab-svg" viewBox="0 0 360 76" fill="none">
        <line x1="180" y1="10" x2="180" y2="68" stroke="#f59e0b" strokeOpacity="0.45" strokeDasharray="3 3" />
        <path d="M12 24 L135 24 C172 24, 192 48, 240 66" stroke="#d4a853" strokeWidth="2" />
        <path d="M120 66 C168 48, 188 24, 225 24 L348 24" stroke="#f59e0b" strokeWidth="2" />
        <circle cx="180" cy="39" r="3.5" fill="#f59e0b" />
        <text x="180" y="13" textAnchor="middle" fill="#efd08d" fontFamily="monospace" fontSize="8.5">
          CROSSOVER · 2.4kHz -6dB/OCT
        </text>
      </svg>
    );
  }
  if (kind === 'cabinet') {
    return (
      <svg className="k22-tab-svg" viewBox="0 0 360 76" fill="none">
        <path d="M12 58 L60 56 C90 54, 115 26, 150 32 C185 38, 220 55, 348 58" stroke="#84cc16" strokeWidth="1.8" />
        <path d="M12 58 L60 50 C90 42, 118 14, 150 22 C188 32, 225 52, 348 58" stroke="#d4a853" strokeOpacity="0.4" strokeDasharray="4 3" strokeWidth="1.2" />
        <text x="180" y="13" textAnchor="middle" fill="#efd08d" fontFamily="monospace" fontSize="8.5">
          CABINET DAMPING · -18dB RESONANCE
        </text>
      </svg>
    );
  }
  return (
    <svg className="k22-tab-svg" viewBox="0 0 360 76" fill="none">
      <line x1="12" y1="38" x2="348" y2="38" stroke="#d4a853" strokeOpacity="0.22" strokeDasharray="4 4" />
      <line x1="12" y1="16" x2="348" y2="16" stroke="#d4a853" strokeOpacity="0.14" />
      <line x1="12" y1="60" x2="348" y2="60" stroke="#d4a853" strokeOpacity="0.14" />
      <path d="M12 52 C65 44, 110 22, 180 24 C250 26, 295 28, 348 36" stroke="#f59e0b" strokeWidth="2.2" />
      <path d="M12 58 C80 48, 130 34, 180 35 C240 36, 295 40, 348 48" stroke="#d4a853" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 3" />
      <text x="16" y="13" fill="#c2ab8f" fontFamily="monospace" fontSize="8.5">20Hz</text>
      <text x="180" y="13" textAnchor="middle" fill="#efd08d" fontFamily="monospace" fontSize="8.5">
        1kHz · CLASS-A WARMTH +1.2dB
      </text>
      <text x="344" y="13" textAnchor="end" fill="#c2ab8f" fontFamily="monospace" fontSize="8.5">20kHz</text>
    </svg>
  );
}

export function InteractiveTabs({
  tabs = DEFAULT_TABS,
  initialIndex = 0,
  className = '',
  onChange,
}: InteractiveTabsProps = {}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const safeInit =
    tabs.length > 0 && Number.isFinite(initialIndex)
      ? Math.max(0, Math.min(tabs.length - 1, Math.trunc(initialIndex)))
      : 0;
  const [active, setActive] = useState<number>(safeInit);
  const [detent, setDetent] = useState<{ x: number; w: number }>({ x: 0, w: 0 });
  const barRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const syncDetent = useCallback(() => {
    const bar = barRef.current;
    const btn = tabRefs.current[active];
    if (!bar || !btn) return;
    const barRect = bar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    setDetent({
      x: Math.round((btnRect.left - barRect.left - bar.clientLeft) * 10) / 10,
      w: Math.round(btnRect.width * 10) / 10,
    });
  }, [active]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(syncDetent);
    const bar = barRef.current;
    let ro: ResizeObserver | null = null;
    if (bar && typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(syncDetent);
      ro.observe(bar);
    }
    window.addEventListener('resize', syncDetent);
    return () => {
      window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncDetent);
    };
  }, [syncDetent, tabs.length]);

  const selectTab = (index: number, focusBtn: boolean) => {
    const target = tabs[index];
    if (!target) return;
    setActive(index);
    onChange?.(index, target);
    if (focusBtn) {
      tabRefs.current[index]?.focus({ preventScroll: true });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (tabs.length === 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next >= 0) {
      e.preventDefault();
      selectTab(next, true);
    }
  };

  return (
    <div className={`k22-tab-root${className ? ` ${className}` : ''}`}>
      <style>{STYLES}</style>
      <div ref={barRef} className="k22-tab-strip" role="tablist" aria-label="声学架构通道分页">
        <div
          className="k22-tab-detent"
          aria-hidden="true"
          style={{ width: `${detent.w}px`, transform: `translate3d(${detent.x}px, 0, 0)` }}
        />
        {tabs.map((tab, idx) => {
          const tId = `k22-tab-${uid}-${idx}`;
          const pId = `k22-panel-${uid}-${idx}`;
          const selected = idx === active;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={tId}
              type="button"
              className="k22-tab-btn"
              role="tab"
              aria-selected={selected}
              aria-controls={pId}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(idx, false)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab, idx) => {
        const tId = `k22-tab-${uid}-${idx}`;
        const pId = `k22-panel-${uid}-${idx}`;
        return (
          <div
            key={tab.id}
            id={pId}
            className="k22-tab-panel"
            role="tabpanel"
            aria-labelledby={tId}
            tabIndex={0}
            hidden={idx !== active}
          >
            <div className="k22-tab-scope" aria-hidden="true">
              <CurveGraphic kind={tab.curve} />
            </div>
            <h4 className="k22-tab-heading">{tab.heading}</h4>
            <p className="k22-tab-copy">{tab.copy}</p>
            <div className="k22-tab-pills">
              {tab.specs.map((sp) => (
                <div key={sp.k} className="k22-tab-pill">
                  <span className="k22-tab-pill-k">{sp.k}</span>
                  <span className="k22-tab-pill-v">{sp.v}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default InteractiveTabs;
