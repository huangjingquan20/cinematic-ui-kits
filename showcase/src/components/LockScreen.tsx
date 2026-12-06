import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { VaultEnvelope } from '../types/vault';

export interface LockScreenProps {
  vault: VaultEnvelope | null;
  vaultStatus: 'loading' | 'ready' | 'error';
  vaultError: string | null;
  hasWebCrypto: boolean;
  isHydratingSession: boolean;
  isUnlocking: boolean;
  error: string | null;
  errorTick: number;
  onUnlock: (passcode: string) => Promise<void>;
  onRetryVault: () => void;
  onClearError: () => void;
}

export function LockScreen({
  vault,
  vaultStatus,
  vaultError,
  hasWebCrypto,
  isHydratingSession,
  isUnlocking,
  error,
  errorTick,
  onUnlock,
  onRetryVault,
  onClearError,
}: LockScreenProps) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isHydratingSession && vaultStatus === 'ready' && hasWebCrypto) {
      inputRef.current?.focus();
    }
  }, [isHydratingSession, vaultStatus, hasWebCrypto]);

  useEffect(() => {
    if (error && errorTick > 0) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [error, errorTick]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasWebCrypto || vaultStatus !== 'ready' || isUnlocking) {
      return;
    }
    await onUnlock(passcode);
  };

  if (isHydratingSession) {
    return (
      <main className="lock-stage">
        <div className="lock-grid-bg" aria-hidden="true" />
        <div className="lock-aura" aria-hidden="true" />
        <section className="lock-card lock-card--hydrating" aria-live="polite">
          <div className="lock-crest">
            <Loader2 size={24} className="spin" />
          </div>
          <p className="lock-eyebrow">PRIVATE ARCHIVE · AES-256-GCM</p>
          <h1 className="lock-title">Cinematic UI Kits</h1>
          <p className="lock-subtitle">正在恢复加密会话并在浏览器内存中解密组件馆…</p>
        </section>
      </main>
    );
  }

  const canSubmit = vaultStatus === 'ready' && hasWebCrypto && !isUnlocking;

  return (
    <main className="lock-stage">
      <div className="lock-grid-bg" aria-hidden="true" />
      <div className="lock-aura" aria-hidden="true" />

      <section
        key={errorTick > 0 ? `shake-${errorTick}` : 'idle'}
        className={`lock-card${error && errorTick > 0 ? ' is-shaking' : ''}`}
        aria-labelledby="lock-heading"
      >
        <div className="lock-header">
          <div className="lock-crest" aria-hidden="true">
            <Lock size={22} strokeWidth={1.75} />
          </div>
          <p className="lock-eyebrow">PRIVATE DESIGN MUSEUM · ENCRYPTED VAULT</p>
          <h1 id="lock-heading" className="lock-title">
            Cinematic UI Kits
          </h1>
          <p className="lock-subtitle">
            双版本微交互组件典藏馆 · 浏览器端 Web Crypto 本地实时解密
          </p>
        </div>

        {!hasWebCrypto ? (
          <div className="lock-banner lock-banner--warning" role="alert">
            <AlertTriangle size={16} className="lock-banner-icon" />
            <div>
              <strong>需要安全上下文（Secure Context）</strong>
              <p>
                当前页面无法调用 <code>window.crypto.subtle</code>。请通过 HTTPS 或{' '}
                <code>localhost</code> / <code>127.0.0.1</code> 打开本站点。
              </p>
            </div>
          </div>
        ) : null}

        {vaultStatus === 'error' ? (
          <div className="lock-banner lock-banner--danger" role="alert">
            <AlertTriangle size={16} className="lock-banner-icon" />
            <div className="lock-banner-body">
              <p>{vaultError ?? '无法加载加密金库 vault.enc.json'}</p>
              <button type="button" className="lock-retry-btn" onClick={onRetryVault}>
                <RefreshCw size={14} />
                重新加载
              </button>
            </div>
          </div>
        ) : null}

        <form className="lock-form" onSubmit={handleSubmit} noValidate>
          <label className="lock-label" htmlFor="vault-passcode-input">
            <KeyRound size={13} />
            访问口令
          </label>
          <div className={`lock-input-wrap${error ? ' has-error' : ''}`}>
            <input
              ref={inputRef}
              id="vault-passcode-input"
              data-testid="passcode-input"
              type={showPasscode ? 'text' : 'password'}
              className="lock-input"
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) onClearError();
              }}
              placeholder="输入私人访问口令以解密进入"
              autoComplete="current-password"
              aria-label="访问口令"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'lock-error-text' : undefined}
              disabled={!hasWebCrypto || isUnlocking}
            />
            <button
              type="button"
              className="lock-eye-btn"
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? '隐藏口令' : '显示口令'}
              title={showPasscode ? '隐藏口令' : '显示口令'}
            >
              {showPasscode ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error ? (
            <div
              id="lock-error-text"
              role="alert"
              data-testid="lock-error"
              className="lock-error"
            >
              <AlertTriangle size={14} />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="submit"
            data-testid="unlock-button"
            className="lock-submit-btn"
            disabled={!canSubmit}
          >
            {vaultStatus === 'loading' ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>正在载入加密金库…</span>
              </>
            ) : isUnlocking ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>正在解密组件馆…</span>
              </>
            ) : (
              <>
                <ShieldCheck size={16} />
                <span>解密进入博物馆</span>
              </>
            )}
          </button>
        </form>

        <div className="lock-meta-row">
          <span>PBKDF2-SHA256 · 100,000 次迭代</span>
          <span>AES-256-GCM 零明文传输</span>
        </div>

        {vault?.isFallback && vault.hint ? (
          <p className="lock-hint" data-testid="lock-fallback-hint">
            {vault.hint}
          </p>
        ) : null}
      </section>
    </main>
  );
}
