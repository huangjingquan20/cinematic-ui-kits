import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';

export interface CompareSliderProps {
  header?: string;
  rawLabel?: string;
  decodedLabel?: string;
  initialSplit?: number;
  className?: string;
  onSplitChange?: (split: number) => void;
}

const HEX_CSS = `
.k06-hex-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 13px;
  border-radius: 2px;
  background-color: var(--k06-surface, #0b160c);
  background-image: repeating-linear-gradient(
    0deg,
    rgba(57, 255, 20, 0.032) 0px,
    rgba(57, 255, 20, 0.032) 1px,
    transparent 1px,
    transparent 3px
  );
  color: var(--k06-text, #dcfce2);
  font-family: var(--k06-font-term, "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace);
  border: 1px solid var(--k06-border, #19381d);
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.72), 0 14px 30px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-hex-root, .k06-hex-root *, .k06-hex-root *::before, .k06-hex-root *::after { box-sizing: border-box; }
.k06-hex-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 9px; font-size: 11px; }
.k06-hex-title { margin: 0; font-size: 11.5px; font-weight: 700; color: var(--k06-accent, #39ff14); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-hex-col-read { color: var(--k06-accent-alt, #ffb000); font-weight: 700; white-space: nowrap; flex-shrink: 0; }
.k06-hex-stage {
  position: relative;
  width: 100%;
  height: 176px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
  overflow: hidden;
  touch-action: none;
  user-select: none;
  cursor: ew-resize;
}
.k06-hex-pane { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.k06-hex-scope { clip-path: inset(0 0 0 var(--k06-col, 50%)); }
.k06-hex-svg { display: block; width: 100%; height: 100%; }
.k06-hex-label { position: absolute; top: 7px; padding: 2px 6px; font-size: 9.5px; font-weight: 700; z-index: 3; pointer-events: none; }
.k06-hex-label-l { left: 7px; background: rgba(5, 10, 5, 0.88); border: 1px solid var(--k06-border, #19381d); color: var(--k06-muted, #7ec989); }
.k06-hex-label-r { right: 7px; background: rgba(5, 10, 5, 0.92); border: 1px solid var(--k06-accent, #39ff14); color: var(--k06-accent, #39ff14); }
.k06-hex-beam { position: absolute; top: 0; bottom: 0; left: var(--k06-col, 50%); width: 2px; margin-left: -1px; background: var(--k06-accent, #39ff14); box-shadow: 0 0 10px var(--k06-accent, #39ff14); z-index: 4; pointer-events: none; }
.k06-hex-thumb {
  appearance: none;
  position: absolute;
  top: 50%;
  left: var(--k06-col, 50%);
  transform: translate(-50%, -50%);
  padding: 4px 6px;
  border: 1px solid var(--k06-accent, #39ff14);
  background: var(--k06-bg, #050a05);
  color: var(--k06-accent, #39ff14);
  font-family: inherit;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
  border-radius: 0;
  cursor: ew-resize;
  z-index: 5;
  white-space: nowrap;
  box-shadow: 0 0 12px rgba(57, 255, 20, 0.35);
}
.k06-hex-thumb:hover { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); }
.k06-hex-thumb:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
.k06-hex-foot { margin-top: 8px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 10px; color: var(--k06-muted, #7ec989); }
@media (prefers-reduced-motion: reduce) {
  .k06-hex-root, .k06-hex-root *, .k06-hex-root *::before, .k06-hex-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function CompareSlider({
  header = 'BUS_ANALYZER // HEX vs CRT SCOPE',
  rawLabel = 'HEX DUMP',
  decodedLabel = 'OSC-WAVEFORM',
  initialSplit = 50,
  className = '',
  onSplitChange
}: CompareSliderProps) {
  const [split, setSplit] = useState<number>(() => Math.max(0, Math.min(100, Math.round(initialSplit))));
  const dragRef = useRef<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLButtonElement | null>(null);

  const applySplit = (raw: number) => {
    const next = Math.max(0, Math.min(100, Math.round(raw)));
    setSplit(next);
    onSplitChange?.(next);
  };

  const fromClientX = (clientX: number) => {
    const box = stageRef.current?.getBoundingClientRect();
    if (!box || !box.width) return;
    applySplit(((clientX - box.left) / box.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    fromClientX(e.clientX);
    thumbRef.current?.focus({ preventScroll: true });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    fromClientX(e.clientX);
  };

  const handlePointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const delta = e.shiftKey ? 1 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      applySplit(split - delta);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      applySplit(split + delta);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      applySplit(split - 15);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      applySplit(split + 15);
    } else if (e.key === 'Home') {
      e.preventDefault();
      applySplit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      applySplit(100);
    }
  };

  const rootStyle = { '--k06-col': `${split}%` } as CSSProperties;

  return (
    <>
      <style>{HEX_CSS}</style>
      <section className={`k06-hex-root${className ? ` ${className}` : ''}`} style={rootStyle} aria-label="原始十六进制与示波解码对比尺">
        <div className="k06-hex-bar">
          <h3 className="k06-hex-title">{header}</h3>
          <span className="k06-hex-col-read">SPLIT_COL: {split}%</span>
        </div>

        <div
          ref={stageRef}
          className="k06-hex-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <div className="k06-hex-pane">
            <svg className="k06-hex-svg" viewBox="0 0 460 176" preserveAspectRatio="none" aria-hidden="true">
              <rect width="460" height="176" fill="#050a05" />
              <g fontFamily="monospace" fontSize="11" fill="#5da668">
                <text x="14" y="44">0x00A0: 4B 45 52 4E 2D 38 34 00  |KERN-84.|</text>
                <text x="14" y="68">0x00B0: 56 54 39 30 36 20 39 36  |VT906 96|</text>
                <text x="14" y="92">0x00C0: 30 30 20 38 4E 31 20 4F  |00 8N1 O|</text>
                <text x="14" y="116">0x00D0: 4B 0D 0A 39 FF 14 19 38  |K..9...8|</text>
                <text x="14" y="140">0x00E0: 1D 7E C9 89 FF B0 00 42  |.~.....B|</text>
                <text x="14" y="162">0x00F0: 55 53 5F 53 59 4E 43 21  |US_SYNC!|</text>
              </g>
            </svg>
          </div>

          <div className="k06-hex-pane k06-hex-scope">
            <svg className="k06-hex-svg" viewBox="0 0 460 176" preserveAspectRatio="none" aria-hidden="true">
              <rect width="460" height="176" fill="#071208" />
              <g stroke="#19381d" strokeWidth="0.9">
                <line x1="0" y1="44" x2="460" y2="44" />
                <line x1="0" y1="88" x2="460" y2="88" />
                <line x1="0" y1="132" x2="460" y2="132" />
                <line x1="92" y1="0" x2="92" y2="176" />
                <line x1="184" y1="0" x2="184" y2="176" />
                <line x1="276" y1="0" x2="276" y2="176" />
                <line x1="368" y1="0" x2="368" y2="176" />
              </g>
              <polyline
                points="10,104 42,104 54,52 94,52 106,122 146,122 158,64 206,64 218,116 266,116 278,48 328,48 340,118 392,118 404,60 450,60"
                fill="none"
                stroke="#39ff14"
                strokeWidth="2.4"
              />
              <polyline
                points="10,128 60,128 76,84 128,84 144,132 198,132 214,78 274,78 290,130 352,130 368,82 450,82"
                fill="none"
                stroke="#ffb000"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <g fontFamily="monospace" fontSize="10.5" fill="#dcfce2">
                <text x="278" y="152">AX=0x39FF  BX=0x0F40</text>
                <text x="278" y="166" fill="#39ff14">CRC=PASS   15.7kHz</text>
              </g>
            </svg>
          </div>

          <span className="k06-hex-label k06-hex-label-l">{rawLabel}</span>
          <span className="k06-hex-label k06-hex-label-r">{decodedLabel}</span>
          <div className="k06-hex-beam" aria-hidden="true" />
          <button
            ref={thumbRef}
            type="button"
            className="k06-hex-thumb"
            role="slider"
            tabIndex={0}
            aria-label="十六进制与示波波形对比滑块"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={split}
            aria-valuetext={`${split}%`}
            onKeyDown={handleKeyDown}
          >
            [◄{split}%►]
          </button>
        </div>

        <div className="k06-hex-foot">
          <span>DRAG OR KEYS: ←/→ (±5%) · SHIFT (±1%) · HOME/END</span>
          <span>CH1: P31</span>
        </div>
      </section>
    </>
  );
}

export default CompareSlider;
