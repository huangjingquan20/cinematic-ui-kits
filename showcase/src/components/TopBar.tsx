import {
  Layers,
  LayoutGrid,
  Lock,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { CanvasTheme, SceneFilter, ViewMode } from '../types/vault';

export interface TopBarProps {
  totalKits: number;
  totalComponents: number;
  matchedKits: number;
  matchedComponents: number;
  hasActiveFilter: boolean;
  viewMode: ViewMode;
  searchQuery: string;
  sceneFilter: SceneFilter;
  canvasTheme: CanvasTheme;
  onViewModeChange: (mode: ViewMode) => void;
  onSearchChange: (value: string) => void;
  onSceneChange: (scene: SceneFilter) => void;
  onCanvasToggle: () => void;
  onLock: () => void;
  onOpenMobileSidebar: () => void;
}

export function TopBar({
  totalKits,
  totalComponents,
  matchedKits,
  matchedComponents,
  hasActiveFilter,
  viewMode,
  searchQuery,
  sceneFilter,
  canvasTheme,
  onViewModeChange,
  onSearchChange,
  onSceneChange,
  onCanvasToggle,
  onLock,
  onOpenMobileSidebar,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        {viewMode === 'kits' ? (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenMobileSidebar}
            aria-label="展开套装列表"
            title="展开套装列表"
          >
            <Menu size={18} />
          </button>
        ) : null}

        <div className="brand-mark">
          <span className="brand-emblem" aria-hidden="true">
            <Sparkles size={15} />
          </span>
          <div className="brand-copy">
            <span className="brand-title">Cinematic UI Kits</span>
            <span className="brand-stats">
              {totalKits} 套风格 · {totalComponents} 组件
              {hasActiveFilter ? (
                <span className="brand-stats-filtered">
                  （筛选：{matchedKits} 套 / {matchedComponents} 项）
                </span>
              ) : null}
            </span>
          </div>
        </div>

        <nav className="segmented-control" aria-label="视图切换">
          <button
            type="button"
            data-testid="view-kits"
            className={`seg-btn${viewMode === 'kits' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'kits'}
            onClick={() => onViewModeChange('kits')}
          >
            <Layers size={14} />
            <span>按风格套装</span>
          </button>
          <button
            type="button"
            data-testid="view-category"
            className={`seg-btn${viewMode === 'category' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'category'}
            onClick={() => onViewModeChange('category')}
          >
            <LayoutGrid size={14} />
            <span>按组件类别</span>
          </button>
        </nav>
      </div>

      <div className="topbar-right">
        <div className="search-box">
          <Search size={14} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            data-testid="search-input"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索套装、组件或风格标签..."
            aria-label="搜索组件与套装"
          />
          {searchQuery.length > 0 ? (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="清空搜索"
              title="清空搜索"
            >
              <X size={13} />
            </button>
          ) : null}
        </div>

        <div className="scene-pills" role="group" aria-label="适用场景筛选">
          <button
            type="button"
            data-testid="scene-all"
            className={`scene-pill${sceneFilter === 'all' ? ' is-active' : ''}`}
            aria-pressed={sceneFilter === 'all'}
            onClick={() => onSceneChange('all')}
          >
            全部
          </button>
          <button
            type="button"
            data-testid="scene-ecommerce"
            className={`scene-pill${sceneFilter === 'ecommerce' ? ' is-active' : ''}`}
            aria-pressed={sceneFilter === 'ecommerce'}
            onClick={() => onSceneChange('ecommerce')}
          >
            电商
          </button>
          <button
            type="button"
            data-testid="scene-showcase"
            className={`scene-pill${sceneFilter === 'showcase' ? ' is-active' : ''}`}
            aria-pressed={sceneFilter === 'showcase'}
            onClick={() => onSceneChange('showcase')}
          >
            宣传
          </button>
        </div>

        <button
          type="button"
          data-testid="canvas-toggle"
          data-canvas-theme={canvasTheme}
          className="topbar-action-btn"
          aria-pressed={canvasTheme === 'light'}
          onClick={onCanvasToggle}
          title="切换预览画布明暗底色"
        >
          {canvasTheme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
          <span>{canvasTheme === 'dark' ? '暗色画布' : '亮色画布'}</span>
        </button>

        <button
          type="button"
          data-testid="lock-button"
          className="topbar-action-btn topbar-lock-btn"
          onClick={onLock}
          title="锁定并返回密码门"
        >
          <Lock size={14} />
          <span>锁定</span>
        </button>
      </div>
    </header>
  );
}
