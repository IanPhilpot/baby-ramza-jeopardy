export type AppState =
  | 'introHidden'
  | 'introRevealValues'
  | 'introRevealCategories'
  | 'boardReady'
  | 'tileQuestionOpen'
  | 'tileAnswerOpen'
  | 'tileClosing';

export type TileStatus = 'unrevealed' | 'available' | 'questionOpen' | 'answerOpen' | 'usedBlank';

export type GameTile = {
  id: string;
  value: number;
  question: string;
  answer: string;
  shortcutKey: string;
  rowOrder?: number;
  categoryOrder?: number;
};

export type GameCategory = {
  title: string;
  tiles: GameTile[];
};

export type GameData = {
  categories: GameCategory[];
};

export type TilePosition = {
  xPercent: number;
  yPercent: number;
};
