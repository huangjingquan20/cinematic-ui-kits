import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Layers, LayoutGrid, Palette, RotateCcw, Sparkles } from 'lucide-react';
import { CategoryBar } from './components/CategoryBar';
import { ComponentCard } from './components/ComponentCard';
import { KitSidebar } from './components/KitSidebar';
import { LockScreen } from './components/LockScreen';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import {
  CANONICAL_CATEGORY_SET,
  getCategoryLabel,
  getCategoryLabelEn,
  getFactionLabel,
} from './lib/categories';
import { copyToClipboard } from './lib/clipboard';
import {
  InsecureContextError,
  VaultLoadError,
  WrongPasscodeError,
  clearSessionPasscode,
  decryptVault,
  fetchVault,
  isWebCryptoAvailable,
  readSessionPasscode,
  writeSessionPasscode,
} from './lib/crypto';
import { parseHashRoute, serializeHashRoute } from './lib/hashRoute';
import type {
  CanvasTheme,
  ComponentItem,
  KitItem,
  SceneFilter,
  ToastMessage,
  VaultEnvelope,
  VaultPayload,
  ViewMode,
} from './types/vault';

interface FilteredKitResult {
  kit: KitItem;
  components: ComponentItem[];
}

function buildKitHaystack(kit: KitItem): string {
  return [
    kit.id,
    kit.name,
    kit.nameEn ?? '',
    kit.group,
    getFactionLabel(kit.group),
    kit.mode,
    kit.description ?? '',
    ...kit.styleTags,
    ...kit.scenes,
  ]
    .join(' ')
    .toLowerCase();
}

function buildComponentHaystack(comp: ComponentItem): string {
  return [
    comp.slug,
    comp.name,
    comp.nameEn ?? '',
    comp.category,
    comp.canonicalCategory,
    getCategoryLabel(comp.canonicalCategory),
    getCategoryLabelEn(comp.canonicalCategory),
    comp.description ?? '',
  ]
    .join(' ')
    .toLowerCase();
}

