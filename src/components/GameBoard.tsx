import { CategoryHeaderFocusOverlay } from './CategoryHeaderFocusOverlay';
import { CategoryHeaderRow } from './CategoryHeaderRow';
import { ExpandedTileView } from './ExpandedTileView';
import { ValueTile } from './ValueTile';
import type { AppState, GameData, GameTile, TilePosition, TileStatus } from '../types';

type GameBoardProps = {
  data: GameData;
  appState: AppState;
  visibleValueCount: number;
  focusedCategoryIndex: number;
  tileStates: Record<string, TileStatus>;
  activeTile: GameTile | null;
  activeTilePosition: TilePosition;
  onTileActivate: (tile: GameTile, position: TilePosition) => void;
  onAdvance: () => void;
};

export function GameBoard({
  data,
  appState,
  visibleValueCount,
  focusedCategoryIndex,
  tileStates,
  activeTile,
  activeTilePosition,
  onTileActivate,
  onAdvance,
}: GameBoardProps) {
  const revealTitles = appState === 'boardReady' || appState.startsWith('tile');
  const revealShortcuts = appState === 'boardReady';
  const rowMajorTileIds = Array.from({ length: 5 }).flatMap((_, rowIndex) =>
    data.categories.map((category) => category.tiles[rowIndex].id),
  );

  return (
    <section className="game-board" aria-label="Baby shower quiz board">
      <div className="board-grid">
        <CategoryHeaderRow categories={data.categories} revealTitles={revealTitles} />

        {Array.from({ length: 5 }).map((_, rowIndex) =>
          data.categories.map((category) => {
            const tile = category.tiles[rowIndex];
            const rowMajorIndex = rowMajorTileIds.indexOf(tile.id);
            const revealValue = visibleValueCount > rowMajorIndex || appState === 'boardReady' || appState.startsWith('tile');

            return (
              <ValueTile
                key={tile.id}
                tile={tile}
                status={tileStates[tile.id] ?? 'unrevealed'}
                revealValue={revealValue}
                showShortcut={revealShortcuts}
                onActivate={onTileActivate}
              />
            );
          }),
        )}
      </div>

      <CategoryHeaderFocusOverlay
        categories={data.categories}
        focusedIndex={focusedCategoryIndex}
        active={appState === 'introRevealCategories'}
      />

      <ExpandedTileView tile={activeTile} appState={appState} position={activeTilePosition} onAdvance={onAdvance} />
    </section>
  );
}
