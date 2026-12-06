import { useCallback, useEffect, useId, useReducer, useRef, useState } from 'react';

type BiasProfileKey = 'soft' | 'gold' | 'drive';
type SlipTone = 'warm' | 'peak' | 'lock';

interface BiasProfile {
  readonly key: BiasProfileKey;
  readonly label: string;
  readonly ma: number;
  readonly baseDb: number;
}

interface StudioSlip {
  readonly id: number;
  readonly tone: SlipTone;
  readonly badge: string;
  readonly copy: string;
}

interface CalibrationState {
  readonly biasKey: BiasProfileKey;
  readonly riaa: boolean;
  readonly subsonic: boolean;
  readonly calCount: number;
}

type CalibrationAction =
  | { readonly type: 'SET_BIAS'; readonly key: BiasProfileKey }
  | { readonly type: 'TOGGLE_RIAA' }
  | { readonly type: 'TOGGLE_SUBSONIC' }
  | { readonly type: 'COMMIT' };

export interface DrawerToastBadgeProps {
  className?: string;
  onSavePreset?: (count: number) => void;
}

const DEFAULT_BIAS_PROFILE: BiasProfile = {
  key: 'gold',
  label: '62mA 标',
  ma: 62,
  baseDb: 18,
};

const BIAS_TABLE: readonly BiasProfile[] = [
  { key: 'soft', label: '55mA 柔', ma: 55, baseDb: 14 },
  DEFAULT_BIAS_PROFILE,
  { key: 'drive', label: '70mA 强', ma: 70, baseDb: 22 },
];

