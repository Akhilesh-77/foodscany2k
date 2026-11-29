import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type UIStrings } from '../data/translations';
import type {
  ComparisonRecord,
  DietaryTag,
  ScanHistoryItem,
  ToastMessage,
  UserSettings,
} from '../types';

const STORAGE_KEYS = {
  settings: 'foodscan_y2k_settings_v1',
  history: 'foodscan_y2k_history_v1',
  saved: 'foodscan_y2k_saved_v1',
  favourites: 'foodscan_y2k_favourites_v1',
  comparisons: 'foodscan_y2k_comparisons_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'Alex',
  hasCompletedOnboarding: false,
  dietaryPreferences: ['Lower Sugar'],
  language: 'en',
  theme: 'light',
  reduceMotion: false,
  highContrast: false,
  largeText: false,
};

const INITIAL_DEMO_HISTORY: ScanHistoryItem[] = [
  {
    id: 'seed-1',
    productId: 'zenith-matcha-sticks',
    scannedAt: '2026-11-29T09:15:00.000Z',
    method: 'barcode',
  },
  {
    id: 'seed-2',
    productId: 'yuzu-spark-soda',
    scannedAt: '2026-11-28T16:40:00.000Z',
    method: 'demo',
  },
  {
    id: 'seed-3',
    productId: 'berry-crunch-oat-bar',
    scannedAt: '2026-11-28T11:20:00.000Z',
    method: 'label',
  },
];

const INITIAL_DEMO_SAVED = ['yuzu-spark-soda', 'berry-crunch-oat-bar', 'berry-bliss-yogurt'];
const INITIAL_DEMO_FAVOURITES = ['yuzu-spark-soda', 'berry-crunch-oat-bar'];

const INITIAL_DEMO_COMPARISONS: ComparisonRecord[] = [
  {
    id: 'comp-seed-1',
    productAId: 'kettle-cult-sea-salt',
    productBId: 'cloud-pop-lentil-crisps',
    createdAt: '2026-11-28T18:05:00.000Z',
    note: 'Savoury crunch comparison: fried potato vs air-popped lentil crisps',
  },
  {
    id: 'comp-seed-2',
    productAId: 'neon-peach-energy',
    productBId: 'yuzu-spark-soda',
    createdAt: '2026-11-27T14:22:00.000Z',
    note: 'Canned fizz sugar & calorie comparison',
  },
];

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  settings: UserSettings;
  t: UIStrings;
  history: ScanHistoryItem[];
  savedIds: string[];
  favouriteIds: string[];
  comparisons: ComparisonRecord[];
  toasts: ToastMessage[];
  updateSettings: (patch: Partial<UserSettings>) => void;
  toggleDietaryPreference: (tag: DietaryTag) => void;
  recordScan: (productId: string, method: ScanHistoryItem['method']) => void;
  removeHistoryItem: (id: string) => void;
  clearHistory: () => void;
  toggleSaved: (productId: string) => void;
  toggleFavourite: (productId: string) => void;
  saveComparison: (productAId: string, productBId: string, note: string) => void;
  removeComparison: (id: string) => void;
  resetCollection: () => void;
  restoreDemoData: () => void;
  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<UserSettings>(() =>
    readJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [history, setHistory] = useState<ScanHistoryItem[]>(() =>
    readJSON(STORAGE_KEYS.history, INITIAL_DEMO_HISTORY)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readJSON(STORAGE_KEYS.saved, INITIAL_DEMO_SAVED)
  );
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() =>
    readJSON(STORAGE_KEYS.favourites, INITIAL_DEMO_FAVOURITES)
  );
  const [comparisons, setComparisons] = useState<ComparisonRecord[]>(() =>
    readJSON(STORAGE_KEYS.comparisons, INITIAL_DEMO_COMPARISONS)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favourites, JSON.stringify(favouriteIds));
  }, [favouriteIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.comparisons, JSON.stringify(comparisons));
  }, [comparisons]);

  // Apply Theme & Accessibility classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        settings.theme === 'dark' || (settings.theme === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);

    root.classList.toggle('reduce-motion', settings.reduceMotion);
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('large-text', settings.largeText);

    return () => {
      mediaQuery.removeEventListener('change', applyTheme);
    };
  }, [settings.theme, settings.reduceMotion, settings.highContrast, settings.largeText]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleDietaryPreference = useCallback((tag: DietaryTag) => {
    setSettings((prev) => {
      const exists = prev.dietaryPreferences.includes(tag);
      const next = exists
        ? prev.dietaryPreferences.filter((item) => item !== tag)
        : [...prev.dietaryPreferences, tag];
      return { ...prev, dietaryPreferences: next };
    });
  }, []);

  const recordScan = useCallback((productId: string, method: ScanHistoryItem['method']) => {
    const entry: ScanHistoryItem = {
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId,
      scannedAt: new Date().toISOString(),
      method,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 40));
  }, []);

  const removeHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    showToast('Scan history cleared', 'info');
  }, [showToast]);

  const toggleSaved = useCallback(
    (productId: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from saved snacks' : 'Saved to My Collection', 'success');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const toggleFavourite = useCallback(
    (productId: string) => {
      setFavouriteIds((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from favourites' : 'Added to favourites', 'success');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const saveComparison = useCallback(
    (productAId: string, productBId: string, note: string) => {
      const record: ComparisonRecord = {
        id: `comp-${Date.now()}`,
        productAId,
        productBId,
        createdAt: new Date().toISOString(),
        note,
      };
      setComparisons((prev) => [record, ...prev].slice(0, 25));
      showToast('Comparison saved to My Collection', 'success');
    },
    [showToast]
  );

  const removeComparison = useCallback(
    (id: string) => {
      setComparisons((prev) => prev.filter((item) => item.id !== id));
      showToast('Comparison removed', 'info');
    },
    [showToast]
  );

  const resetCollection = useCallback(() => {
    setSavedIds([]);
    setFavouriteIds([]);
    setComparisons([]);
    showToast('Saved products and comparisons cleared', 'info');
  }, [showToast]);

  const restoreDemoData = useCallback(() => {
    setHistory(INITIAL_DEMO_HISTORY);
    setSavedIds(INITIAL_DEMO_SAVED);
    setFavouriteIds(INITIAL_DEMO_FAVOURITES);
    setComparisons(INITIAL_DEMO_COMPARISONS);
    showToast('Demo scan history and collection restored', 'success');
  }, [showToast]);

  const value: AppContextValue = {
    settings,
    t: TRANSLATIONS[settings.language],
    history,
    savedIds,
    favouriteIds,
    comparisons,
    toasts,
    updateSettings,
    toggleDietaryPreference,
    recordScan,
    removeHistoryItem,
    clearHistory,
    toggleSaved,
    toggleFavourite,
    saveComparison,
    removeComparison,
    resetCollection,
    restoreDemoData,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