export function App() {
  const hasWebCrypto = isWebCryptoAvailable();
  const initialRoute = useMemo(
    () => parseHashRoute(typeof window !== 'undefined' ? window.location.hash : ''),
    []
  );

  // Vault & authentication state
  const [vault, setVault] = useState<VaultEnvelope | null>(null);
  const [vaultStatus, setVaultStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [vaultReloadNonce, setVaultReloadNonce] = useState(0);

  const [payload, setPayload] = useState<VaultPayload | null>(null);
  const [isHydratingSession, setIsHydratingSession] = useState<boolean>(() =>
    Boolean(hasWebCrypto && readSessionPasscode())
  );
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [lockError, setLockError] = useState<string | null>(null);
  const [errorTick, setErrorTick] = useState(0);

  // Navigation & filter state
  const [viewMode, setViewMode] = useState<ViewMode>(initialRoute.view);
  const [selectedKitId, setSelectedKitId] = useState<string>(initialRoute.kit);
  const [activeCategory, setActiveCategory] = useState<string>(initialRoute.cat);
  const [sceneFilter, setSceneFilter] = useState<SceneFilter>(initialRoute.scene);
  const [searchQuery, setSearchQuery] = useState<string>(initialRoute.q);
  const [canvasTheme, setCanvasTheme] = useState<CanvasTheme>('dark');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Toast state
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastSeqRef = useRef(0);

  // Hash synchronization state & refs
  const [hashSyncTick, setHashSyncTick] = useState(0);
  const hasSyncedInitialUnlockedHashRef = useRef(false);
  const fromHashChangeRef = useRef(false);
  const pendingProgrammaticHashRef = useRef<{ hash: string; count: number }>({
    hash: '',
    count: 0,
  });
  const prevRouteKeyRef = useRef<string>('');
  const prevSearchRef = useRef<string>(initialRoute.q);

  const notify = useCallback(
    (text: string, variant: 'success' | 'info' | 'error' = 'success') => {
      toastSeqRef.current += 1;
      setToast({ id: toastSeqRef.current, text, variant });
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Load vault.enc.json and attempt silent session auto-unlock if passcode exists
  useEffect(() => {
    let cancelled = false;

    async function bootstrapVault() {
      setVaultStatus('loading');
      setVaultError(null);

      const savedPasscode = hasWebCrypto ? readSessionPasscode() : null;
      if (savedPasscode) {
        setIsHydratingSession(true);
      }

      try {
        const envelope = await fetchVault();
        if (cancelled) return;
        setVault(envelope);
        setVaultStatus('ready');

        if (savedPasscode) {
          try {
            const decoded = await decryptVault(envelope, savedPasscode);
            if (cancelled) return;
            setPayload(decoded);
            setLockError(null);
          } catch {
            // Silently clear stale/invalid saved passcode with zero console errors
            clearSessionPasscode();
          } finally {
            if (!cancelled) {
              setIsHydratingSession(false);
            }
          }
        } else {
          setIsHydratingSession(false);
        }
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof VaultLoadError
            ? err.message
            : '无法加载加密金库 vault.enc.json，请刷新后重试';
        setVaultError(message);
        setVaultStatus('error');
        setIsHydratingSession(false);
      }
    }

    void bootstrapVault();

    return () => {
      cancelled = true;
    };
  }, [hasWebCrypto, vaultReloadNonce]);

  // Listen for manual hash edits and browser Back/Forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      const pending = pendingProgrammaticHashRef.current;
      if (pending.count > 0 && window.location.hash === pending.hash) {
        pending.count -= 1;
        if (pending.count === 0) {
          pending.hash = '';
        }
        return;
      }
      pendingProgrammaticHashRef.current = { hash: '', count: 0 };

      const parsed = parseHashRoute(window.location.hash);
      fromHashChangeRef.current = true;
      setViewMode(parsed.view);
      if (parsed.kit) {
        setSelectedKitId(parsed.kit);
      }
      setActiveCategory(parsed.cat);
      setSceneFilter(parsed.scene);
      setSearchQuery(parsed.q);
      setHashSyncTick((t) => t + 1);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const handleUnlock = useCallback(
    async (rawPasscode: string) => {
      if (!vault || !hasWebCrypto) return;
      if (rawPasscode.trim().length === 0) {
        setLockError('请输入访问口令');
        setErrorTick((t) => t + 1);
        return;
      }

      setIsUnlocking(true);
      setLockError(null);

      try {
        const decoded = await decryptVault(vault, rawPasscode);
        writeSessionPasscode(rawPasscode);
        setPayload(decoded);
        setLockError(null);
      } catch (err) {
        if (
          err instanceof WrongPasscodeError ||
          err instanceof InsecureContextError ||
          err instanceof VaultLoadError
        ) {
          setLockError(err.message);
        } else {
          setLockError('访问口令不正确，无法解密组件库');
        }
        setErrorTick((t) => t + 1);
      } finally {
        setIsUnlocking(false);
      }
    },
    [vault, hasWebCrypto]
  );

  const handleLock = useCallback(() => {
    clearSessionPasscode();
    hasSyncedInitialUnlockedHashRef.current = false;
    setPayload(null);
    setLockError(null);
    setErrorTick(0);
    setMobileSidebarOpen(false);
    notify('已安全锁定组件博物馆', 'info');
  }, [notify]);

  const kits = payload?.kits ?? [];

  const totalKits = kits.length;
  const totalComponents = useMemo(
    () => kits.reduce((sum, kit) => sum + kit.components.length, 0),
    [kits]
  );

  const extraCategories = useMemo(() => {
    const extras = new Set<string>();
    for (const kit of kits) {
      for (const comp of kit.components) {
        if (!CANONICAL_CATEGORY_SET.has(comp.canonicalCategory)) {
          extras.add(comp.canonicalCategory);
        }
      }
    }
    return Array.from(extras).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  }, [kits]);

  const extraCategoriesSet = useMemo(() => new Set(extraCategories), [extraCategories]);

  const effectiveCategory = useMemo(() => {
    if (CANONICAL_CATEGORY_SET.has(activeCategory) || extraCategoriesSet.has(activeCategory)) {
      return activeCategory;
    }
    return 'navbar';
  }, [activeCategory, extraCategoriesSet]);

  const searchTokens = useMemo(
    () => searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [searchQuery]
  );

  const sceneFilteredKits = useMemo(() => {
    if (sceneFilter === 'all') return kits;
    return kits.filter((kit) => kit.scenes.includes(sceneFilter));
  }, [kits, sceneFilter]);

  // Filtered kits for By-Kit view
  const filteredKitResults = useMemo<FilteredKitResult[]>(() => {
    const results: FilteredKitResult[] = [];
    for (const kit of sceneFilteredKits) {
      if (searchTokens.length === 0) {
        results.push({ kit, components: kit.components });
        continue;
      }
      const kitHaystack = buildKitHaystack(kit);
      const kitDirectMatch = searchTokens.every((token) => kitHaystack.includes(token));
      if (kitDirectMatch) {
        results.push({ kit, components: kit.components });
        continue;
      }

      const matchedComps = kit.components.filter((comp) => {
        const combined = `${kitHaystack} ${buildComponentHaystack(comp)}`;
        return searchTokens.every((token) => combined.includes(token));
      });
      if (matchedComps.length > 0) {
        results.push({ kit, components: matchedComps });
      }
    }
    return results;
  }, [sceneFilteredKits, searchTokens]);

  const sidebarEntries = useMemo(
    () =>
      filteredKitResults.map((entry) => ({
        kit: entry.kit,
        matchedCount: entry.components.length,
      })),
    [filteredKitResults]
  );

  const effectiveKitId = useMemo(() => {
    if (filteredKitResults.some((entry) => entry.kit.id === selectedKitId)) {
      return selectedKitId;
    }
    return filteredKitResults[0]?.kit.id ?? '';
  }, [filteredKitResults, selectedKitId]);

  const activeKitResult = useMemo(
    () => filteredKitResults.find((entry) => entry.kit.id === effectiveKitId) ?? null,
    [filteredKitResults, effectiveKitId]
  );

  // Matched (kit, component) items for By-Category view
  const categoryMatchedPairs = useMemo(() => {
    const pairs: Array<{ kit: KitItem; component: ComponentItem }> = [];
    for (const kit of sceneFilteredKits) {
      const kitHaystack = searchTokens.length > 0 ? buildKitHaystack(kit) : '';
      for (const component of kit.components) {
        if (searchTokens.length === 0) {
          pairs.push({ kit, component });
          continue;
        }
        const combined = `${kitHaystack} ${buildComponentHaystack(component)}`;
        if (searchTokens.every((token) => combined.includes(token))) {
          pairs.push({ kit, component });
        }
      }
    }
    return pairs;
  }, [sceneFilteredKits, searchTokens]);

  const countsByCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pair of categoryMatchedPairs) {
      const cat = pair.component.canonicalCategory;
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return counts;
  }, [categoryMatchedPairs]);

  const activeCategoryPairs = useMemo(
    () =>
      categoryMatchedPairs.filter(
        (pair) => pair.component.canonicalCategory === effectiveCategory
      ),
    [categoryMatchedPairs, effectiveCategory]
  );

  const matchedComponentsCount = useMemo(
    () =>
      viewMode === 'kits'
        ? filteredKitResults.reduce((sum, item) => sum + item.components.length, 0)
        : categoryMatchedPairs.length,
    [viewMode, filteredKitResults, categoryMatchedPairs]
  );

  const hasActiveFilter = sceneFilter !== 'all' || searchTokens.length > 0;

  // Synchronize React navigation state -> URL hash ONLY AFTER unlock (never overwrite deep-link hash while locked!)
  useEffect(() => {
    if (!payload) return;

    const serialized = serializeHashRoute({
      view: viewMode,
      kit: effectiveKitId,
      cat: effectiveCategory,
      scene: sceneFilter,
      q: searchQuery,
    });
    const targetHash = `#${serialized}`;
    const routeKey = `${viewMode}|${effectiveKitId}|${effectiveCategory}|${sceneFilter}`;
    const isInitialSync = !hasSyncedInitialUnlockedHashRef.current;
    const isOnlySearchChange =
      !isInitialSync &&
      prevRouteKeyRef.current === routeKey &&
      prevSearchRef.current !== searchQuery;

    prevRouteKeyRef.current = routeKey;
    prevSearchRef.current = searchQuery;
    hasSyncedInitialUnlockedHashRef.current = true;

    const recordProgrammaticHash = (hash: string) => {
      pendingProgrammaticHashRef.current = {
        hash,
        count: pendingProgrammaticHashRef.current.count + 1,
      };
    };

    if (window.location.hash === targetHash) {
      fromHashChangeRef.current = false;
      return;
    }

    if (fromHashChangeRef.current || isInitialSync) {
      fromHashChangeRef.current = false;
      // Normalize alias hashes cleanly without creating a redundant history entry
      recordProgrammaticHash(targetHash);
      window.location.replace(targetHash);
      return;
    }

    if (isOnlySearchChange) {
      const timer = window.setTimeout(() => {
        if (window.location.hash !== targetHash) {
          recordProgrammaticHash(targetHash);
          window.location.replace(targetHash);
        }
      }, 240);
      return () => {
        window.clearTimeout(timer);
      };
    }

    recordProgrammaticHash(targetHash);
    window.location.hash = serialized;
  }, [
    payload,
    viewMode,
    effectiveKitId,
    effectiveCategory,
    sceneFilter,
    searchQuery,
    hashSyncTick,
  ]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSceneFilter('all');
  }, []);

  const handleJumpToKit = useCallback((kitId: string) => {
    setSelectedKitId(kitId);
    setViewMode('kits');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCopyHex = useCallback(
    async (label: string, hex: string) => {
      const ok = await copyToClipboard(hex);
      if (ok) {
        notify(`已复制色值 ${label} (${hex})`, 'info');
      }
    },
    [notify]
  );

  return (
    <>
      {!payload ? (
        <LockScreen
          vault={vault}
          vaultStatus={vaultStatus}
          vaultError={vaultError}
          hasWebCrypto={hasWebCrypto}
          isHydratingSession={isHydratingSession}
          isUnlocking={isUnlocking}
          error={lockError}
          errorTick={errorTick}
          onUnlock={handleUnlock}
          onRetryVault={() => setVaultReloadNonce((n) => n + 1)}
          onClearError={() => setLockError(null)}
        />
      ) : (
        <div className="museum-shell">
          <TopBar
            totalKits={totalKits}
            totalComponents={totalComponents}
            matchedKits={filteredKitResults.length}
            matchedComponents={matchedComponentsCount}
            hasActiveFilter={hasActiveFilter}
            viewMode={viewMode}
            searchQuery={searchQuery}
            sceneFilter={sceneFilter}
            canvasTheme={canvasTheme}
            onViewModeChange={(mode) => {
              setViewMode(mode);
              setMobileSidebarOpen(false);
            }}
            onSearchChange={setSearchQuery}
            onSceneChange={setSceneFilter}
            onCanvasToggle={() =>
              setCanvasTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
            }
            onLock={handleLock}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />

          {viewMode === 'kits' ? (
            <div className="museum-body museum-body--kits">
              <KitSidebar
                totalKits={totalKits}
                entries={sidebarEntries}
                activeKitId={effectiveKitId}
                mobileOpen={mobileSidebarOpen}
                onSelectKit={(kitId) => setSelectedKitId(kitId)}
                onCloseMobile={() => setMobileSidebarOpen(false)}
                onResetFilters={handleResetFilters}
              />

              <main className="museum-main">
                {totalKits === 0 ? (
                  <section className="empty-stage">
                    <div className="empty-stage-icon">
                      <Layers size={26} />
                    </div>
                    <h2>组件博物馆金库已就绪</h2>
                    <p>
                      当前加密金库尚未收录风格套装（0 套）。向仓库 <code>kits/</code>{' '}
                      合入风格套装并执行构建后，所有组件将自动加密并在解锁后呈现于此。
                    </p>
                  </section>
                ) : !activeKitResult ? (
                  <section className="empty-stage">
                    <div className="empty-stage-icon">
                      <Sparkles size={26} />
                    </div>
                    <h2>没有找到匹配的风格套装或组件</h2>
                    <p>当前搜索关键词或场景筛选条件下无匹配项，可点击下方按钮快速恢复。</p>
                    <button
                      type="button"
                      className="reset-filter-btn"
                      onClick={handleResetFilters}
                    >
                      <RotateCcw size={14} />
                      重置筛选条件
                    </button>
                  </section>
                ) : (
                  <>
                    <section className="kit-hero-banner">
                      <div className="kit-hero-top">
                        <div className="kit-hero-meta-badges">
                          <span className="hero-pill hero-pill--faction">
                            {getFactionLabel(activeKitResult.kit.group)}
                          </span>
                          <span className="hero-pill">
                            {activeKitResult.kit.mode === 'dark' ? '暗夜主题' : '明亮主题'}
                          </span>
                          {activeKitResult.kit.scenes.includes('ecommerce') ? (
                            <span className="hero-pill">电商适用</span>
                          ) : null}
                          {activeKitResult.kit.scenes.includes('showcase') ? (
                            <span className="hero-pill">宣传适用</span>
                          ) : null}
                          {activeKitResult.kit.cssPrefix ? (
                            <span className="hero-pill hero-pill--mono">
                              {activeKitResult.kit.cssPrefix}
                            </span>
                          ) : null}
                        </div>

                        <span className="kit-hero-count">
                          展示 {activeKitResult.components.length} /{' '}
                          {activeKitResult.kit.components.length} 个微交互组件
                        </span>
                      </div>

                      <div className="kit-hero-heading">
                        <h1 className="kit-hero-title">{activeKitResult.kit.name}</h1>
                        {activeKitResult.kit.nameEn ? (
                          <span className="kit-hero-en">{activeKitResult.kit.nameEn}</span>
                        ) : null}
                      </div>

                      {activeKitResult.kit.description ? (
                        <p className="kit-hero-desc">{activeKitResult.kit.description}</p>
                      ) : null}

                      <div className="kit-hero-bottom">
                        {activeKitResult.kit.styleTags.length > 0 ? (
                          <div className="kit-tag-list">
                            {activeKitResult.kit.styleTags.map((tag) => (
                              <span key={tag} className="kit-style-tag">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        <div className="kit-palette-chips" aria-label="套装主色板">
                          <Palette size={13} className="palette-icon" aria-hidden="true" />
                          {(
                            [
                              ['BG', activeKitResult.kit.palette.bg],
                              ['SURFACE', activeKitResult.kit.palette.surface],
                              ['ACCENT', activeKitResult.kit.palette.accent],
                              ['TEXT', activeKitResult.kit.palette.text],
                            ] as const
                          ).map(([label, hex]) => (
                            <button
                              key={label}
                              type="button"
                              className="palette-chip"
                              onClick={() => void handleCopyHex(label, hex)}
                              title={`点击复制 ${label} 色值 ${hex}`}
                            >
                              <span
                                className="palette-chip-dot"
                                style={{ backgroundColor: hex }}
                              />
                              <span className="palette-chip-hex">{hex}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </section>

                    <section className="gallery-grid" aria-label="套装组件实时预览列表">
                      {activeKitResult.components.map((component) => (
                        <ComponentCard
                          key={`${activeKitResult.kit.id}-${component.slug}`}
                          kit={activeKitResult.kit}
                          component={component}
                          canvasTheme={canvasTheme}
                          onNotify={notify}
                        />
                      ))}
                    </section>
                  </>
                )}
              </main>
            </div>
          ) : (
            <div className="museum-body museum-body--category">
              <main className="museum-main museum-main--wide">
                <CategoryBar
                  activeCategory={effectiveCategory}
                  countsByCategory={countsByCategory}
                  extraCategories={extraCategories}
                  onSelectCategory={(cat) => setActiveCategory(cat)}
                />

                <section className="category-hero-bar">
                  <div>
                    <span className="category-hero-eyebrow">
                      CROSS-KIT COMPARISON · {getCategoryLabelEn(effectiveCategory)}
                    </span>
                    <h1 className="category-hero-title">
                      {getCategoryLabel(effectiveCategory)}
                    </h1>
                  </div>
                  <div className="category-hero-count">
                    共 <strong>{activeCategoryPairs.length}</strong> 个跨风格变体横向对比
                  </div>
                </section>

                {totalKits === 0 ? (
                  <section className="empty-stage">
                    <div className="empty-stage-icon">
                      <LayoutGrid size={26} />
                    </div>
                    <h2>组件博物馆金库已就绪</h2>
                    <p>
                      当前加密金库尚未收录风格套装（0 套）。10 大标准组件槽位已就位，待套装合入构建后即可横向对比试玩。
                    </p>
                  </section>
                ) : activeCategoryPairs.length === 0 ? (
                  <section className="empty-stage">
                    <div className="empty-stage-icon">
                      <LayoutGrid size={26} />
                    </div>
                    <h2>当前类别下暂无匹配组件</h2>
                    <p>请尝试切换其他组件类别，或重置顶部关键词与场景筛选。</p>
                    {hasActiveFilter ? (
                      <button
                        type="button"
                        className="reset-filter-btn"
                        onClick={handleResetFilters}
                      >
                        <RotateCcw size={14} />
                        重置筛选条件
                      </button>
                    ) : null}
                  </section>
                ) : (
                  <section className="gallery-grid" aria-label="跨风格组件横向对比列表">
                    {activeCategoryPairs.map(({ kit, component }) => (
                      <ComponentCard
                        key={`${kit.id}-${component.slug}`}
                        kit={kit}
                        component={component}
                        canvasTheme={canvasTheme}
                        showKitBadge
                        onJumpToKit={handleJumpToKit}
                        onNotify={notify}
                      />
                    ))}
                  </section>
                )}
              </main>
            </div>
          )}
        </div>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

export default App;
