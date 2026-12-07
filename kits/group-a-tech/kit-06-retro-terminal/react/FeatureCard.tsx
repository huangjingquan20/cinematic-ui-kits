import { useState } from 'react';

export type CrtMatrixMode = 'mem' | 'cpu' | 'io';

export interface FeatureCardProps {
  nodeHeader?: string;
  defaultMode?: CrtMatrixMode;
  className?: string;
}

const GLYPHS = ['░', '▒', '▓', '█'] as const;

const MATRIX_PROFILES: Record<CrtMatrixMode, { bus: string; levels: readonly number[] }> = {
  mem: {
    bus: 'MEM 48K/64K',
    levels: [
      1, 2, 3, 4, 3, 2, 1, 2,
      2, 3, 4, 3, 3, 2, 2, 1,
      1, 2, 3, 3, 4, 3, 2, 1,
      2, 2, 2, 3, 3, 2, 1, 1,
      1, 1, 2, 2, 2, 1, 1, 1
    ]
  },
  cpu: {
    bus: 'CPU 74% 14MHz',
    levels: [
      3, 4, 3, 2, 2, 3, 4, 3,
      2, 3, 4, 4, 3, 2, 3, 2,
      2, 2, 3, 4, 4, 3, 2, 2,
      1, 2, 2, 3, 3, 2, 2, 1,
      1, 1, 2, 2, 2, 2, 1, 1
    ]
  },
  io: {
    bus: 'IO 19.2KB/s',
    levels: [
      1, 1, 2, 3, 4, 3, 2, 1,
      1, 2, 3, 4, 3, 2, 1, 2,
      2, 3, 4, 3, 2, 1, 2, 3,
      1, 2, 3, 2, 1, 2, 3, 4,
      1, 1, 2, 1, 2, 3, 4, 3
    ]
  }
};

const CRT_CSS = `
.k06-crt-root {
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
    rgba(57, 255, 20, 0.038) 0px,
    rgba(57, 255, 20, 0.038) 1px,
    transparent 1px,
    transparent 3px
  );
  color: var(--k06-text, #dcfce2);
  font-family: var(--k06-font-term, "IBM Plex Mono", "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace);
  border: 1px solid var(--k06-border, #19381d);
  box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.72), 0 14px 28px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-crt-root, .k06-crt-root *, .k06-crt-root *::before, .k06-crt-root *::after { box-sizing: border-box; }
.k06-crt-frame-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
  font-size: 11px;
  color: var(--k06-accent, #39ff14);
  text-shadow: 0 0 6px rgba(57, 255, 20, 0.3);
  margin-bottom: 10px;
  white-space: nowrap;
}
.k06-crt-frame-top > span { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; }
.k06-crt-flags { display: inline-flex; gap: 5px; flex-shrink: 0; }
.k06-crt-flag {
  appearance: none;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-bg, #050a05);
  color: var(--k06-muted, #7ec989);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 0;
  cursor: pointer;
}
.k06-crt-flag[aria-pressed="true"] { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); border-color: var(--k06-accent, #39ff14); }
.k06-crt-matrix {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 3px;
  padding: 8px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
}
.k06-crt-cell {
  appearance: none;
  border: 1px solid rgba(25, 56, 29, 0.72);
  background: var(--k06-surface, #0b160c);
  color: var(--k06-phosphor-dim, #1db954);
  font-family: inherit;
  font-size: 13px;
  line-height: 1;
  height: 24px;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k06-crt-cell[data-lvl="2"] { color: var(--k06-muted, #7ec989); }
.k06-crt-cell[data-lvl="3"] { color: var(--k06-accent, #39ff14); text-shadow: 0 0 6px rgba(57, 255, 20, 0.45); }
.k06-crt-cell[data-lvl="4"] { color: var(--k06-accent-alt, #ffb000); text-shadow: 0 0 6px rgba(255, 176, 0, 0.45); }
.k06-crt-cell:hover, .k06-crt-cell[data-selected="1"] { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); border-color: var(--k06-accent, #39ff14); text-shadow: none; }
.k06-crt-inspect {
  margin-top: 9px;
  padding: 7px 9px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10.5px;
  color: var(--k06-text, #dcfce2);
}
.k06-crt-sector { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-crt-bus { color: var(--k06-accent-alt, #ffb000); flex-shrink: 0; white-space: nowrap; }
.k06-crt-flag:focus-visible, .k06-crt-cell:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 1px; }
@media (prefers-reduced-motion: reduce) {
  .k06-crt-root, .k06-crt-root *, .k06-crt-root *::before, .k06-crt-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function FeatureCard({
  nodeHeader = '┌─ NODE::TTY-06-MAIN [UP 412d]',
  defaultMode = 'mem',
  className = ''
}: FeatureCardProps) {
  const [mode, setMode] = useState<CrtMatrixMode>(defaultMode);
  const [selectedIdx, setSelectedIdx] = useState<number>(11);

  const profile = MATRIX_PROFILES[mode];
  const selLvl = profile.levels[selectedIdx] ?? 1;
  const addr = `0x${(0x0f00 + selectedIdx * 16).toString(16).toUpperCase().padStart(4, '0')}`;
  const loadPct = Math.min(99, selLvl * 22 + ((selectedIdx * 7) % 12));
  const pid = 400 + selectedIdx;

  return (
    <>
      <style>{CRT_CSS}</style>
      <section className={`k06-crt-root${className ? ` ${className}` : ''}`} aria-label="CRT 绿光矩阵系统监控卡">
        <div className="k06-crt-frame-top">
          <span>{nodeHeader}</span>
          <div className="k06-crt-flags" role="group" aria-label="矩阵遥测模式">
            {(['mem', 'cpu', 'io'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className="k06-crt-flag"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                --{m}
              </button>
            ))}
          </div>
        </div>

        <div className="k06-crt-matrix" role="group" aria-label="8x5 磷光扇区密度矩阵">
          {profile.levels.map((lvl, idx) => (
            <button
              key={idx}
              type="button"
              className="k06-crt-cell"
              data-lvl={String(lvl)}
              data-selected={idx === selectedIdx ? '1' : '0'}
              aria-label={`扇区 ${idx + 1}`}
              onPointerEnter={() => setSelectedIdx(idx)}
              onClick={() => setSelectedIdx(idx)}
            >
              {GLYPHS[lvl - 1] ?? '░'}
            </button>
          ))}
        </div>

        <div className="k06-crt-inspect" aria-live="polite">
          <span className="k06-crt-sector">
            ADDR {addr} · {loadPct}% LOAD · PID {pid}
          </span>
          <span className="k06-crt-bus">{profile.bus}</span>
        </div>
      </section>
    </>
  );
}

export default FeatureCard;
