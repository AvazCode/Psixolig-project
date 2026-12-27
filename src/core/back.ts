import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

// Makes the browser's back button and Android's back gesture move inside the app.
// The open screen with the highest level handles the press.
export const BACK_LEVEL = { app: 0, panel: 1, page: 2 };

type Entry = { level: number; run: () => void };

const entries: Entry[] = [];
const isWeb = Platform.OS === 'web';

function getTopEntry(): Entry | undefined {
  return entries.reduce<Entry | undefined>(
    (top, entry) => (!top || entry.level >= top.level ? entry : top),
    undefined,
  );
}

// On the web one extra history entry is kept while there is somewhere to go back to,
// so that pressing back removes that entry instead of leaving the site.
let hasGuard = isWeb && Boolean(window.history.state?.isBackGuard);

function addGuard() {
  if (!isWeb || hasGuard || entries.length === 0) return;
  window.history.pushState({ isBackGuard: true }, '');
  hasGuard = true;
}

if (isWeb) {
  window.addEventListener('popstate', () => {
    if (window.history.state?.isBackGuard) return; // the forward button was pressed
    hasGuard = false;
    const entry = getTopEntry();
    if (entry) {
      entry.run();
      setTimeout(addGuard);
    } else {
      window.history.back();
    }
  });
} else {
  BackHandler.addEventListener('hardwareBackPress', () => {
    const entry = getTopEntry();
    entry?.run();
    return entry !== undefined;
  });
}

// Pass null while there is nothing to go back to.
export function useBack(onBack: (() => void) | null, level: number) {
  const latest = useRef(onBack);
  const isActive = onBack !== null;

  useEffect(() => {
    latest.current = onBack;
  });

  useEffect(() => {
    if (!isActive) return;
    const entry: Entry = { level, run: () => latest.current?.() };
    entries.push(entry);
    addGuard();
    return () => {
      entries.splice(entries.indexOf(entry), 1);
    };
  }, [isActive, level]);
}