const INITIAL_CAL_STATE: CalibrationState = {
  biasKey: 'gold',
  riaa: true,
  subsonic: false,
  calCount: 0,
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function calibrationReducer(state: CalibrationState, action: CalibrationAction): CalibrationState {
  switch (action.type) {
    case 'SET_BIAS':
      return { ...state, biasKey: action.key };
    case 'TOGGLE_RIAA':
      return { ...state, riaa: !state.riaa };
    case 'TOGGLE_SUBSONIC':
      return { ...state, subsonic: !state.subsonic };
    case 'COMMIT':
      return { ...state, calCount: state.calCount + 1 };
    default:
      return state;
  }
}

function padTwo(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

const STYLES = `
.k22-hi-cabinet,
.k22-hi-cabinet *,
.k22-hi-cabinet *::before,
.k22-hi-cabinet *::after { box-sizing: border-box; }
@keyframes k22-hi-filament {
  0%, 100% { opacity: 1; filter: drop-shadow(0 0 4px rgba(245, 158, 11, 0.72)); }
  50% { opacity: 0.62; filter: drop-shadow(0 0 1px rgba(245, 158, 11, 0.28)); }
}
@keyframes k22-hi-slip-enter {
  from { opacity: 0; transform: translate3d(14px, 0, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes k22-hi-decay {
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
}
.k22-hi-cabinet {
  position: relative;
  width: 100%;
  max-width: 532px;
  min-height: 334px;
  margin: 0 auto;
  padding: 12px 14px 14px;
  background-color: var(--k22-bg, #1d140f);
  background-image:
    radial-gradient(circle 2.5px at 8px 8px, rgba(212, 168, 83, 0.45) 0, rgba(212, 168, 83, 0.45) 1.6px, transparent 2.2px),
    radial-gradient(circle 2.5px at calc(100% - 8px) 8px, rgba(212, 168, 83, 0.45) 0, rgba(212, 168, 83, 0.45) 1.6px, transparent 2.2px),
    radial-gradient(circle 2.5px at 8px calc(100% - 8px), rgba(212, 168, 83, 0.45) 0, rgba(212, 168, 83, 0.45) 1.6px, transparent 2.2px),
    radial-gradient(circle 2.5px at calc(100% - 8px) calc(100% - 8px), rgba(212, 168, 83, 0.45) 0, rgba(212, 168, 83, 0.45) 1.6px, transparent 2.2px),
    repeating-linear-gradient(90deg, rgba(212, 168, 83, 0.032) 0, rgba(212, 168, 83, 0.032) 2px, transparent 2px, transparent 13px),
    linear-gradient(168deg, #302118 0%, #1d140f 58%, #130c08 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-radius: var(--k22-radius, 10px);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-sans, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', system-ui, sans-serif);
  box-shadow: 0 18px 38px rgba(8, 4, 2, 0.58), inset 0 1px 0 rgba(239, 208, 141, 0.14);
  overflow: hidden;
  overflow: clip;
  contain: layout paint;
}
.k22-hi-cabinet button:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 2px; }
.k22-hi-stage { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 9px; }
.k22-hi-rail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 5px 9px;
  border-radius: 7px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.48);
}
.k22-hi-lamp-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  letter-spacing: 0.03em;
  white-space: nowrap;
  min-width: 0;
}
.k22-hi-tube-svg { width: 18px; height: 18px; flex-shrink: 0; }
.k22-hi-tube-glow { animation: k22-hi-filament 2.4s ease-in-out infinite; }
.k22-hi-load-badge {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 5px;
  background: linear-gradient(180deg, rgba(212, 168, 83, 0.16), rgba(21, 14, 10, 0.88));
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36));
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  color: var(--k22-text, #f5ecdf);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}
.k22-hi-deck {
  padding: 10px 11px;
  border-radius: 8px;
  background: linear-gradient(175deg, rgba(52, 36, 27, 0.72) 0%, rgba(21, 14, 10, 0.88) 100%);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.32));
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.k22-hi-deck-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.k22-hi-deck-title {
  margin: 0;
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 700;
  color: var(--k22-text, #f5ecdf);
  letter-spacing: 0.02em;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k22-hi-log-badge {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  color: var(--k22-accent-bright, #efd08d);
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(212, 168, 83, 0.12);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}
.k22-hi-open-btn {
  appearance: none;
  width: 100%;
  padding: 8px 11px;
  border-radius: 6px;
  border: 1px solid #f5dfa6;
  background: linear-gradient(180deg, #f1d89b 0%, #d4a64a 54%, #b1822d 100%);
  color: #191008;
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(8, 4, 2, 0.42), inset 0 1px 0 rgba(255, 248, 224, 0.7);
  transition: transform 140ms var(--k22-ease, cubic-bezier(0.25, 0.9, 0.3, 1)), filter 140ms ease;
}
.k22-hi-open-btn:hover { filter: brightness(1.05); }
.k22-hi-open-btn:active { transform: translateY(1px); }
.k22-hi-open-left { display: inline-flex; align-items: center; gap: 7px; min-width: 0; }
.k22-hi-open-tag {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(25, 16, 8, 0.16);
  letter-spacing: 0.06em;
  flex-shrink: 0;
}
.k22-hi-slip-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
.k22-hi-emit-btn {
  appearance: none;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.36));
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text, #f5ecdf);
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: border-color 150ms ease, background-color 150ms ease, transform 140ms ease;
}
.k22-hi-emit-btn:hover {
  border-color: var(--k22-accent-bright, #efd08d);
  background: var(--k22-surface-hi, #34241b);
}
.k22-hi-emit-btn:active { transform: translateY(1px); }
.k22-hi-emit-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.k22-hi-emit-dot-warm { background: var(--k22-accent, #d4a853); box-shadow: 0 0 6px rgba(212, 168, 83, 0.55); }
.k22-hi-emit-dot-peak { background: var(--k22-amber, #f59e0b); box-shadow: 0 0 6px rgba(245, 158, 11, 0.65); }
.k22-hi-bay-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 4px 2px 0;
  border-top: 1px dashed var(--k22-border-soft, rgba(212, 168, 83, 0.22));
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9.5px;
  letter-spacing: 0.08em;
  color: var(--k22-text-muted, #c2ab8f);
}
.k22-hi-scrim {
  position: absolute;
  inset: 0;
  z-index: 16;
  background: rgba(11, 7, 4, 0.66);
  opacity: 0;
  transition: opacity 220ms ease;
}
.k22-hi-cabinet.k22-hi-open .k22-hi-scrim { opacity: 1; }
.k22-hi-sheet-clip {
  position: absolute;
  inset: 0;
  z-index: 22;
  overflow: hidden;
  pointer-events: none;
}
.k22-hi-sheet {
  pointer-events: auto;
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: min(268px, 84%);
  padding: 10px 12px 10px 11px;
  background: linear-gradient(178deg, #2a1d15 0%, #170f0b 65%, #120b08 100%);
  border-right: 1.5px solid var(--k22-accent, #d4a853);
  box-shadow: 12px 0 28px rgba(4, 2, 1, 0.72);
  display: flex;
  flex-direction: column;
  gap: 7px;
  transform: translate3d(-100%, 0, 0);
  transition: transform 260ms var(--k22-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k22-hi-sheet::after {
  content: '';
  position: absolute;
  top: 44%;
  right: -3px;
  width: 3px;
  height: 44px;
  transform: translateY(-50%);
  border-radius: 0 2px 2px 0;
  background: linear-gradient(180deg, #f1d89b 0%, #d4a64a 55%, #b1822d 100%);
  pointer-events: none;
}
.k22-hi-cabinet.k22-hi-open .k22-hi-sheet { transform: translate3d(0, 0, 0); }
.k22-hi-sheet[hidden],
.k22-hi-scrim[hidden] {
  display: none;
}
.k22-hi-sheet-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.k22-hi-sheet-title {
  margin: 0;
  font-family: var(--k22-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 12.5px;
  font-weight: 700;
  color: var(--k22-accent-bright, #efd08d);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k22-hi-close {
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.44));
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text, #f5ecdf);
  font-size: 14px;
  line-height: 1;
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.k22-hi-close:hover {
  border-color: var(--k22-amber, #f59e0b);
  background: var(--k22-surface-hi, #34241b);
}
.k22-hi-meter {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 4px 6px;
  border-radius: 5px;
  background: var(--k22-surface-deep, #150e0a);
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.24));
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9.5px;
  color: var(--k22-accent-bright, #efd08d);
  font-variant-numeric: tabular-nums;
  text-align: center;
}
.k22-hi-meter span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.k22-hi-bias-group { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; }
.k22-hi-bias-pill {
  appearance: none;
  padding: 5px 4px;
  border-radius: 5px;
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.34));
  background: var(--k22-surface-deep, #150e0a);
  color: var(--k22-text, #f5ecdf);
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  white-space: nowrap;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
}
.k22-hi-bias-pill:hover { border-color: var(--k22-accent-bright, #efd08d); }
.k22-hi-bias-pill[aria-pressed="true"] {
  background: linear-gradient(180deg, #f1d89b 0%, #d4a64a 54%, #b1822d 100%);
  border-color: #f5dfa6;
  color: #191008;
  font-weight: 700;
}
.k22-hi-switch-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.k22-hi-rocker {
  appearance: none;
  padding: 5px 7px;
  border-radius: 5px;
  border: 1px solid var(--k22-border-soft, rgba(212, 168, 83, 0.28));
  background: rgba(21, 14, 10, 0.92);
  color: var(--k22-text, #f5ecdf);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  transition: border-color 140ms ease;
}
.k22-hi-rocker:hover { border-color: var(--k22-accent, #d4a853); }
.k22-hi-rocker-track {
  position: relative;
  width: 24px;
  height: 13px;
  border-radius: 999px;
  background: #2e2017;
  border: 1px solid rgba(212, 168, 83, 0.36);
  flex-shrink: 0;
  transition: background-color 160ms ease, border-color 160ms ease;
}
.k22-hi-rocker-thumb {
  position: absolute;
  top: 1px;
  left: 1px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--k22-text-muted, #c2ab8f);
  transition: transform 160ms var(--k22-ease, cubic-bezier(0.25, 0.9, 0.3, 1)), background-color 160ms ease;
}
.k22-hi-rocker[aria-checked="true"] .k22-hi-rocker-track {
  background: rgba(212, 168, 83, 0.3);
  border-color: var(--k22-amber, #f59e0b);
}
.k22-hi-rocker[aria-checked="true"] .k22-hi-rocker-thumb {
  transform: translateX(11px);
  background: var(--k22-amber, #f59e0b);
}
.k22-hi-commit {
  appearance: none;
  width: 100%;
  padding: 6px 9px;
  border-radius: 6px;
  border: 1px solid #f5dfa6;
  background: linear-gradient(180deg, #f1d89b 0%, #d4a64a 54%, #b1822d 100%);
  color: #191008;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  cursor: pointer;
  transition: filter 140ms ease, transform 140ms ease;
}
.k22-hi-commit:hover { filter: brightness(1.06); }
.k22-hi-commit:active { transform: translateY(1px); }
.k22-hi-louver {
  margin-top: auto;
  padding-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  opacity: 0.72;
  pointer-events: none;
}
.k22-hi-louver-slots {
  height: 36px;
  border-radius: 4px;
  background: repeating-linear-gradient(
    180deg,
    rgba(8, 5, 3, 0.85) 0,
    rgba(8, 5, 3, 0.85) 3px,
    rgba(212, 168, 83, 0.14) 3px,
    rgba(212, 168, 83, 0.14) 4px,
    transparent 4px,
    transparent 9px
  );
  border: 1px solid rgba(212, 168, 83, 0.16);
}
.k22-hi-louver-note {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 8.5px;
  letter-spacing: 0.08em;
  color: var(--k22-text-muted, #c2ab8f);
  text-align: center;
}
.k22-hi-slips {
  position: absolute;
  right: 10px;
  bottom: 8px;
  z-index: 32;
  width: min(292px, calc(100% - 20px));
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  pointer-events: none;
}
.k22-hi-slip {
  pointer-events: auto;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 4px 8px 6px;
  border-radius: 6px;
  background: rgba(21, 14, 10, 0.96);
  border: 1px solid var(--k22-border, rgba(212, 168, 83, 0.42));
  border-right: 3px solid var(--k22-accent, #d4a853);
  box-shadow: 0 8px 18px rgba(4, 2, 1, 0.62);
  overflow: hidden;
  animation: k22-hi-slip-enter 180ms var(--k22-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k22-hi-slip[data-tone="peak"] { border-right-color: var(--k22-amber, #f59e0b); }
.k22-hi-slip[data-tone="lock"] { border-right-color: var(--k22-accent-bright, #efd08d); }
.k22-hi-slip-main { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; }
.k22-hi-slip-tag {
  font-family: var(--k22-font-mono, 'SFMono-Regular', 'Consolas', ui-monospace, monospace);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 1px 5px;
  border-radius: 3px;
  background: #2d2015;
  color: var(--k22-accent-bright, #efd08d);
  flex-shrink: 0;
}
.k22-hi-slip[data-tone="peak"] .k22-hi-slip-tag { background: #331c0b; color: #fcd34d; }
.k22-hi-slip-copy {
  font-size: 11px;
  line-height: 1.25;
  color: var(--k22-text, #f5ecdf);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.k22-hi-slip-x {
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid rgba(212, 168, 83, 0.32);
  background: transparent;
  color: var(--k22-text-muted, #c2ab8f);
  font-size: 12px;
  line-height: 1;
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
}
.k22-hi-slip-x:hover { color: var(--k22-text, #f5ecdf); border-color: var(--k22-amber, #f59e0b); }
.k22-hi-cabinet .k22-hi-slip-x:focus-visible { outline: 2px solid var(--k22-amber, #f59e0b); outline-offset: 1px; }
.k22-hi-slip-decay {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--k22-accent, #d4a853), var(--k22-amber, #f59e0b));
  transform-origin: left center;
  animation: k22-hi-decay 4600ms linear forwards;
  pointer-events: none;
}
@media (max-width: 400px) {
  .k22-hi-cabinet { min-height: 328px; padding: 10px; }
  .k22-hi-rail { padding: 4px 7px; }
  .k22-hi-lamp-badge, .k22-hi-load-badge { font-size: 9.5px; }
  .k22-hi-deck { padding: 8px 9px; gap: 7px; }
  .k22-hi-open-btn { padding: 7px 9px; font-size: 11.5px; }
  .k22-hi-emit-btn { padding: 5px 6px; font-size: 11px; }
  .k22-hi-slips { width: min(296px, calc(100% - 20px)); }
}
@media (prefers-reduced-motion: reduce) {
  .k22-hi-cabinet *,
  .k22-hi-cabinet *::before,
  .k22-hi-cabinet *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
  .k22-hi-tube-glow, .k22-hi-slip, .k22-hi-slip-decay { animation: none !important; }
  .k22-hi-sheet, .k22-hi-scrim { transition: none !important; }
}
`;

export function DrawerToastBadge({ className = '', onSavePreset }: DrawerToastBadgeProps = {}) {
  const tokenId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const sheetId = `k22-hi-sheet-${tokenId}`;
  const headingId = `k22-hi-heading-${tokenId}`;

  const [calState, dispatchCal] = useReducer(calibrationReducer, INITIAL_CAL_STATE);
  const [sheetMounted, setSheetMounted] = useState<boolean>(false);
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [slips, setSlips] = useState<readonly StudioSlip[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const sheetOpenRef = useRef<boolean>(false);
  const enterRafRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const slipIdRef = useRef<number>(0);
  const manualSeqRef = useRef<number>(0);
  const slipTimersRef = useRef<Map<number, number>>(new Map());

  const activeProfile =
    BIAS_TABLE.find((entry) => entry.key === calState.biasKey) ?? DEFAULT_BIAS_PROFILE;
  const effectiveDb =
    activeProfile.baseDb + (calState.riaa ? 2 : 0) - (calState.subsonic ? 1 : 0);
  const routeTag = calState.riaa ? 'RIAA' : '直通';
  const detailPath = `${routeTag}${calState.subsonic ? '·滤波' : ''}`;

  const syncStageLock = useCallback((locked: boolean) => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    stageEl.inert = locked;
    if (locked) {
      stageEl.setAttribute('aria-hidden', 'true');
    } else {
      stageEl.removeAttribute('aria-hidden');
    }
  }, []);

  const dismissSlip = useCallback((id: number) => {
    const handle = slipTimersRef.current.get(id);
    if (handle !== undefined) {
      window.clearTimeout(handle);
      slipTimersRef.current.delete(id);
    }
    setSlips((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const emitSlip = useCallback(
    (tone: SlipTone, badge: string, copy: string) => {
      slipIdRef.current += 1;
      const nextId = slipIdRef.current;
      const nextSlip: StudioSlip = { id: nextId, tone, badge, copy };

      setSlips((prev) => {
        const merged = [...prev, nextSlip];
        if (merged.length > 3) {
          const evicted = merged.slice(0, merged.length - 3);
          for (const oldSlip of evicted) {
            const oldHandle = slipTimersRef.current.get(oldSlip.id);
            if (oldHandle !== undefined) {
              window.clearTimeout(oldHandle);
              slipTimersRef.current.delete(oldSlip.id);
            }
          }
          return merged.slice(merged.length - 3);
        }
        return merged;
      });

      const handle = window.setTimeout(() => {
        dismissSlip(nextId);
      }, 4600);
      slipTimersRef.current.set(nextId, handle);
    },
    [dismissSlip]
  );

  const showSheet = useCallback(() => {
    if (sheetOpenRef.current) return;
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (enterRafRef.current !== null) {
      window.cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }
    const reduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    sheetOpenRef.current = true;
    syncStageLock(true);
    setSheetMounted(true);

    if (reduced) {
      setSheetOpen(true);
    } else {
      enterRafRef.current = window.requestAnimationFrame(() => {
        enterRafRef.current = null;
        void sheetRef.current?.offsetWidth;
        setSheetOpen(true);
      });
    }
  }, [syncStageLock]);

  const dismissSheet = useCallback(() => {
    if (!sheetOpenRef.current) return;
    if (enterRafRef.current !== null) {
      window.cancelAnimationFrame(enterRafRef.current);
      enterRafRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    sheetOpenRef.current = false;

    syncStageLock(false);
    const sheetEl = sheetRef.current;
    if (
      !sheetEl ||
      sheetEl.contains(document.activeElement) ||
      !document.activeElement ||
      document.activeElement === document.body
    ) {
      openBtnRef.current?.focus({ preventScroll: true });
    }
    if (sheetEl) {
      sheetEl.setAttribute('aria-hidden', 'true');
      sheetEl.inert = true;
    }
    setSheetOpen(false);

    const reduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (reduced) {
      setSheetMounted(false);
    } else {
      hideTimerRef.current = window.setTimeout(() => {
        setSheetMounted(false);
        hideTimerRef.current = null;
      }, 260);
    }
  }, [syncStageLock]);

  useEffect(() => {
    syncStageLock(sheetOpen);
    const sheetEl = sheetRef.current;
    if (!sheetEl) return;
    sheetEl.inert = !sheetOpen;
    if (sheetOpen) {
      closeBtnRef.current?.focus({ preventScroll: true });
    }
  }, [sheetOpen, sheetMounted, syncStageLock]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (evt: globalThis.KeyboardEvent) => {
      const sheetEl = sheetRef.current;
      if (!sheetEl) return;
      if (evt.key === 'Escape') {
        evt.preventDefault();
        dismissSheet();
        return;
      }
      if (evt.key !== 'Tab') return;
      const focusables = Array.from(sheetEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      if (!sheetEl.contains(document.activeElement)) {
        evt.preventDefault();
        (evt.shiftKey ? last : first).focus({ preventScroll: true });
        return;
      }
      if (evt.shiftKey && document.activeElement === first) {
        evt.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!evt.shiftKey && document.activeElement === last) {
        evt.preventDefault();
        first.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen, dismissSheet]);

  useEffect(() => {
    const timersMap = slipTimersRef.current;
    return () => {
      if (enterRafRef.current !== null) {
        window.cancelAnimationFrame(enterRafRef.current);
        enterRafRef.current = null;
      }
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      timersMap.forEach((handle) => window.clearTimeout(handle));
      timersMap.clear();
    };
  }, []);

  const handleCommitCalibration = () => {
    const nextCount = calState.calCount + 1;
    dispatchCal({ type: 'COMMIT' });
    onSavePreset?.(nextCount);
    emitSlip(
      'lock',
      'LOCK',
      `#${padTwo(nextCount)} · ${activeProfile.ma}mA +${effectiveDb}dB 偏压已锁定`
    );
  };

  const handleEmitManual = (kind: 'warm' | 'peak') => {
    manualSeqRef.current += 1;
    const seq = manualSeqRef.current;
    if (kind === 'peak') {
      const peakDb = (1.4 + (seq % 4) * 0.4).toFixed(1);
      emitSlip('peak', 'PEAK', `#${padTwo(seq)} · 瞬态峰值 +${peakDb}dB 提醒`);
    } else {
      const tempC = 54 + (seq % 5) * 2;
      emitSlip('warm', 'WARM', `#${padTwo(seq)} · 300B 胆温 ${tempC}°C 稳定`);
    }
  };

  return (
    <section
      className={`k22-hi-cabinet${sheetOpen ? ' k22-hi-open' : ''}${className ? ` ${className}` : ''}`}
      aria-label="胡桃木胆机偏压与播报控台"
    >
      <style>{STYLES}</style>

      <div ref={stageRef} className="k22-hi-stage">
        <header className="k22-hi-rail">
          <span className="k22-hi-lamp-badge">
            <svg className="k22-hi-tube-svg" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="4.5" y="2.5" width="11" height="12.5" rx="5.5" fill="#23160f" stroke="#d4a853" strokeWidth="1.2" />
              <path
                className="k22-hi-tube-glow"
                d="M8 12.2V8.2L10 6.2L12 8.2V12.2"
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M6.5 15.5H13.5M7.5 17.5V15.5M10 17.5V15.5M12.5 17.5V15.5" stroke="#efd08d" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <span>300B 灯丝就绪</span>
          </span>
          <output className="k22-hi-load-badge">
            {activeProfile.ma}mA · +{effectiveDb}dB · {routeTag}
          </output>
        </header>

        <div className="k22-hi-deck">
          <div className="k22-hi-deck-meta">
            <h3 className="k22-hi-deck-title">黑胶试听室 · 偏压播报台</h3>
            <span className="k22-hi-log-badge">已校声 {calState.calCount} 次</span>
          </div>

          <button
            ref={openBtnRef}
            type="button"
            className="k22-hi-open-btn"
            aria-expanded={sheetOpen}
            aria-controls={sheetId}
            onClick={showSheet}
          >
            <span className="k22-hi-open-left">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3 4.5H13M3 11.5H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="6.2" cy="4.5" r="2" fill="#191008" />
                <circle cx="10.2" cy="11.5" r="2" fill="#191008" />
              </svg>
              <span>拉出左侧偏压校准抽屉</span>
            </span>
            <span className="k22-hi-open-tag">BIAS ◂</span>
          </button>

          <div className="k22-hi-slip-grid">
            <button type="button" className="k22-hi-emit-btn" onClick={() => handleEmitManual('warm')}>
              <span className="k22-hi-emit-dot k22-hi-emit-dot-warm" aria-hidden="true" />
              <span>播报胆温电平</span>
            </button>
            <button type="button" className="k22-hi-emit-btn" onClick={() => handleEmitManual('peak')}>
              <span className="k22-hi-emit-dot k22-hi-emit-dot-peak" aria-hidden="true" />
              <span>触发削波预警</span>
            </button>
          </div>
        </div>

        <div className="k22-hi-bay-caption" aria-hidden="true">
          <span>KRONEN-22 MONOBLOCK</span>
          <span>STUDIO LOG · 播报接收槽</span>
        </div>
      </div>

      <div className="k22-hi-scrim" hidden={!sheetMounted} onClick={dismissSheet} />

      <div className="k22-hi-sheet-clip">
        <div
          ref={sheetRef}
          id={sheetId}
          className="k22-hi-sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          aria-hidden={!sheetOpen}
          hidden={!sheetMounted}
        >
          <div className="k22-hi-sheet-head">
            <h4 id={headingId} className="k22-hi-sheet-title">
              300B 偏压与唱放校准匣
            </h4>
            <button
              ref={closeBtnRef}
              type="button"
              className="k22-hi-close"
              aria-label="关闭偏压校准抽屉"
              onClick={dismissSheet}
            >
              ×
            </button>
          </div>

          <div className="k22-hi-meter">
            <span>偏流 {activeProfile.ma}mA</span>
            <span>增益 +{effectiveDb}dB</span>
            <span>{detailPath}</span>
          </div>

          <div className="k22-hi-bias-group" role="group" aria-label="胆管栅极偏流档位">
            {BIAS_TABLE.map((entry) => (
              <button
                key={entry.key}
                type="button"
                className="k22-hi-bias-pill"
                aria-pressed={calState.biasKey === entry.key}
                onClick={() => dispatchCal({ type: 'SET_BIAS', key: entry.key })}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="k22-hi-switch-grid">
            <button
              type="button"
              className="k22-hi-rocker"
              role="switch"
              aria-checked={calState.riaa}
              onClick={() => dispatchCal({ type: 'TOGGLE_RIAA' })}
            >
              <span>RIAA 唱放</span>
              <span className="k22-hi-rocker-track" aria-hidden="true">
                <span className="k22-hi-rocker-thumb" />
              </span>
            </button>
            <button
              type="button"
              className="k22-hi-rocker"
              role="switch"
              aria-checked={calState.subsonic}
              onClick={() => dispatchCal({ type: 'TOGGLE_SUBSONIC' })}
            >
              <span>低频滤波</span>
              <span className="k22-hi-rocker-track" aria-hidden="true">
                <span className="k22-hi-rocker-thumb" />
              </span>
            </button>
          </div>

          <button type="button" className="k22-hi-commit" onClick={handleCommitCalibration}>
            写入偏压并发送播报
          </button>

          <div className="k22-hi-louver" aria-hidden="true">
            <div className="k22-hi-louver-slots" />
            <div className="k22-hi-louver-note">KRONEN ACOUSTIC LAB · HAND-WIRED</div>
          </div>
        </div>
      </div>

      <ol className="k22-hi-slips" aria-live="polite" aria-label="试听室状态播报">
        {slips.map((slip) => (
          <li key={slip.id} className="k22-hi-slip" data-tone={slip.tone}>
            <div className="k22-hi-slip-main">
              <span className="k22-hi-slip-tag">{slip.badge}</span>
              <span className="k22-hi-slip-copy">{slip.copy}</span>
            </div>
            <button
              type="button"
              className="k22-hi-slip-x"
              aria-label="关闭状态播报"
              onClick={() => dismissSlip(slip.id)}
            >
              ×
            </button>
            <span className="k22-hi-slip-decay" aria-hidden="true" />
          </li>
        ))}
      </ol>
    </section>
  );
}

export default DrawerToastBadge;
