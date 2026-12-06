import { useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  audioLabel?: string;
  onBookTour?: (passNumber: number) => void;
  onCollectionToggle?: (collected: boolean) => void;
  onAudioToggle?: (playing: boolean) => void;
  className?: string;
}

const STYLES = `
.k10-act-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 16px;
  background-color: var(--k10-bg, #f2ede4);
  background-image: repeating-linear-gradient(
      180deg,
      rgba(124, 99, 75, 0.032) 0px,
      rgba(124, 99, 75, 0.032) 1px,
      transparent 1px,
      transparent 7px
    ),
    radial-gradient(rgba(92, 85, 76, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 16px 16px;
  color: var(--k10-text, #262320);
  font-family: var(--k10-font-sans, 'Optima', 'Avenir Next', 'PingFang SC', sans-serif);
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: var(--k10-radius, 10px);
  box-shadow: var(--k10-shadow, 0 16px 36px rgba(38, 35, 32, 0.12), 0 2px 5px rgba(38, 35, 32, 0.07)),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k10-act-root,
.k10-act-root *,
.k10-act-root *::before,
.k10-act-root *::after {
  box-sizing: border-box;
}
.k10-act-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 13px;
}
.k10-act-placard {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--k10-accent, #7c634b);
  text-transform: uppercase;
}
.k10-act-hall {
  font-size: 11px;
  color: var(--k10-muted, #5c554c);
}
.k10-act-plinth {
  padding: 12px;
  border-radius: 8px;
  background-color: var(--k10-surface, #eae3d6);
  border: 1px solid var(--k10-border, #d5ccbe);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), inset 0 -1px 0 rgba(38, 35, 32, 0.06);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k10-act-primary {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  border: 1px solid var(--k10-accent-deep, #5e4936);
  border-radius: 999px;
  background-color: var(--k10-accent, #7c634b);
  color: #f8f5ef;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  box-shadow: 0 6px 16px rgba(94, 73, 54, 0.24), inset 0 1px 0 rgba(255, 248, 236, 0.32);
  transition: transform 0.18s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-act-primary::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle 66px at var(--k10-act-lx, 50%) var(--k10-act-ly, 50%), rgba(255, 244, 224, 0.36), transparent 72%);
  opacity: 0;
  transition: opacity 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
  pointer-events: none;
  z-index: 0;
}
.k10-act-primary:hover::before {
  opacity: 1;
}
.k10-act-primary:hover {
  background-color: var(--k10-accent-deep, #5e4936);
}
.k10-act-primary:active {
  transform: translateY(1px);
}
.k10-act-ring {
  position: absolute;
  inset: 2px;
  border-radius: 999px;
  border: 1.5px solid rgba(248, 245, 239, 0.72);
  opacity: 0;
  pointer-events: none;
  z-index: 1;
}
.k10-act-ring[data-bloom='1'] {
  animation: k10-act-bloom 0.55s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)) forwards;
}
@keyframes k10-act-bloom {
  0% { opacity: 0.9; transform: scale(0.92); }
  100% { opacity: 0; transform: scale(1.06); }
}
.k10-act-ptxt {
  position: relative;
  z-index: 2;
}
.k10-act-slab {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 15px;
  border: 1px solid var(--k10-border, #d5ccbe);
  border-radius: 8px;
  background-color: var(--k10-plinth, #f8f5ef);
  color: var(--k10-text, #262320);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(38, 35, 32, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transition: border-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    background-color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    color 0.24s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1)),
    transform 0.16s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-act-slab:hover {
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
}
.k10-act-slab[aria-pressed='true'] {
  background-color: var(--k10-accent-soft, rgba(124, 99, 75, 0.11));
  border-color: var(--k10-accent, #7c634b);
  color: var(--k10-accent-deep, #5e4936);
}
.k10-act-slab:active {
  transform: translateY(1px);
}
.k10-act-chip {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  background-color: var(--k10-trough, #e0d7c7);
  color: var(--k10-accent-deep, #5e4936);
}
.k10-act-audio {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 10px;
  border: 0;
  background: transparent;
  color: var(--k10-text, #262320);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.k10-act-audio::after {
  content: '';
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 4px;
  height: 1.5px;
  background-color: var(--k10-accent, #7c634b);
  transform: scaleX(0.25);
  transform-origin: left center;
  transition: transform 0.3s var(--k10-ease, cubic-bezier(0.25, 0.9, 0.3, 1));
}
.k10-act-audio:hover::after,
.k10-act-audio[aria-pressed='true']::after {
  transform: scaleX(1);
}
.k10-act-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
}
.k10-act-bar {
  width: 2px;
  height: 5px;
  border-radius: 1px;
  background-color: var(--k10-accent, #7c634b);
}
.k10-act-bar:nth-child(2) { height: 9px; }
.k10-act-bar:nth-child(3) { height: 6px; }
.k10-act-audio[aria-pressed='true'] .k10-act-bar {
  animation: k10-act-wave 0.9s ease-in-out infinite alternate;
}
.k10-act-audio[aria-pressed='true'] .k10-act-bar:nth-child(2) { animation-delay: 0.2s; }
.k10-act-audio[aria-pressed='true'] .k10-act-bar:nth-child(3) { animation-delay: 0.4s; }
@keyframes k10-act-wave {
  from { transform: scaleY(0.45); }
  to { transform: scaleY(1.25); }
}
.k10-act-readout {
  margin-top: 11px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: var(--k10-muted, #5c554c);
}
.k10-act-msg {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k10-act-code {
  font-family: var(--k10-font-mono, monospace);
  font-size: 10px;
  color: var(--k10-accent, #7c634b);
  flex-shrink: 0;
}
.k10-act-root :focus-visible {
  outline: 2px solid var(--k10-accent, #7c634b);
  outline-offset: 2px;
}
@container (max-width: 390px) {
  .k10-act-plinth { padding: 10px; gap: 8px; }
  .k10-act-primary, .k10-act-slab { padding: 9px 13px; font-size: 12px; }
}
@media (max-width: 440px) {
  .k10-act-root { padding: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k10-act-root,
  .k10-act-root *,
  .k10-act-root *::before,
  .k10-act-root *::after {
    transition-duration: 0s !important;
    transition-delay: 0s !important;
    animation-duration: 0s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
  }
}
`;

