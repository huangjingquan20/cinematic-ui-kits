import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';

export interface ActionButtonsProps {
  primaryLabel?: string;
  secondaryLabel?: string;
  ghostLabel?: string;
  onAction?: (action: string) => void;
  className?: string;
}

interface RippleWave {
  id: number;
  x: number;
  y: number;
}

const STYLES = `
.k01-root[data-k01-r-buttons],
.k01-root[data-k01-r-buttons] *,
.k01-root[data-k01-r-buttons] *::before,
.k01-root[data-k01-r-buttons] *::after {
  box-sizing: border-box;
}
.k01-root[data-k01-r-buttons] {
  --k01-accent: #22d3ee;
  --k01-accent-alt: #a855f7;
  --k01-text: #f1f5f9;
  --k01-muted: #94a3b8;
  --k01-font-sans: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif;
  --k01-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --k01-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --k01-ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  font-family: var(--k01-font-sans);
  color: var(--k01-text);
  width: 100%;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
}
.k01-btn-deck {
  width: 100%;
  max-width: 520px;
  padding: 20px 18px 16px;
  border-radius: 20px;
  border: 1px solid rgba(34, 211, 238, 0.28);
  background:
    radial-gradient(240px circle at 15% 0%, rgba(34, 211, 238, 0.14), transparent 62%),
    radial-gradient(240px circle at 90% 100%, rgba(168, 85, 247, 0.16), transparent 62%),
    linear-gradient(rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.04) 1px, transparent 1px),
    linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(7, 11, 20, 0.99));
  background-size: auto, auto, 24px 24px, 24px 24px, auto;
  box-shadow: 0 18px 42px rgba(2, 6, 23, 0.65);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.k01-btn-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--k01-font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--k01-muted);
}
.k01-btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.k01-btn-beam {
  position: relative;
  appearance: none;
  border: 0;
  padding: 11px 20px;
  border-radius: 12px;
  background: transparent;
  color: #ffffff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  isolation: isolate;
  box-shadow: 0 8px 24px rgba(34, 211, 238, 0.22);
  transition: transform 0.22s var(--k01-ease-spring), box-shadow 0.24s ease;
}
.k01-btn-beam::before {
  content: "";
  position: absolute;
  inset: -120%;
  background: conic-gradient(from 0deg, transparent 0deg, #22d3ee 75deg, #a855f7 150deg, transparent 225deg, #22d3ee 310deg, transparent 360deg);
  animation: k01-btn-spin 3.4s linear infinite;
  z-index: -2;
}
.k01-btn-beam::after {
  content: "";
  position: absolute;
  inset: 1.5px;
  border-radius: 10.5px;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.94), rgba(14, 30, 56, 0.96));
  z-index: -1;
  transition: background 0.22s ease;
}
.k01-btn-beam--done::after {
  background: linear-gradient(135deg, rgba(6, 78, 59, 0.92), rgba(15, 23, 42, 0.96));
}
.k01-btn-beam:hover {
  transform: translateY(-1px);
  box-shadow: 0 12px 30px rgba(34, 211, 238, 0.34);
}
.k01-btn-beam:hover::after {
  background: linear-gradient(135deg, rgba(16, 36, 62, 0.94), rgba(34, 20, 62, 0.95));
}
.k01-btn-beam:active { transform: scale(0.965); }
.k01-btn-magnet {
  position: relative;
  appearance: none;
  padding: 11px 18px;
  border-radius: 12px;
  border: 1px solid rgba(168, 85, 247, 0.45);
  background:
    radial-gradient(110px circle at var(--k01-mx, 50%) var(--k01-my, 50%), rgba(34, 211, 238, 0.28), transparent 72%),
    rgba(15, 23, 42, 0.88);
  color: var(--k01-text);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: transform 0.2s var(--k01-ease-out), border-color 0.2s ease, box-shadow 0.2s ease;
}
.k01-btn-magnet:hover {
  border-color: rgba(34, 211, 238, 0.72);
  box-shadow: 0 8px 24px rgba(168, 85, 247, 0.22);
}
.k01-btn-magnet:active { transform: scale(0.97); }
.k01-btn-ripple {
  position: relative;
  appearance: none;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid rgba(34, 211, 238, 0.42);
  background: rgba(7, 11, 20, 0.72);
  color: #bae6fd;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.18s ease;
}
.k01-btn-ripple:hover {
  background: rgba(34, 211, 238, 0.12);
  border-color: var(--k01-accent);
}
.k01-btn-ripple:active { transform: scale(0.97); }
.k01-ripple-wave {
  position: absolute;
  width: 110px;
  height: 110px;
  margin-left: -55px;
  margin-top: -55px;
  border-radius: 999px;
  background: radial-gradient(circle, rgba(34, 211, 238, 0.65), rgba(168, 85, 247, 0.28) 60%, transparent 75%);
  transform: scale(0);
  opacity: 0.6;
  pointer-events: none;
  animation: k01-wave-expand 0.52s var(--k01-ease-out) forwards;
}
.k01-btn-icon-group {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.k01-btn-icon {
  appearance: none;
  height: 38px;
  padding: 0 11px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.85);
  color: var(--k01-muted);
  font-family: inherit;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: all 0.22s var(--k01-ease-spring);
}
.k01-btn-icon:hover {
  color: var(--k01-text);
  border-color: rgba(34, 211, 238, 0.45);
}
.k01-btn-icon[aria-pressed="true"] {
  color: #ffffff;
  border-color: rgba(34, 211, 238, 0.8);
  background: linear-gradient(135deg, rgba(34, 211, 238, 0.22), rgba(168, 85, 247, 0.26));
  box-shadow: 0 0 16px rgba(34, 211, 238, 0.28);
}
.k01-btn-icon:active { transform: scale(0.94); }
.k01-btn-telemetry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 12px;
  background: rgba(7, 11, 20, 0.8);
  border: 1px solid rgba(30, 41, 59, 0.95);
  font-size: 12px;
  color: var(--k01-muted);
}
.k01-btn-telemetry-msg { color: #e2e8f0; }
.k01-btn-telemetry-count {
  font-family: var(--k01-font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 11px;
  color: var(--k01-accent);
  white-space: nowrap;
}
.k01-root[data-k01-r-buttons] :focus-visible {
  outline: 2px solid var(--k01-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(34, 211, 238, 0.22);
}
@keyframes k01-btn-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes k01-wave-expand { to { transform: scale(2.8); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .k01-btn-beam::before { animation: none; background: linear-gradient(135deg, #22d3ee, #a855f7); }
  .k01-ripple-wave { animation: none; display: none; }
  .k01-btn-beam, .k01-btn-magnet, .k01-btn-ripple, .k01-btn-icon { transition: none; }
}
`;

