import categoryMapData from './categoryMap.json';
import type { CanonicalCategoryId, KitGroupId } from '../types/vault';

export interface CategoryDefinition {
  id: CanonicalCategoryId;
  label: string;
  labelEn: string;
  slotSlug: string;
  aliases: string[];
}

export interface FactionDefinition {
  id: KitGroupId;
  label: string;
  labelEn: string;
  accent: string;
}

export const FACTIONS: readonly FactionDefinition[] = [
  {
    id: 'group-a-tech',
    label: '科技暗夜派',
    labelEn: 'TECH & CYBER',
    accent: '#22d3ee',
  },
  {
    id: 'group-b-editorial',
    label: '极简高奢派',
    labelEn: 'EDITORIAL & LUXURY',
    accent: '#d8b878',
  },
  {
    id: 'group-c-playful',
    label: '潮酷多巴胺派',
    labelEn: 'PLAYFUL & TACTILE',
    accent: '#fb7185',
  },
  {
    id: 'group-d-heritage',
    label: '东方复古工业派',
    labelEn: 'HERITAGE & CRAFT',
    accent: '#e89c4a',
  },
] as const;

export const FACTION_MAP: ReadonlyMap<string, FactionDefinition> = new Map(
  FACTIONS.map((f) => [f.id, f])
);

export const CANONICAL_CATEGORIES: readonly CategoryDefinition[] =
  categoryMapData.categories as CategoryDefinition[];

export const CANONICAL_CATEGORY_IDS: readonly CanonicalCategoryId[] = CANONICAL_CATEGORIES.map(
  (c) => c.id
);

export const CANONICAL_CATEGORY_SET: ReadonlySet<string> = new Set(CANONICAL_CATEGORY_IDS);

export const CANONICAL_CATEGORY_MAP: ReadonlyMap<string, CategoryDefinition> = new Map(
  CANONICAL_CATEGORIES.map((c) => [c.id, c])
);

export function sanitizeCategoryToken(value?: string | null): string {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const exactAliasToId = new Map<string, CanonicalCategoryId>();
const aliasesById = new Map<CanonicalCategoryId, Set<string>>();

for (const cat of CANONICAL_CATEGORIES) {
  const aliasSet = new Set<string>();
  for (const alias of cat.aliases) {
    const clean = sanitizeCategoryToken(alias);
    if (clean) {
      exactAliasToId.set(clean, cat.id);
      aliasSet.add(clean);
    }
  }
  aliasesById.set(cat.id, aliasSet);
}

const TOKEN_PRIORITY: readonly CanonicalCategoryId[] =
  (categoryMapData.tokenPriority as CanonicalCategoryId[]) ?? CANONICAL_CATEGORY_IDS;

function matchByTokens(sanitized: string): CanonicalCategoryId | null {
  if (!sanitized) return null;
  const tokens = sanitized.split('-').filter(Boolean);
  if (tokens.length === 0) return null;
  for (const catId of TOKEN_PRIORITY) {
    const aliasSet = aliasesById.get(catId);
    if (!aliasSet) continue;
    for (const token of tokens) {
      if (aliasSet.has(token)) {
        return catId;
      }
    }
  }
  return null;
}

export function normalizeCategory(category?: string | null, slug?: string | null): string {
  const cleanCat = sanitizeCategoryToken(category);
  const cleanSlug = sanitizeCategoryToken(slug);

  if (cleanCat) {
    const exactCat = exactAliasToId.get(cleanCat);
    if (exactCat) return exactCat;
  }
  if (cleanSlug) {
    const exactSlug = exactAliasToId.get(cleanSlug);
    if (exactSlug) return exactSlug;
  }

  const byCatToken = matchByTokens(cleanCat);
  if (byCatToken) return byCatToken;

  const bySlugToken = matchByTokens(cleanSlug);
  if (bySlugToken) return bySlugToken;

  return cleanCat || 'other';
}

export function normalizeCategoryParam(
  rawCat?: string | null,
  extraValidCategories?: ReadonlySet<string>
): string {
  const clean = sanitizeCategoryToken(rawCat);
  if (!clean) return 'navbar';

  const exact = exactAliasToId.get(clean);
  if (exact) return exact;

  const byToken = matchByTokens(clean);
  if (byToken) return byToken;

  if (extraValidCategories && extraValidCategories.has(clean)) {
    return clean;
  }

  return 'navbar';
}

export function getCategoryLabel(categoryId: string): string {
  return CANONICAL_CATEGORY_MAP.get(categoryId)?.label ?? categoryId;
}

export function getCategoryLabelEn(categoryId: string): string {
  return CANONICAL_CATEGORY_MAP.get(categoryId)?.labelEn ?? categoryId.toUpperCase();
}

export function getFactionLabel(groupId: string): string {
  return FACTION_MAP.get(groupId)?.label ?? '其他风格派系';
}
