import { normalizeCategory, sanitizeCategoryToken } from './categories';
import type { SceneFilter, ViewMode } from '../types/vault';

export interface HashRouteState {
  view: ViewMode;
  kit: string;
  cat: string;
  scene: SceneFilter;
  q: string;
}

export function parseHashRoute(rawHash: string): HashRouteState {
  const defaults: HashRouteState = {
    view: 'kits',
    kit: '',
    cat: 'navbar',
    scene: 'all',
    q: '',
  };

  if (!rawHash || typeof rawHash !== 'string') {
    return defaults;
  }

  const cleaned = rawHash.replace(/^#/, '').replace(/^[/?]+/, '');
  if (!cleaned) {
    return defaults;
  }

  try {
    const params = new URLSearchParams(cleaned);
    const rawView = (params.get('view') ?? '').trim().toLowerCase();
    const view: ViewMode = rawView === 'category' ? 'category' : 'kits';

    const kit = (params.get('kit') ?? '').trim();

    const rawCat = sanitizeCategoryToken(params.get('cat') ?? '');
    const cat = rawCat ? normalizeCategory(rawCat) : 'navbar';

    const rawScene = (params.get('scene') ?? '').trim().toLowerCase();
    const scene: SceneFilter =
      rawScene === 'ecommerce' || rawScene === 'showcase' ? rawScene : 'all';

    const q = params.get('q') ?? '';

    return { view, kit, cat, scene, q };
  } catch {
    return defaults;
  }
}

export function serializeHashRoute(state: HashRouteState): string {
  const params = new URLSearchParams();
  if (state.view === 'category') {
    params.set('view', 'category');
    params.set('cat', state.cat || 'navbar');
  } else {
    params.set('view', 'kit');
    if (state.kit) {
      params.set('kit', state.kit);
    }
  }

  if (state.scene !== 'all') {
    params.set('scene', state.scene);
  }

  const trimmedQuery = state.q.trim();
  if (trimmedQuery.length > 0) {
    params.set('q', trimmedQuery);
  }

  return params.toString();
}
