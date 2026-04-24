import type { GameTile, TilePosition, TileStatus } from '../types';

type ValueTileProps = {
  tile: GameTile;
  status: TileStatus;
  revealValue: boolean;
  showShortcut: boolean;
  onActivate: (tile: GameTile, position: TilePosition) => void;
};

export function ValueTile({ tile, status, revealValue, showShortcut, onActivate }: ValueTileProps) {
  const isUsed = status === 'usedBlank';
  const isOpen = status === 'questionOpen' || status === 'answerOpen';
  const canShowValue = revealValue && !isUsed && !isOpen;

  return (
    <button
      className={`value-tile ${isUsed ? 'value-tile--used' : ''} ${isOpen ? 'value-tile--open-source' : ''}`}
      onClick={(event) => {
        event.stopPropagation();
        const rect = event.currentTarget.getBoundingClientRect();
        const boardRect = event.currentTarget.closest('.game-board')?.getBoundingClientRect();
        onActivate(tile, {
          xPercent: boardRect ? ((rect.left + rect.width / 2 - boardRect.left) / boardRect.width) * 100 : 50,
          yPercent: boardRect ? ((rect.top + rect.height / 2 - boardRect.top) / boardRect.height) * 100 : 50,
        });
      }}
      type="button"
      aria-label={isUsed ? `Reset ${tile.value} point tile` : `Open ${tile.value} point tile`}
    >
      <span className="value-tile__value">{canShowValue ? tile.value : ''}</span>
      {showShortcut && canShowValue ? <span className="value-tile__shortcut">{tile.shortcutKey}</span> : null}
    </button>
  );
}
