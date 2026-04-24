import gameData from './data/gameData.json';
import { GameBoard } from './components/GameBoard';
import { useGameState } from './hooks/useGameState';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useSoundEffects } from './hooks/useSoundEffects';
import type { GameData } from './types';

const typedGameData = gameData as GameData;

function App() {
  const { soundsEnabled, setSoundsEnabled, playSound, unlock } = useSoundEffects();
  const game = useGameState(typedGameData, playSound);

  const handleAdvance = () => {
    void unlock();
    game.advance();
  };

  const handleAppClick = () => {
    if (game.appState !== 'boardReady') {
      handleAdvance();
    }
  };

  useKeyboardControls({
    onAdvance: handleAdvance,
    onEscape: game.cancelOpenTile,
    onShortcut: game.activateShortcut,
    onTimeUp: () => {
      void playSound('timeUp');
    },
  });

  return (
    <main className="app-shell" onClick={handleAppClick}>
      <div className="stage-lights" aria-hidden="true" />
      <div className="app-topbar">
        <div className="brand-mark" aria-hidden="true">
          Baby Quiz
        </div>
        <button
          className={`sound-toggle ${soundsEnabled ? 'sound-toggle--on' : ''}`}
          onClick={(event) => {
            event.stopPropagation();
            setSoundsEnabled((enabled) => !enabled);
          }}
          type="button"
          aria-label={soundsEnabled ? 'Disable sounds' : 'Enable sounds'}
          title={soundsEnabled ? 'Disable sounds' : 'Enable sounds'}
        >
          SFX
        </button>
      </div>
      <GameBoard
        data={typedGameData}
        appState={game.appState}
        visibleValueCount={game.visibleValueCount}
        focusedCategoryIndex={game.focusedCategoryIndex}
        tileStates={game.tileStates}
        activeTile={game.activeTile}
        activeTilePosition={game.activeTilePosition}
        onTileActivate={game.openTile}
        onAdvance={handleAdvance}
      />
    </main>
  );
}

export default App;
