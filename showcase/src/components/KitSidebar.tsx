import { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, X } from 'lucide-react';
import { FACTIONS } from '../lib/categories';
import type { KitItem } from '../types/vault';

export interface FilteredKitEntry {
  kit: KitItem;
  matchedCount: number;
}

export interface KitSidebarProps {
  totalKits: number;
  entries: FilteredKitEntry[];
  activeKitId: string;
  mobileOpen: boolean;
  onSelectKit: (kitId: string) => void;
  onCloseMobile: () => void;
  onResetFilters: () => void;
}

export function KitSidebar({
  totalKits,
  entries,
  activeKitId,
  mobileOpen,
  onSelectKit,
  onCloseMobile,
  onResetFilters,
}: KitSidebarProps) {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const knownGroupIds = new Set<string>(FACTIONS.map((f) => f.id));
  const groupedSections: Array<{
    id: string;
    label: string;
    labelEn: string;
    accent: string;
    items: FilteredKitEntry[];
  }> = FACTIONS.map((faction) => ({
    ...faction,
    items: entries.filter((e) => e.kit.group === faction.id),
  })).filter((sec) => sec.items.length > 0);

  const otherItems = entries.filter((e) => !knownGroupIds.has(e.kit.group));
  if (otherItems.length > 0) {
    groupedSections.push({
      id: 'group-other',
      label: '其他风格派系',
      labelEn: 'CUSTOM COLLECTION',
      accent: '#d8b878',
      items: otherItems,
    });
  }

  return (
    <>
      {mobileOpen ? (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`kit-sidebar${mobileOpen ? ' is-open' : ''}`}
        aria-label="风格套装目录"
      >
        <div className="sidebar-header">
          <div>
            <span className="sidebar-eyebrow">COLLECTION INDEX</span>
            <h2 className="sidebar-title">风格套装目录</h2>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="关闭套装列表"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-scroll">
          {totalKits === 0 ? (
            <div className="sidebar-empty">
              <p className="sidebar-empty-title">当前金库尚无组件套装</p>
              <p className="sidebar-empty-desc">
                添加风格套装并重新运行构建加密脚本后，将自动聚合展示于此。
              </p>
            </div>
          ) : entries.length === 0 ? (
            <div className="sidebar-empty">
              <p className="sidebar-empty-title">没有匹配的风格套装</p>
              <p className="sidebar-empty-desc">尝试清空关键词或切换适用场景筛选。</p>
              <button
                type="button"
                className="reset-filter-btn"
                onClick={onResetFilters}
              >
                <RotateCcw size={13} />
                重置筛选
              </button>
            </div>
          ) : (
            groupedSections.map((section) => {
              const isCollapsed = Boolean(collapsedGroups[section.id]);
              return (
                <section key={section.id} className="faction-group">
                  <button
                    type="button"
                    className="faction-header"
                    aria-expanded={!isCollapsed}
                    onClick={() => toggleGroup(section.id)}
                  >
                    <span className="faction-header-left">
                      {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                      <span
                        className="faction-dot"
                        style={{ backgroundColor: section.accent }}
                        aria-hidden="true"
                      />
                      <span className="faction-label">{section.label}</span>
                    </span>
                    <span className="faction-count">{section.items.length}</span>
                  </button>

                  {!isCollapsed ? (
                    <div className="faction-list">
                      {section.items.map(({ kit, matchedCount }) => {
                        const isActive = kit.id === activeKitId;
                        const totalCount = kit.components.length;
                        const countText =
                          matchedCount === totalCount
                            ? `${totalCount} 组件`
                            : `${matchedCount}/${totalCount}`;

                        return (
                          <button
                            key={kit.id}
                            type="button"
                            data-testid={`kit-card-${kit.id}`}
                            className={`kit-card-btn${isActive ? ' is-active' : ''}`}
                            aria-current={isActive ? 'true' : undefined}
                            onClick={() => {
                              onSelectKit(kit.id);
                              onCloseMobile();
                            }}
                          >
                            <div className="kit-card-top">
                              <div className="kit-swatches" aria-hidden="true">
                                <span style={{ backgroundColor: kit.palette.bg }} />
                                <span style={{ backgroundColor: kit.palette.surface }} />
                                <span style={{ backgroundColor: kit.palette.accent }} />
                                <span style={{ backgroundColor: kit.palette.text }} />
                              </div>
                              <span className="kit-comp-count">{countText}</span>
                            </div>

                            <div className="kit-card-name">{kit.name}</div>
                            {kit.nameEn ? (
                              <div className="kit-card-name-en">{kit.nameEn}</div>
                            ) : null}

                            <div className="kit-card-badges">
                              <span className={`mini-badge mini-badge--${kit.mode}`}>
                                {kit.mode === 'dark' ? '暗调' : '亮调'}
                              </span>
                              {kit.scenes.includes('ecommerce') ? (
                                <span className="mini-badge">电商</span>
                              ) : null}
                              {kit.scenes.includes('showcase') ? (
                                <span className="mini-badge">宣传</span>
                              ) : null}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </section>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
