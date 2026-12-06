import { CANONICAL_CATEGORIES, getCategoryLabel } from '../lib/categories';

export interface CategoryBarProps {
  activeCategory: string;
  countsByCategory: ReadonlyMap<string, number>;
  extraCategories: string[];
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryBar({
  activeCategory,
  countsByCategory,
  extraCategories,
  onSelectCategory,
}: CategoryBarProps) {
  return (
    <div className="category-bar" role="toolbar" aria-label="组件类别横向对比切换">
      {CANONICAL_CATEGORIES.map((cat) => {
        const count = countsByCategory.get(cat.id) ?? 0;
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            data-testid={`category-pill-${cat.id}`}
            className={`category-pill${isActive ? ' is-active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onSelectCategory(cat.id)}
          >
            <span className="category-pill-label">{cat.label}</span>
            <span className="category-pill-count">{count}</span>
          </button>
        );
      })}

      {extraCategories.map((extraId) => {
        const count = countsByCategory.get(extraId) ?? 0;
        if (count === 0 && activeCategory !== extraId) return null;
        const isActive = activeCategory === extraId;
        return (
          <button
            key={extraId}
            type="button"
            data-testid={`category-pill-${extraId}`}
            className={`category-pill${isActive ? ' is-active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onSelectCategory(extraId)}
          >
            <span className="category-pill-label">{getCategoryLabel(extraId)}</span>
            <span className="category-pill-count">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
