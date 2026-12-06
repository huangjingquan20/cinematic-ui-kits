import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { getFactionLabel } from '../lib/categories';
import { copyToClipboard } from '../lib/clipboard';
import { buildIframeSrcDoc, buildStandaloneVanillaCode } from '../lib/iframeHtml';
import type { CanvasTheme, ComponentItem, KitItem } from '../types/vault';
import { CodeViewer } from './CodeViewer';

export interface ComponentCardProps {
  kit: KitItem;
  component: ComponentItem;
  canvasTheme: CanvasTheme;
  showKitBadge?: boolean;
  onJumpToKit?: (kitId: string) => void;
  onNotify: (text: string, variant?: 'success' | 'info' | 'error') => void;
}

export function ComponentCard({
  kit,
  component,
  canvasTheme,
  showKitBadge = false,
  onJumpToKit,
  onNotify,
}: ComponentCardProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const [isMounted, setIsMounted] = useState<boolean>(
    () => typeof IntersectionObserver === 'undefined'
  );
  const [expanded, setExpanded] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [copiedTarget, setCopiedTarget] = useState<'vanilla' | 'react' | null>(null);

  useEffect(() => {
    if (isMounted) return;
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px', threshold: 0.01 }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [isMounted]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const standaloneVanilla = useMemo(
    () => buildStandaloneVanillaCode(component.vanillaCode, kit.themeCss, kit.id),
    [component.vanillaCode, kit.themeCss, kit.id]
  );

  const srcDoc = useMemo(
    () =>
      buildIframeSrcDoc(component.vanillaCode, kit.themeCss, canvasTheme, kit.mode),
    [component.vanillaCode, kit.themeCss, canvasTheme, kit.mode]
  );

  const markCopied = (target: 'vanilla' | 'react') => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setCopiedTarget(target);
    timerRef.current = window.setTimeout(() => {
      setCopiedTarget(null);
      timerRef.current = null;
    }, 1800);
  };

  const handleCopyVanilla = async () => {
    const ok = await copyToClipboard(standaloneVanilla);
    if (ok) {
      markCopied('vanilla');
      onNotify(`已复制「${component.name}」原生 HTML/CSS/JS（含独立样式）`, 'success');
    } else {
      onNotify('复制失败，请展开源码手动复制', 'error');
    }
  };

  const handleCopyReact = async () => {
    const ok = await copyToClipboard(component.reactCode);
    if (ok) {
      markCopied('react');
      onNotify(`已复制「${component.name}」React TSX 源码`, 'success');
    } else {
      onNotify('复制失败，请展开源码手动复制', 'error');
    }
  };

  return (
    <article
      className="component-card"
      data-testid={`component-card-${kit.id}-${component.slug}`}
    >
      <div className="component-card-header">
        <div className="component-card-titles">
          <div className="component-card-title-row">
            <h3 className="component-card-title">{component.name}</h3>
            <span className="component-slug-pill">{component.slug}</span>
          </div>

          {showKitBadge ? (
            <div className="kit-provenance-row">
              <span
                className="kit-provenance-dot"
                style={{ backgroundColor: kit.palette.accent }}
                aria-hidden="true"
              />
              <span className="kit-provenance-name">{kit.name}</span>
              <span className="kit-provenance-group">{getFactionLabel(kit.group)}</span>
              {onJumpToKit ? (
                <button
                  type="button"
                  className="jump-kit-btn"
                  onClick={() => onJumpToKit(kit.id)}
                >
                  <span>查看整套</span>
                  <ArrowUpRight size={12} />
                </button>
              ) : null}
            </div>
          ) : component.description ? (
            <p className="component-card-desc">{component.description}</p>
          ) : null}
        </div>

        <div className="component-card-tools">
          <button
            type="button"
            className="icon-tool-btn"
            onClick={() => setReloadKey((k) => k + 1)}
            aria-label="重新加载预览"
            title="重新加载预览（重播动效）"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            className="icon-tool-btn"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={expanded ? '还原预览高度' : '展开预览高度'}
            title={expanded ? '还原预览高度' : '展开预览高度'}
          >
            {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className={`preview-stage${expanded ? ' is-expanded' : ''}`}
        data-canvas-theme={canvasTheme}
      >
        {isMounted ? (
          <iframe
            key={reloadKey}
            title={`${kit.name} - ${component.name}`}
            className="preview-iframe"
            sandbox="allow-scripts allow-forms"
            srcDoc={srcDoc}
          />
        ) : (
          <div className="preview-skeleton" aria-hidden="true">
            <span className="preview-skeleton-label">滚动进入视口后加载交互预览…</span>
          </div>
        )}
      </div>

      <div className="component-card-footer">
        <div className="copy-actions">
          <button
            type="button"
            data-testid="copy-vanilla"
            className={`copy-btn${copiedTarget === 'vanilla' ? ' is-copied' : ''}`}
            onClick={handleCopyVanilla}
          >
            {copiedTarget === 'vanilla' ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedTarget === 'vanilla' ? '已复制原生' : '复制原生 HTML/CSS/JS'}</span>
          </button>

          <button
            type="button"
            data-testid="copy-react"
            className={`copy-btn copy-btn--react${copiedTarget === 'react' ? ' is-copied' : ''}`}
            onClick={handleCopyReact}
          >
            {copiedTarget === 'react' ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedTarget === 'react' ? '已复制 React' : '复制 React TSX'}</span>
          </button>
        </div>

        <button
          type="button"
          data-testid="toggle-code"
          className={`toggle-code-btn${codeOpen ? ' is-open' : ''}`}
          aria-expanded={codeOpen}
          onClick={() => setCodeOpen((prev) => !prev)}
        >
          <Code2 size={14} />
          <span>{codeOpen ? '收起源码' : '查看源码'}</span>
        </button>
      </div>

      {codeOpen ? (
        <CodeViewer
          vanillaFile={component.vanillaFile}
          reactFile={component.reactFile}
          standaloneVanillaCode={standaloneVanilla}
          reactCode={component.reactCode}
        />
      ) : null}
    </article>
  );
}
