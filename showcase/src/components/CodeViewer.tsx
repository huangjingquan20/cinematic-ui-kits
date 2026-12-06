import { useMemo, useState } from 'react';
import { FileCode2 } from 'lucide-react';
import { highlightCode } from '../lib/highlight';

export interface CodeViewerProps {
  vanillaFile: string;
  reactFile: string;
  standaloneVanillaCode: string;
  reactCode: string;
}

export function CodeViewer({
  vanillaFile,
  reactFile,
  standaloneVanillaCode,
  reactCode,
}: CodeViewerProps) {
  const [activeTab, setActiveTab] = useState<'vanilla' | 'react'>('vanilla');

  const currentCode = activeTab === 'vanilla' ? standaloneVanillaCode : reactCode;
  const currentFile =
    activeTab === 'vanilla' ? vanillaFile || 'component.html' : reactFile || 'Component.tsx';

  const lineCount = useMemo(
    () => (currentCode ? currentCode.split('\n').length : 0),
    [currentCode]
  );

  const highlighted = useMemo(
    () => highlightCode(currentCode, activeTab === 'vanilla' ? 'html' : 'tsx'),
    [currentCode, activeTab]
  );

  return (
    <div className="code-viewer">
      <div className="code-viewer-bar">
        <div className="code-tabs" role="tablist" aria-label="源码语言切换">
          <button
            type="button"
            role="tab"
            data-testid="code-tab-vanilla"
            aria-selected={activeTab === 'vanilla'}
            className={`code-tab${activeTab === 'vanilla' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('vanilla')}
          >
            Vanilla HTML/CSS/JS
          </button>
          <button
            type="button"
            role="tab"
            data-testid="code-tab-react"
            aria-selected={activeTab === 'react'}
            className={`code-tab${activeTab === 'react' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('react')}
          >
            React TSX
          </button>
        </div>

        <div className="code-meta">
          <FileCode2 size={13} aria-hidden="true" />
          <span className="code-filename">{currentFile}</span>
          <span className="code-lines">{lineCount} 行</span>
        </div>
      </div>

      <pre className="code-pre">
        <code className="code-block">{highlighted}</code>
      </pre>
    </div>
  );
}
