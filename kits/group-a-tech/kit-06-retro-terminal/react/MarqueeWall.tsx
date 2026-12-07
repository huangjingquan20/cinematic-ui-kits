import { useState } from 'react';
import type { CSSProperties } from 'react';

export interface SerialSyslogFrame {
  id: string;
  timestamp: string;
  tag: string;
  body: string;
  amber?: boolean;
}

export interface MarqueeWallProps {
  streamPath?: string;
  frames?: readonly SerialSyslogFrame[];
  className?: string;
}

const DEFAULT_FRAMES: readonly SerialSyslogFrame[] = [
  { id: 'f1', timestamp: '[00:14:02]', tag: 'KERN:', body: 'TTY06 SYNC OK :: CRC 0x9F2A' },
  { id: 'f2', timestamp: '[00:14:05]', tag: 'DMA0:', body: 'SECTOR 0x0F40 BURST 64KB PASS', amber: true },
  { id: 'f3', timestamp: '[00:14:09]', tag: 'UART:', body: 'ttyS0 PARITY EVEN · FRAMING ERR 0' },
  { id: 'f4', timestamp: '[00:14:12]', tag: 'VT906:', body: 'HORIZ SYNC 15.7kHz BEAM LOCKED' }
];

const LOG_CSS = `
@keyframes k06-log-feed {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
.k06-log-root {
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
  box-shadow: inset 0 0 26px rgba(0, 0, 0, 0.7), 0 14px 30px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-log-root, .k06-log-root *, .k06-log-root *::before, .k06-log-root *::after { box-sizing: border-box; }
.k06-log-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 9px; }
.k06-log-title { margin: 0; font-size: 11.5px; font-weight: 700; color: var(--k06-accent, #39ff14); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k06-log-ctrls { display: inline-flex; gap: 5px; flex-shrink: 0; }
.k06-log-btn {
  appearance: none;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-bg, #050a05);
  color: var(--k06-text, #dcfce2);
  font-family: inherit;
  font-size: 10px;
  font-weight: 700;
  padding: 4px 7px;
  border-radius: 0;
  cursor: pointer;
  white-space: nowrap;
}
.k06-log-btn:hover { border-color: var(--k06-accent, #39ff14); }
.k06-log-btn[aria-pressed="true"] { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); border-color: var(--k06-accent, #39ff14); }
.k06-log-btn:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
.k06-log-rail { font-size: 10px; line-height: 1; color: var(--k06-border, #19381d); white-space: nowrap; overflow: hidden; user-select: none; }
.k06-log-lane {
  width: 100%;
  min-width: 0;
  overflow: hidden;
  overflow: clip;
  padding: 10px 0;
  background: var(--k06-bg, #050a05);
  border-top: 1px solid var(--k06-border, #19381d);
  border-bottom: 1px solid var(--k06-border, #19381d);
  margin: 5px 0;
}
.k06-log-lane:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
.k06-log-track { display: flex; width: max-content; animation: k06-log-feed var(--k06-speed, 22s) linear infinite; will-change: transform; }
.k06-log-lane:hover .k06-log-track, .k06-log-lane:focus-within .k06-log-track, .k06-log-root[data-paused="1"] .k06-log-track { animation-play-state: paused; }
.k06-log-list { display: flex; align-items: center; gap: 10px; padding: 0 10px 0 0; margin: 0; list-style: none; }
.k06-log-frame { flex-shrink: 0; padding: 7px 10px; background: var(--k06-surface-2, #102112); border: 1px solid var(--k06-border, #19381d); font-size: 11px; color: var(--k06-text, #dcfce2); white-space: nowrap; }
.k06-log-ts { color: var(--k06-muted, #7ec989); margin-right: 6px; }
.k06-log-ok { color: var(--k06-accent, #39ff14); font-weight: 700; margin-right: 5px; }
.k06-log-amber { color: var(--k06-accent-alt, #ffb000); font-weight: 700; margin-right: 5px; }
@media (prefers-reduced-motion: reduce) {
  .k06-log-root, .k06-log-root *, .k06-log-root *::before, .k06-log-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  .k06-log-lane { overflow-x: auto; overflow-y: hidden; }
  .k06-log-track { animation: none !important; }
  .k06-log-list[aria-hidden="true"] { display: none; }
}
`;

export function MarqueeWall({
  streamPath = '/VAR/LOG/SYSLOG :: RS-232 STREAM',
  frames = DEFAULT_FRAMES,
  className = ''
}: MarqueeWallProps) {
  const safeFrames = frames.length > 0 ? frames : DEFAULT_FRAMES;
  const [paused, setPaused] = useState<boolean>(false);
  const [highBaud, setHighBaud] = useState<boolean>(false);

  const rootStyle = { '--k06-speed': highBaud ? '11s' : '22s' } as CSSProperties;

  return (
    <>
      <style>{LOG_CSS}</style>
      <section
        className={`k06-log-root${className ? ` ${className}` : ''}`}
        style={rootStyle}
        data-paused={paused ? '1' : '0'}
        aria-label="串口内核日志流跑马带"
      >
        <div className="k06-log-head">
          <h3 className="k06-log-title">{streamPath}</h3>
          <div className="k06-log-ctrls">
            <button type="button" className="k06-log-btn" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? '[ RESUME ]' : '[ PAUSE ]'}
            </button>
            <button type="button" className="k06-log-btn" aria-pressed={highBaud} onClick={() => setHighBaud((b) => !b)}>
              {highBaud ? '[ BAUD: 19200 ]' : '[ BAUD: 9600 ]'}
            </button>
          </div>
        </div>

        <div className="k06-log-rail" aria-hidden="true">
          ================================================================================
        </div>

        <div className="k06-log-lane" tabIndex={0} aria-label="串口日志流跑马灯">
          <div className="k06-log-track">
            <ul className="k06-log-list">
              {safeFrames.map((f) => (
                <li key={f.id} className="k06-log-frame">
                  <span className="k06-log-ts">{f.timestamp}</span>
                  <span className={f.amber ? 'k06-log-amber' : 'k06-log-ok'}>{f.tag}</span>
                  <span>{f.body}</span>
                </li>
              ))}
            </ul>
            <ul className="k06-log-list" aria-hidden="true">
              {safeFrames.map((f) => (
                <li key={`c-${f.id}`} className="k06-log-frame">
                  <span className="k06-log-ts">{f.timestamp}</span>
                  <span className={f.amber ? 'k06-log-amber' : 'k06-log-ok'}>{f.tag}</span>
                  <span>{f.body}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="k06-log-rail" aria-hidden="true">
          ================================================================================
        </div>
      </section>
    </>
  );
}

export default MarqueeWall;
