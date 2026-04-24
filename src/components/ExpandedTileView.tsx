import { gameConfig } from '../config';
import type { AppState, GameTile, TilePosition } from '../types';

type ExpandedTileViewProps = {
  tile: GameTile | null;
  appState: AppState;
  position: TilePosition;
  onAdvance: () => void;
};

export function ExpandedTileView({ tile, appState, position, onAdvance }: ExpandedTileViewProps) {
  if (!tile) return null;

  const showingAnswer = appState === 'tileAnswerOpen' || appState === 'tileClosing';
  const isClosing = appState === 'tileClosing';
  const answer = tile.answer.trim() || gameConfig.blankAnswerFallback;

  return (
    <button
      className={`expanded-tile ${isClosing ? 'expanded-tile--closing' : 'expanded-tile--open'}`}
      onClick={(event) => {
        event.stopPropagation();
        onAdvance();
      }}
      style={{
        transformOrigin: `${position.xPercent}% ${position.yPercent}%`,
      }}
      type="button"
      aria-label={showingAnswer ? 'Close answer' : 'Reveal answer'}
    >
      <div className="expanded-tile__chrome">
        <div className="expanded-tile__category">{tile.value}</div>
        <div className={`expanded-tile__content ${showingAnswer ? 'expanded-tile__content--answer' : ''}`} key={showingAnswer ? 'answer' : 'question'}>
          {showingAnswer ? answer : tile.question}
        </div>
      </div>
    </button>
  );
}
