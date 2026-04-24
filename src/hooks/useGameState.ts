import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gameConfig } from '../config';
import type { AppState, GameData, GameTile, TilePosition, TileStatus } from '../types';

const buildInitialTileStates = (data: GameData): Record<string, TileStatus> =>
  Object.fromEntries(data.categories.flatMap((category) => category.tiles.map((tile) => [tile.id, 'unrevealed'])));

export function useGameState(data: GameData, playSound: (sound: 'ding' | 'timeUp' | 'whoosh' | 'answer' | 'collapse') => void) {
  const allTiles = useMemo(() => data.categories.flatMap((category) => category.tiles), [data]);
  const [appState, setAppState] = useState<AppState>('introHidden');
  const [visibleValueCount, setVisibleValueCount] = useState(0);
  const [focusedCategoryIndex, setFocusedCategoryIndex] = useState(0);
  const [tileStates, setTileStates] = useState<Record<string, TileStatus>>(() => buildInitialTileStates(data));
  const [activeTileId, setActiveTileId] = useState<string | null>(null);
  const [activeTilePosition, setActiveTilePosition] = useState<TilePosition>({ xPercent: 50, yPercent: 50 });
  const closeTimerRef = useRef<number | null>(null);

  const activeTile = useMemo(
    () => (activeTileId ? allTiles.find((tile) => tile.id === activeTileId) ?? null : null),
    [activeTileId, allTiles],
  );

  useEffect(() => {
    if (appState !== 'introRevealValues') return;

    const timeouts = allTiles.map((_, index) =>
      window.setTimeout(() => {
        setVisibleValueCount((current) => Math.max(current, index + 1));
      }, index * gameConfig.valueRevealStaggerMs),
    );

    return () => timeouts.forEach(window.clearTimeout);
  }, [allTiles, appState]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const setAllTilesAvailable = useCallback(() => {
    setTileStates(Object.fromEntries(allTiles.map((tile) => [tile.id, 'available'])));
  }, [allTiles]);

  const advance = useCallback(() => {
    if (appState === 'introHidden') {
      setAppState('introRevealValues');
      return;
    }

    if (appState === 'introRevealValues') {
      if (visibleValueCount < allTiles.length) return;
      setFocusedCategoryIndex(0);
      setAppState('introRevealCategories');
      void playSound('ding');
      return;
    }

    if (appState === 'introRevealCategories') {
      if (focusedCategoryIndex < data.categories.length - 1) {
        setFocusedCategoryIndex((index) => index + 1);
        void playSound('ding');
        return;
      }

      setAllTilesAvailable();
      setAppState('boardReady');
      return;
    }

    if (appState === 'tileQuestionOpen') {
      setTileStates((current) => (activeTileId ? { ...current, [activeTileId]: 'answerOpen' } : current));
      setAppState('tileAnswerOpen');
      void playSound('answer');
      return;
    }

    if (appState === 'tileAnswerOpen') {
      setAppState('tileClosing');
      void playSound('collapse');

      closeTimerRef.current = window.setTimeout(() => {
        if (activeTileId) {
          setTileStates((current) => ({ ...current, [activeTileId]: 'usedBlank' }));
        }
        setActiveTileId(null);
        setAppState('boardReady');
      }, gameConfig.tileCloseMs);
    }
  }, [
    activeTileId,
    allTiles.length,
    appState,
    data.categories.length,
    focusedCategoryIndex,
    playSound,
    setAllTilesAvailable,
    visibleValueCount,
  ]);

  const openTile = useCallback(
    (tile: GameTile, position: TilePosition) => {
      if (appState !== 'boardReady') return;

      if (tileStates[tile.id] === 'usedBlank') {
        setTileStates((current) => ({ ...current, [tile.id]: 'available' }));
        return;
      }

      if (tileStates[tile.id] !== 'available') return;

      setActiveTileId(tile.id);
      setActiveTilePosition(position);
      setTileStates((current) => ({ ...current, [tile.id]: 'questionOpen' }));
      setAppState('tileQuestionOpen');
      void playSound('whoosh');
    },
    [appState, playSound, tileStates],
  );

  const cancelOpenTile = useCallback(() => {
    if (!activeTileId || (appState !== 'tileQuestionOpen' && appState !== 'tileAnswerOpen' && appState !== 'tileClosing')) {
      return;
    }

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    setTileStates((current) => ({ ...current, [activeTileId]: 'available' }));
    setActiveTileId(null);
    setAppState('boardReady');
  }, [activeTileId, appState]);

  const activateShortcut = useCallback(
    (key: string) => {
      if (appState !== 'boardReady' || key === '0') return;

      const tile = allTiles.find((candidate) => candidate.shortcutKey.toUpperCase() === key.toUpperCase());
      if (!tile || tileStates[tile.id] !== 'available') return;

      const categoryIndex = data.categories.findIndex((category) => category.tiles.some((item) => item.id === tile.id));
      const rowIndex = data.categories[categoryIndex]?.tiles.findIndex((item) => item.id === tile.id) ?? 0;
      openTile(tile, {
        xPercent: ((categoryIndex + 0.5) / 5) * 100,
        yPercent: (((rowIndex + 1) + 0.5) / 6) * 100,
      });
    },
    [allTiles, appState, data.categories, openTile, tileStates],
  );

  return {
    appState,
    visibleValueCount,
    focusedCategoryIndex,
    tileStates,
    activeTile,
    activeTilePosition,
    advance,
    openTile,
    cancelOpenTile,
    activateShortcut,
  };
}
