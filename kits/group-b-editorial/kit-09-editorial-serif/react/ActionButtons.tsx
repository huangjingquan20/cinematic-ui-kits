import { useState } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  ghostLabel?: string;
  editionLabel?: string;
  onPrimaryClick?: (count: number) => void;
  onBookmarkToggle?: (saved: boolean) => void;
  onArchiveCycle?: (issueTitle: string) => void;
  className?: string;
}

const ARCHIVE_ISSUES = [
  'NO. 08 · 极简折纸廓形特辑（已归档）',
  'NO. 07 · 威尼斯丝绸手织工坊专刊',
  'NO. 06 · 银盐时装肖像百年图鉴',
  'NO. 09 · 本期秋冬帷幕高定特刊',
];

const STYLES = `
.k09-act-root {
  color-scheme: light;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 18px 18px 15px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-sans, -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif);
  border: 1px solid var(--k09-border, #dfd7ca);
  border-radius: var(--k09-radius, 2px);
  box-shadow: var(--k09-shadow, 0 14px 34px rgba(28, 23, 20, 0.11), 0 1px 3px rgba(28, 23, 20, 0.08));
  container-type: inline-size;
  overflow: hidden;
  overflow: clip;
}
.k09-act-root,
.k09-act-root *,
.k09-act-root *::before,
.k09-act-root *::after {
  box-sizing: border-box;
}
.k09-act-masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--k09-border-ink, #1c1714);
  margin-bottom: 14px;
}
.k09-act-eyebrow {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--k09-muted, #635850);
  text-transform: uppercase;
}
.k09-act-edition {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 11.5px;
  color: var(--k09-accent, #8c1d2c);
}
.k09-act-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.k09-act-primary {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border: 1.5px solid var(--k09-accent, #8c1d2c);
  border-radius: 1px;
  background-color: var(--k09-paper, #fffdf9);
  color: var(--k09-accent, #8c1d2c);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  transition: color 0.34s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    transform 0.16s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-act-primary::before {
  content: '';
  position: absolute;
  inset: 0;
  background-color: var(--k09-accent, #8c1d2c);
  transform: scaleY(0);
  transform-origin: bottom;
  transition: transform 0.36s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
  z-index: -1;
}
.k09-act-primary:hover,
.k09-act-primary:focus-visible {
  color: #faf8f5;
}
.k09-act-primary:hover::before,
.k09-act-primary:focus-visible::before {
  transform: scaleY(1);
}
.k09-act-primary:active {
  transform: translateY(1px);
}
.k09-act-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 20%, rgba(250, 248, 245, 0.36) 50%, transparent 80%);
  transform: translateX(-110%);
  pointer-events: none;
  z-index: 1;
}
.k09-act-sheen[data-pulse='1'] {
  animation: k09-act-sweep 0.56s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)) forwards;
}
@keyframes k09-act-sweep {
  0% { transform: translateX(-110%); opacity: 0.9; }
  100% { transform: translateX(115%); opacity: 0; }
}
.k09-act-label {
  position: relative;
  z-index: 2;
}
.k09-act-secondary {
  appearance: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 16px;
  border: 1px solid var(--k09-border-ink, #1c1714);
  box-shadow: inset 0 0 0 2px var(--k09-bg, #faf8f5), inset 0 0 0 3px var(--k09-border, #dfd7ca);
  border-radius: 1px;
  background-color: var(--k09-bg, #faf8f5);
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-size: 13px;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    transform 0.16s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-act-secondary:hover {
  background-color: var(--k09-surface, #f3eee6);
  border-color: var(--k09-accent, #8c1d2c);
  color: var(--k09-accent, #8c1d2c);
}
.k09-act-secondary[aria-pressed='true'] {
  background-color: var(--k09-accent-soft, rgba(140, 29, 44, 0.09));
  border-color: var(--k09-accent, #8c1d2c);
  color: var(--k09-accent, #8c1d2c);
}
.k09-act-secondary:active {
  transform: translateY(1px);
}
.k09-act-ribbon {
  width: 11px;
  height: 14px;
  flex-shrink: 0;
  transition: transform 0.28s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-act-secondary[aria-pressed='true'] .k09-act-ribbon {
  transform: translateY(1px) scale(1.06);
}
.k09-act-ghost {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 10px;
  border: 0;
  border-bottom: 1px solid transparent;
  background: transparent;
  color: var(--k09-text, #1c1714);
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  font-style: italic;
  font-size: 13px;
  cursor: pointer;
  transition: color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    border-color 0.24s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-act-ghost:hover {
  color: var(--k09-accent, #8c1d2c);
  border-bottom-color: var(--k09-accent, #8c1d2c);
}
.k09-act-dash {
  display: inline-block;
  width: 14px;
  height: 1.5px;
  background-color: currentColor;
  transform-origin: left center;
  transition: transform 0.32s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-act-arrow {
  display: inline-block;
  font-style: normal;
  font-size: 12px;
  transition: transform 0.32s var(--k09-ease, cubic-bezier(0.22, 1, 0.36, 1));
}
.k09-act-ghost:hover .k09-act-dash {
  transform: scaleX(1.65);
}
.k09-act-ghost:hover .k09-act-arrow {
  transform: translateX(7px);
}
.k09-act-status {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--k09-border, #dfd7ca);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 11.5px;
  color: var(--k09-muted, #635850);
}
.k09-act-statmsg {
  font-family: var(--k09-font-serif, 'Georgia', 'Songti SC', serif);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.k09-act-count {
  font-family: var(--k09-font-mono, monospace);
  font-size: 10.5px;
  color: var(--k09-accent, #8c1d2c);
  flex-shrink: 0;
}
.k09-act-root :focus-visible {
  outline: 2px solid var(--k09-accent, #8c1d2c);
  outline-offset: 2px;
}
@container (max-width: 390px) {
  .k09-act-primary, .k09-act-secondary { padding: 9px 13px; font-size: 12.5px; }
  .k09-act-ghost { font-size: 12.5px; padding: 8px 6px; }
}
@media (max-width: 440px) {
  .k09-act-root { padding: 14px 12px 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .k09-act-root,
  .k09-act-root *,
  .k09-act-root *::before,
  .k09-act-root *::after {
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
  primaryLabel = '阅读特刊全文',
  secondaryLabel = '收藏剪报',
  ghostLabel = '浏览往期目录',
  editionLabel = 'Vol. IX · Autumn',
  onPrimaryClick,
  onBookmarkToggle,
  onArchiveCycle,
  className,
}: ActionButtonsProps) {
  const [reads, setReads] = useState(0);
  const [pulseTick, setPulseTick] = useState(0);
  const [saved, setSaved] = useState(false);
  const [archiveIdx, setArchiveIdx] = useState(0);
  const [message, setMessage] = useState('就绪 · 选择上方动作体验铅印油墨反馈');

  const handleRead = () => {
    const next = reads + 1;
    setReads(next);
    setPulseTick((t) => t + 1);
    setMessage(`已展开《NO. 09 帷幕志》第 ${next} 节精排版正文`);
    onPrimaryClick?.(next);
  };

  const handleSave = () => {
    const next = !saved;
    setSaved(next);
    setMessage(next ? '已收入个人丝绒剪报夹（支持离线编目）' : '已从个人剪报夹移出本期条目');
    onBookmarkToggle?.(next);
  };

  const handleArchive = () => {
    const title = ARCHIVE_ISSUES[archiveIdx % ARCHIVE_ISSUES.length] ?? ARCHIVE_ISSUES[0]!;
    setArchiveIdx((i) => i + 1);
    setMessage(`往期索引 · ${title}`);
    onArchiveCycle?.(title);
  };

  return (
    <div className={className ? `k09-act-root ${className}` : 'k09-act-root'}>
      <style>{STYLES}</style>
      <div className="k09-act-masthead">
        <span className="k09-act-eyebrow">ACTION SPECIMEN · LETTERPRESS</span>
        <span className="k09-act-edition">{editionLabel}</span>
      </div>

      <div className="k09-act-group">
        <button type="button" className="k09-act-primary" onClick={handleRead}>
          <span
            key={pulseTick}
            className="k09-act-sheen"
            data-pulse={pulseTick > 0 ? '1' : undefined}
            aria-hidden="true"
          />
          <span className="k09-act-label">{primaryLabel}</span>
        </button>

        <button
          type="button"
          className="k09-act-secondary"
          aria-pressed={saved}
          onClick={handleSave}
        >
          <svg className="k09-act-ribbon" viewBox="0 0 12 16" fill="none" aria-hidden="true">
            <path
              d="M1.5 1.5H10.5V14.2L6 10.6L1.5 14.2V1.5Z"
              stroke="currentColor"
              strokeWidth="1.3"
              fill={saved ? 'currentColor' : 'none'}
            />
          </svg>
          <span>{saved ? '已收入剪报' : secondaryLabel}</span>
        </button>

        <button type="button" className="k09-act-ghost" onClick={handleArchive}>
          <span>{ghostLabel}</span>
          <span className="k09-act-dash" aria-hidden="true" />
          <span className="k09-act-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>

      <div className="k09-act-status" aria-live="polite">
        <span className="k09-act-statmsg">{message}</span>
        <span className="k09-act-count">
          READS {reads < 10 ? `0${reads}` : String(reads)}
        </span>
      </div>
    </div>
  );
}

export default ActionButtons;
