import type { GameCategory } from '../types';

type CategoryHeaderRowProps = {
  categories: GameCategory[];
  revealTitles: boolean;
};

export function CategoryHeaderRow({ categories, revealTitles }: CategoryHeaderRowProps) {
  return (
    <>
      {categories.map((category) => (
        <div className="category-header" key={category.title}>
          <span>{revealTitles ? category.title : ''}</span>
        </div>
      ))}
    </>
  );
}
