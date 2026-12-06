import { useState } from 'react';

export type KernelCommandKind = 'boot' | 'dump' | 'halt';

export interface ActionButtonsProps {
  deckLabel?: string;
  baudLabel?: string;
  className?: string;
  onExecute?: (command: KernelCommandKind, pid: number) => void;
}

const DECK_CSS = `
.k06-cmd-root {
  color-scheme: dark;
  width: 100%;
  max-width: 540px;
  min-width: 0;
  margin: 0 auto;
  padding: 14px;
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
  box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.68), 0 12px 26px -14px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  overflow: clip;
}
.k06-cmd-root, .k06-cmd-root *, .k06-cmd-root *::before, .k06-cmd-root *::after { box-sizing: border-box; }
.k06-cmd-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; font-size: 11px; color: var(--k06-muted, #7ec989); }
.k06-cmd-tag { color: var(--k06-accent, #39ff14); font-weight: 700; }
.k06-cmd-keys { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 12px; }
.k06-cmd-key {
  appearance: none;
  border: 1px solid var(--k06-phosphor-dim, #1db954);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-text, #dcfce2);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  padding: 8px 12px;
  border-radius: 2px;
  cursor: pointer;
  box-shadow: 0 3px 0 #19381d;
  transition: transform 80ms linear, box-shadow 80ms linear, background-color 120ms linear, color 120ms linear;
}
.k06-cmd-key:hover { background: #163019; border-color: var(--k06-accent, #39ff14); }
.k06-cmd-key:active { transform: translateY(2px); box-shadow: 0 1px 0 #19381d; }
.k06-cmd-key-boot { background: var(--k06-accent, #39ff14); color: var(--k06-bg, #050a05); border-color: var(--k06-accent, #39ff14); box-shadow: 0 3px 0 #155c1e; }
.k06-cmd-key-boot:hover { background: #6aff4d; color: var(--k06-bg, #050a05); }
.k06-cmd-key-halt { border-color: var(--k06-danger, #ff4d4d); color: var(--k06-danger, #ff4d4d); box-shadow: 0 3px 0 #4d1919; }
.k06-cmd-key-halt:hover { background: rgba(255, 77, 77, 0.14); border-color: var(--k06-danger, #ff4d4d); }
.k06-cmd-dips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 9px;
  background: var(--k06-bg, #050a05);
  border: 1px solid var(--k06-border, #19381d);
  margin-bottom: 10px;
}
.k06-cmd-dip {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--k06-border, #19381d);
  background: var(--k06-surface-2, #102112);
  color: var(--k06-muted, #7ec989);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 700;
  padding: 5px 9px;
  border-radius: 0;
  cursor: pointer;
}
.k06-cmd-dip[aria-checked="true"] { border-color: var(--k06-accent, #39ff14); color: var(--k06-text, #dcfce2); }
.k06-cmd-pip { width: 8px; height: 8px; display: inline-block; background: #1a331d; border: 1px solid var(--k06-border, #19381d); }
.k06-cmd-dip[aria-checked="true"] .k06-cmd-pip { background: var(--k06-accent, #39ff14); box-shadow: 0 0 8px var(--k06-accent, #39ff14); }
.k06-cmd-dip[data-amber="1"][aria-checked="true"] { border-color: var(--k06-accent-alt, #ffb000); }
.k06-cmd-dip[data-amber="1"][aria-checked="true"] .k06-cmd-pip { background: var(--k06-accent-alt, #ffb000); box-shadow: 0 0 8px var(--k06-accent-alt, #ffb000); }
.k06-cmd-stdout {
  padding: 8px 10px;
  background: var(--k06-bg, #050a05);
  border-left: 3px solid var(--k06-accent, #39ff14);
  border-top: 1px solid var(--k06-border, #19381d);
  border-right: 1px solid var(--k06-border, #19381d);
  border-bottom: 1px solid var(--k06-border, #19381d);
  font-size: 11px;
  color: var(--k06-text, #dcfce2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.k06-cmd-key:focus-visible, .k06-cmd-dip:focus-visible { outline: 2px solid var(--k06-accent-alt, #ffb000); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .k06-cmd-root, .k06-cmd-root *, .k06-cmd-root *::before, .k06-cmd-root *::after {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export function ActionButtons({
  deckLabel = 'KERN-84 // KEYCAP DECK',
  baudLabel = 'RS-232 9600 8N1',
  className = '',
  onExecute
}: ActionButtonsProps) {
  const [pid, setPid] = useState<number>(1041);
  const [verbose, setVerbose] = useState<boolean>(true);
  const [parity, setParity] = useState<boolean>(false);
  const [stdout, setStdout] = useState<string>('> [OK] READY tty06 pid=1001 flags=VERBOSE');

  const formatFlags = (v: boolean, p: boolean): string => {
    const tokens: string[] = [];
    if (v) tokens.push('VERBOSE');
    if (p) tokens.push('PARITY_EVEN');
    return tokens.length > 0 ? tokens.join('|') : 'QUIET';
  };

  const runCommand = (kind: KernelCommandKind) => {
    const nextPid = pid + 1;
    setPid(nextPid);
    const flags = formatFlags(verbose, parity);
    if (kind === 'dump') {
      setStdout(`> [HEX] 0x04A0: 56 54 39 30 36 00 FF 14 pid=${nextPid}`);
    } else if (kind === 'halt') {
      setStdout(`> [WARN] HALT_IRQ masked on line #07 pid=${nextPid} [${flags}]`);
    } else {
      setStdout(`> [OK] EXEC_BOOT pid=${nextPid} exit=0 (4ms) [${flags}]`);
    }
    onExecute?.(kind, nextPid);
  };

  return (
    <>
      <style>{DECK_CSS}</style>
      <section className={`k06-cmd-root${className ? ` ${className}` : ''}`} aria-label="机械键轴终端指令组">
        <div className="k06-cmd-bar">
          <span className="k06-cmd-tag">{deckLabel}</span>
          <span>{baudLabel}</span>
        </div>

        <div className="k06-cmd-keys">
          <button type="button" className="k06-cmd-key k06-cmd-key-boot" onClick={() => runCommand('boot')}>
            [ &gt; EXEC_BOOT ]
          </button>
          <button type="button" className="k06-cmd-key" onClick={() => runCommand('dump')}>
            [ # DUMP_HEX ]
          </button>
          <button type="button" className="k06-cmd-key k06-cmd-key-halt" onClick={() => runCommand('halt')}>
            [ ! HALT_IRQ ]
          </button>
        </div>

        <div className="k06-cmd-dips" role="group" aria-label="硬件 DIP 拨码开关">
          <button
            type="button"
            className="k06-cmd-dip"
            role="switch"
            aria-checked={verbose}
            onClick={() => {
              const next = !verbose;
              setVerbose(next);
              setStdout(`> [DIP] bus_flags=${formatFlags(next, parity)} applied`);
            }}
          >
            <span className="k06-cmd-pip" aria-hidden="true" />
            <span>SW1:VERBOSE</span>
          </button>

          <button
            type="button"
            className="k06-cmd-dip"
            role="switch"
            aria-checked={parity}
            data-amber="1"
            onClick={() => {
              const next = !parity;
              setParity(next);
              setStdout(`> [DIP] bus_flags=${formatFlags(verbose, next)} applied`);
            }}
          >
            <span className="k06-cmd-pip" aria-hidden="true" />
            <span>SW2:PARITY</span>
          </button>
        </div>

        <div className="k06-cmd-stdout" aria-live="polite">
          {stdout}
        </div>
      </section>
    </>
  );
}

export default ActionButtons;