export function ActionButtons({
  primaryLabel = '预约特展导览',
  secondaryLabel = '加入藏品清单',
  audioLabel = '语音导览 03:40',
  onBookTour,
  onCollectionToggle,
  onAudioToggle,
  className,
}: ActionButtonsProps) {
  const [passNum, setPassNum] = useState(0);
  const [bloomTick, setBloomTick] = useState(0);
  const [collected, setCollected] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });
  const [message, setMessage] = useState('移动指针体验天窗追光古铜质感');

  const handlePointerMove = (ev: PointerEvent<HTMLButtonElement>) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setLightPos({
      x: Number((((ev.clientX - rect.left) / rect.width) * 100).toFixed(1)),
      y: Number((((ev.clientY - rect.top) / rect.height) * 100).toFixed(1)),
    });
  };

  const handleBook = () => {
    const next = passNum + 1;
    setPassNum(next);
    setBloomTick((t) => t + 1);
    setMessage('已登记今日 14:30 北翼洞石穹廊专场席位');
    onBookTour?.(next);
  };

  const handleCollect = () => {
    const next = !collected;
    setCollected(next);
    setMessage(next ? '《静默穹顶 No. 4》已收录至个人藏品清单' : '已从个人藏品清单移除该石作条目');
    onCollectionToggle?.(next);
  };

  const handleAudio = () => {
    const next = !playing;
    setPlaying(next);
    setMessage(next ? '正在播放策展人解说：罗马蒂沃利洞石的层理与天光' : '已暂停展厅语音导览');
    onAudioToggle?.(next);
  };

  const primaryStyle = {
    '--k10-act-lx': `${lightPos.x}%`,
    '--k10-act-ly': `${lightPos.y}%`,
  } as CSSProperties;

  return (
    <div className={className ? `k10-act-root ${className}` : 'k10-act-root'}>
      <style>{STYLES}</style>
      <div className="k10-act-header">
        <span className="k10-act-placard">LITHOS PLINTH · INTERACTION</span>
        <span className="k10-act-hall">素石美术馆 · 展台控件</span>
      </div>

      <div className="k10-act-plinth">
        <button
          type="button"
          className="k10-act-primary"
          style={primaryStyle}
          onPointerMove={handlePointerMove}
          onClick={handleBook}
        >
          <span
            key={bloomTick}
            className="k10-act-ring"
            data-bloom={bloomTick > 0 ? '1' : undefined}
            aria-hidden="true"
          />
          <span className="k10-act-ptxt">{primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k10-act-slab"
          aria-pressed={collected}
          onClick={handleCollect}
        >
          <span>{collected ? '已入藏品清单' : secondaryLabel}</span>
          <span className="k10-act-chip">{collected ? '03' : '02'}</span>
        </button>

        <button
          type="button"
          className="k10-act-audio"
          aria-pressed={playing}
          onClick={handleAudio}
        >
          <span className="k10-act-bars" aria-hidden="true">
            <span className="k10-act-bar" />
            <span className="k10-act-bar" />
            <span className="k10-act-bar" />
          </span>
          <span>{playing ? '导览播讲中 · 03:40' : audioLabel}</span>
        </button>
      </div>

      <div className="k10-act-readout" aria-live="polite">
        <span className="k10-act-msg">{message}</span>
        <span className="k10-act-code">
          PASS #{passNum < 10 ? `0${passNum}` : String(passNum)}
        </span>
      </div>
    </div>
  );
}

export default ActionButtons;
