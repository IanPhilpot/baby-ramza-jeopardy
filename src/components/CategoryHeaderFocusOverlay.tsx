import type { GameCategory } from '../types';

type CategoryHeaderFocusOverlayProps = {
  categories: GameCategory[];
  focusedIndex: number;
  active: boolean;
};

export function CategoryHeaderFocusOverlay({ categories, focusedIndex, active }: CategoryHeaderFocusOverlayProps) {
  if (!active) return null;

  const category = categories[focusedIndex];

  return (
    <div className="category-focus-overlay" aria-hidden="true">
      <div className="category-focus-grid">
        {categories.map((item, index) => (
          <div
            className={`category-focus-slot ${index === focusedIndex ? 'category-focus-slot--active' : ''}`}
            key={item.title}
          >
            {index === focusedIndex ? (
              <div className="category-focus-card" key={category.title}>
                {category.title}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
