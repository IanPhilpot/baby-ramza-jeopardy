import { useEffect } from 'react';

type KeyboardControls = {
  onAdvance: () => void;
  onEscape: () => void;
  onShortcut: (key: string) => void;
  onTimeUp: () => void;
};

export function useKeyboardControls({ onAdvance, onEscape, onShortcut, onTimeUp }: KeyboardControls) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (isTyping) return;

      if (event.code === 'Space') {
        event.preventDefault();
        event.stopPropagation();
        onAdvance();
        return;
      }

      if (event.key === 'Escape') {
        onEscape();
        return;
      }

      if (event.key === '0') {
        onTimeUp();
        return;
      }

      if (/^[a-z]$/i.test(event.key)) {
        onShortcut(event.key.toUpperCase());
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'Space') {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
    };
  }, [onAdvance, onEscape, onShortcut, onTimeUp]);
}
