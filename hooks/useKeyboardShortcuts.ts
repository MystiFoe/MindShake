
import { useEffect } from 'react';

interface ShortcutActions {
  onSearch: () => void;
  onNewMemory: () => void;
  onShowShortcuts: () => void;
  onCloseModals: () => void;
}

export function useKeyboardShortcuts(actions: ShortcutActions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;

      if (isMod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        actions.onSearch();
      }

      if (isMod && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        actions.onNewMemory();
      }

      if (isMod && e.key === '/') {
        e.preventDefault();
        actions.onShowShortcuts();
      }

      if (e.key === 'Escape') {
        actions.onCloseModals();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [actions]);
}