export function ActionButtons({
  primaryLabel = '部署算力节点',
  secondaryLabel = '预约实机体验',
  ghostLabel = '基准性能报告',
  onAction,
  className = '',
}: ActionButtonsProps) {
  const [deployPhase, setDeployPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  const [magnetPos, setMagnetPos] = useState({ dx: 0, dy: 0, mx: '50%', my: '50%' });
  const [ripples, setRipples] = useState<RippleWave[]>([]);
  const [toggles, setToggles] = useState<{ turbo: boolean; lock: boolean; star: boolean }>({
    turbo: true,
    lock: false,
    star: false,
  });
  const [message, setMessage] = useState('脉冲指令就绪 · 悬停次按钮感受磁吸追踪');
  const [opsCount, setOpsCount] = useState(0);
  const timersRef = useRef<number[]>([]);
  const deployTimerRef = useRef<number | null>(null);
  const waveSeq = useRef(0);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (deployTimerRef.current !== null) {
        window.clearTimeout(deployTimerRef.current);
        deployTimerRef.current = null;
      }
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const emit = (action: string, msg: string) => {
    setOpsCount((c) => c + 1);
    setMessage(msg);
    onAction?.(action);
  };

  const handleDeploy = () => {
    if (deployPhase === 'loading') return;
    if (deployTimerRef.current !== null) {
      window.clearTimeout(deployTimerRef.current);
      deployTimerRef.current = null;
    }
    setDeployPhase('loading');
    emit('deploy', '正在分配 AETHER-X1 算力槽位...');
    deployTimerRef.current = window.setTimeout(() => {
      setDeployPhase('done');
      emit('deploy-done', '节点 AX1-CN04 已上线 · 延迟 0.42ms');
      deployTimerRef.current = window.setTimeout(() => {
        deployTimerRef.current = null;
        setDeployPhase('idle');
      }, 1800);
    }, 680);
  };

  const handleMagnetMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (prefersReducedMotion()) {
      setMagnetPos({ dx: 0, dy: 0, mx: `${x}px`, my: `${y}px` });
      return;
    }
    const dx = Math.max(-7, Math.min(7, (x / rect.width - 0.5) * 14));
    const dy = Math.max(-4, Math.min(4, (y / rect.height - 0.5) * 8));
    setMagnetPos({ dx, dy, mx: `${x}px`, my: `${y}px` });
  };

  const handleRippleClick = (e: MouseEvent<HTMLButtonElement>) => {
    emit('benchmark', '已导出基准性能报告 · 240.8 TOPS 实测');
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const hasPoint = e.clientX !== 0 || e.clientY !== 0;
    const x = hasPoint ? e.clientX - rect.left : rect.width / 2;
    const y = hasPoint ? e.clientY - rect.top : rect.height / 2;
    waveSeq.current += 1;
    const id = waveSeq.current;
    setRipples((prev) => [...prev, { id, x, y }]);
    schedule(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 540);
  };

  const toggleFlag = (key: 'turbo' | 'lock' | 'star', label: string) => {
    const next = !toggles[key];
    setToggles((prev) => ({ ...prev, [key]: next }));
    emit(key, `${label}状态已切换为：${next ? '已开启' : '已关闭'}`);
  };

  const magnetStyle = {
    '--k01-mx': magnetPos.mx,
    '--k01-my': magnetPos.my,
    transform: `translate3d(${magnetPos.dx.toFixed(1)}px, ${magnetPos.dy.toFixed(1)}px, 0)`,
  } as CSSProperties;

  return (
    <div className={`k01-root k01-stage ${className}`.trim()} data-k01-r-buttons="">
      <style>{STYLES}</style>
      <div className="k01-btn-deck">
        <div className="k01-btn-header">
          <span>AETHER · PULSE COMMAND DECK</span>
          <span>KINETIC 60FPS</span>
        </div>

        <div className="k01-btn-row">
          <button
            type="button"
            className={`k01-btn-beam${deployPhase === 'done' ? ' k01-btn-beam--done' : ''}`}
            onClick={handleDeploy}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M9.5 1.5L3.5 9H8L6.5 14.5L12.5 7H8L9.5 1.5Z" stroke="#22d3ee" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            <span>
              {deployPhase === 'loading' ? '脉冲注入中...' : deployPhase === 'done' ? '节点已上线 ✓' : primaryLabel}
            </span>
          </button>

          <button
            type="button"
            className="k01-btn-magnet"
            style={magnetStyle}
            onPointerMove={handleMagnetMove}
            onPointerLeave={() => setMagnetPos({ dx: 0, dy: 0, mx: '50%', my: '50%' })}
            onClick={() => emit('book', '已登记实验室实机体验 · 预约码 #AX-2048')}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5" stroke="#a855f7" strokeWidth="1.4" />
              <circle cx="8" cy="8" r="2" fill="#22d3ee" />
            </svg>
            <span>{secondaryLabel}</span>
          </button>
        </div>

        <div className="k01-btn-row">
          <button type="button" className="k01-btn-ripple" onClick={handleRippleClick}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2.5 11.5L6 8L8.5 10.5L13.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{ghostLabel}</span>
            {ripples.map((w) => (
              <span key={w.id} className="k01-ripple-wave" style={{ left: `${w.x}px`, top: `${w.y}px` }} />
            ))}
          </button>

          <div className="k01-btn-icon-group" role="group" aria-label="快捷遥测开关">
            <button
              type="button"
              className="k01-btn-icon"
              aria-pressed={toggles.turbo}
              aria-label="超频模式"
              onClick={() => toggleFlag('turbo', '超频')}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8.5 2L3 9H8L7.5 14L13 7H8L8.5 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
              <span>超频</span>
            </button>
            <button
              type="button"
              className="k01-btn-icon"
              aria-pressed={toggles.lock}
              aria-label="安全锁定"
              onClick={() => toggleFlag('lock', '锁定')}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3.5" y="7" width="9" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
                <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span>锁定</span>
            </button>
            <button
              type="button"
              className="k01-btn-icon"
              aria-pressed={toggles.star}
              aria-label="收藏配置"
              onClick={() => toggleFlag('star', '收藏')}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 2.2L9.8 5.9L13.8 6.4L10.9 9.2L11.6 13.2L8 11.3L4.4 13.2L5.1 9.2L2.2 6.4L6.2 5.9L8 2.2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              </svg>
              <span>收藏</span>
            </button>
          </div>
        </div>

        <div className="k01-btn-telemetry" role="status" aria-live="polite">
          <span className="k01-btn-telemetry-msg">{message}</span>
          <span className="k01-btn-telemetry-count">触发 {opsCount} 次</span>
        </div>
      </div>
    </div>
  );
}

export default ActionButtons;
