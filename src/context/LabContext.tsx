import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ACHIEVEMENTS, INITIAL_COLLECTIONS } from '../data/labContent';
import type {
  AchievementDef,
  LabWindowId,
  SnackCollection,
  VisualChime,
  WindowInstanceState,
} from '../types/lab';

const STORAGE_KEY = 'foodscan_y2k_lab_state_v2';

interface PersistedLabState {
  xp: number;
  streakDays: number;
  challengesCompleted: number;
  discoveredProductIds: string[];
  quizzesCompleted: number;
  bestQuizScore: number;
  cardsReadIds: string[];
  bookmarkedCardIds: string[];
  mysteryWins: number;
  decoderCompletedIds: string[];
  unlockedAchievementIds: string[];
  collections: SnackCollection[];
  reduceMotion: boolean;
  highContrast: boolean;
  visualFeedbackEnabled: boolean;
  activityDays: boolean[]; // 7-day pixel activity matrix (Mon..Sun)
}

const DEFAULT_PERSISTED: PersistedLabState = {
  xp: 120,
  streakDays: 3,
  challengesCompleted: 2,
  discoveredProductIds: [
    'zenith-matcha-sticks',
    'yuzu-spark-soda',
    'berry-crunch-oat-bar',
    'kettle-cult-sea-salt',
  ],
  quizzesCompleted: 0,
  bestQuizScore: 0,
  cardsReadIds: ['kc-1', 'kc-2'],
  bookmarkedCardIds: ['kc-1'],
  mysteryWins: 0,
  decoderCompletedIds: [],
  unlockedAchievementIds: ['first-scan'],
  collections: INITIAL_COLLECTIONS,
  reduceMotion: false,
  highContrast: false,
  visualFeedbackEnabled: true,
  activityDays: [true, true, false, true, true, true, true],
};

function loadPersisted(): PersistedLabState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    return { ...DEFAULT_PERSISTED, ...(JSON.parse(raw) as Partial<PersistedLabState>) };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

const DEFAULT_WINDOWS: Record<LabWindowId, WindowInstanceState> = {
  quiz: { id: 'quiz', isOpen: false, isMinimized: false, zIndex: 10, offsetX: 0, offsetY: 0 },
  cards: { id: 'cards', isOpen: false, isMinimized: false, zIndex: 11, offsetX: 20, offsetY: 16 },
  mystery: { id: 'mystery', isOpen: false, isMinimized: false, zIndex: 12, offsetX: -16, offsetY: 12 },
  decoder: { id: 'decoder', isOpen: false, isMinimized: false, zIndex: 13, offsetX: 12, offsetY: -8 },
  streaks: { id: 'streaks', isOpen: false, isMinimized: false, zIndex: 14, offsetX: 16, offsetY: 16 },
  gallery: { id: 'gallery', isOpen: false, isMinimized: false, zIndex: 15, offsetX: -10, offsetY: 10 },
};

interface LabContextValue {
  state: PersistedLabState;
  windows: Record<LabWindowId, WindowInstanceState>;
  activeWindowId: LabWindowId | null;
  popupProductId: string | null;
  chimes: VisualChime[];
  eqPulseTick: number;
  recentUnlock: AchievementDef | null;
  dismissRecentUnlock: () => void;
  openWindow: (id: LabWindowId) => void;
  closeWindow: (id: LabWindowId) => void;
  minimizeWindow: (id: LabWindowId) => void;
  focusWindow: (id: LabWindowId) => void;
  moveWindow: (id: LabWindowId, offsetX: number, offsetY: number) => void;
  closeAllWindows: () => void;
  openProductPopup: (productId: string, recordDiscovery?: boolean) => void;
  closeProductPopup: () => void;
  triggerChime: (label: string, detail?: string, tone?: VisualChime['tone']) => void;
  recordQuizFinish: (score: number, total: number) => void;
  markCardRead: (cardId: string) => void;
  toggleBookmarkCard: (cardId: string) => void;
  recordMysteryWin: (productId: string, points: number) => void;
  recordDecoderComplete: (missionId: string, perfect: boolean) => void;
  toggleProductInCollection: (collectionId: string, productId: string) => void;
  createCollection: (name: string, description: string, theme: SnackCollection['theme']) => void;
  deleteCollection: (collectionId: string) => void;
  toggleSetting: (key: 'reduceMotion' | 'highContrast' | 'visualFeedbackEnabled') => void;
  resetLabProgress: () => void;
}

const LabContext = createContext<LabContextValue | null>(null);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedLabState>(() => loadPersisted());
  const [windows, setWindows] = useState<Record<LabWindowId, WindowInstanceState>>(DEFAULT_WINDOWS);
  const [topZ, setTopZ] = useState(20);
  const [activeWindowId, setActiveWindowId] = useState<LabWindowId | null>(null);
  const [popupProductId, setPopupProductId] = useState<string | null>(null);
  const [chimes, setChimes] = useState<VisualChime[]>([]);
  const [eqPulseTick, setEqPulseTick] = useState(0);
  const [recentUnlock, setRecentUnlock] = useState<AchievementDef | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', state.reduceMotion);
    document.documentElement.classList.toggle('high-contrast', state.highContrast);
  }, [state.reduceMotion, state.highContrast]);

  const triggerChime = useCallback(
    (label: string, detail?: string, tone: VisualChime['tone'] = 'purple') => {
      setEqPulseTick((n) => n + 1);
      if (!state.visualFeedbackEnabled) return;
      const id = `chime-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setChimes((prev) => [...prev.slice(-2), { id, label, detail, tone }]);
      window.setTimeout(() => {
        setChimes((prev) => prev.filter((item) => item.id !== id));
      }, 2600);
    },
    [state.visualFeedbackEnabled]
  );

  // Achievement evaluator
  const evaluateAchievements = useCallback((next: PersistedLabState): PersistedLabState => {
    const unlocked = new Set(next.unlockedAchievementIds);
    let newlyUnlocked: AchievementDef | null = null;
    let bonusXp = 0;

    const totalSavedInCollections = new Set(next.collections.flatMap((c) => c.productIds)).size;

    const checks: Array<[string, boolean]> = [
      ['first-scan', next.discoveredProductIds.length >= 1],
      ['quiz-rookie', next.quizzesCompleted >= 1],
      ['card-swiper', next.cardsReadIds.length >= 5],
      ['mystery-sleuth', next.mysteryWins >= 1],
      ['label-decoder', next.decoderCompletedIds.length >= 1],
      ['collector-curator', totalSavedInCollections >= 4],
      ['streak-spark', next.streakDays >= 3 && next.challengesCompleted >= 3],
      ['lab-scientist', next.xp >= 400],
    ];

    for (const [achId, passed] of checks) {
      if (passed && !unlocked.has(achId)) {
        unlocked.add(achId);
        const def = ACHIEVEMENTS.find((a) => a.id === achId);
        if (def) {
          bonusXp += def.xpReward;
          newlyUnlocked = def;
        }
      }
    }

    if (newlyUnlocked) {
      setRecentUnlock(newlyUnlocked);
      window.setTimeout(() => {
        setRecentUnlock((curr) => (curr?.id === newlyUnlocked?.id ? null : curr));
      }, 4500);
      return {
        ...next,
        xp: next.xp + bonusXp,
        unlockedAchievementIds: Array.from(unlocked),
      };
    }
    return next;
  }, []);

  const openWindow = useCallback(
    (id: LabWindowId) => {
      const nextZ = topZ + 1;
      setTopZ(nextZ);
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], isOpen: true, isMinimized: false, zIndex: nextZ },
      }));
      setActiveWindowId(id);
      triggerChime('WINDOW OPEN', id.toUpperCase(), 'ice');
    },
    [topZ, triggerChime]
  );

  const closeWindow = useCallback((id: LabWindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false },
    }));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const minimizeWindow = useCallback((id: LabWindowId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const focusWindow = useCallback(
    (id: LabWindowId) => {
      const nextZ = topZ + 1;
      setTopZ(nextZ);
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], isMinimized: false, zIndex: nextZ },
      }));
      setActiveWindowId(id);
    },
    [topZ]
  );

  const moveWindow = useCallback((id: LabWindowId, offsetX: number, offsetY: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], offsetX, offsetY },
    }));
  }, []);

  const closeAllWindows = useCallback(() => {
    setWindows((prev) => {
      const updated = { ...prev };
      (Object.keys(updated) as LabWindowId[]).forEach((k) => {
        updated[k] = { ...updated[k], isOpen: false, isMinimized: false };
      });
      return updated;
    });
    setActiveWindowId(null);
  }, []);

  const openProductPopup = useCallback(
    (productId: string, recordDiscovery = true) => {
      setPopupProductId(productId);
      if (recordDiscovery) {
        setState((prev) => {
          const already = prev.discoveredProductIds.includes(productId);
          const next: PersistedLabState = {
            ...prev,
            xp: already ? prev.xp + 5 : prev.xp + 25,
            discoveredProductIds: already
              ? prev.discoveredProductIds
              : [productId, ...prev.discoveredProductIds],
          };
          return evaluateAchievements(next);
        });
        triggerChime('SCAN LOCK', '+25 XP · Product Inspected', 'pink');
      }
    },
    [evaluateAchievements, triggerChime]
  );

  const closeProductPopup = useCallback(() => {
    setPopupProductId(null);
  }, []);

  const recordQuizFinish = useCallback(
    (score: number, total: number) => {
      const earned = score * 35 + 25;
      setState((prev) => {
        const next: PersistedLabState = {
          ...prev,
          xp: prev.xp + earned,
          quizzesCompleted: prev.quizzesCompleted + 1,
          challengesCompleted: prev.challengesCompleted + 1,
          bestQuizScore: Math.max(prev.bestQuizScore, Math.round((score / Math.max(1, total)) * 100)),
          activityDays: [...prev.activityDays.slice(0, 6), true],
        };
        return evaluateAchievements(next);
      });
      triggerChime('ARCADE CLEAR', `${score}/${total} · +${earned} XP`, 'gold');
    },
    [evaluateAchievements, triggerChime]
  );

  const markCardRead = useCallback(
    (cardId: string) => {
      setState((prev) => {
        if (prev.cardsReadIds.includes(cardId)) return prev;
        const next: PersistedLabState = {
          ...prev,
          xp: prev.xp + 15,
          cardsReadIds: [...prev.cardsReadIds, cardId],
        };
        return evaluateAchievements(next);
      });
    },
    [evaluateAchievements]
  );

  const toggleBookmarkCard = useCallback(
    (cardId: string) => {
      setState((prev) => {
        const exists = prev.bookmarkedCardIds.includes(cardId);
        return {
          ...prev,
          bookmarkedCardIds: exists
            ? prev.bookmarkedCardIds.filter((id) => id !== cardId)
            : [...prev.bookmarkedCardIds, cardId],
        };
      });
      triggerChime('CARD SAVED', 'Updated fact deck bookmark', 'lavender' as 'purple');
    },
    [triggerChime]
  );

  const recordMysteryWin = useCallback(
    (productId: string, points: number) => {
      setState((prev) => {
        const discovered = prev.discoveredProductIds.includes(productId)
          ? prev.discoveredProductIds
          : [productId, ...prev.discoveredProductIds];
        const next: PersistedLabState = {
          ...prev,
          xp: prev.xp + points,
          mysteryWins: prev.mysteryWins + 1,
          challengesCompleted: prev.challengesCompleted + 1,
          discoveredProductIds: discovered,
          activityDays: [...prev.activityDays.slice(0, 6), true],
        };
        return evaluateAchievements(next);
      });
      triggerChime('MYSTERY SOLVED', `+${points} XP`, 'gold');
    },
    [evaluateAchievements, triggerChime]
  );

  const recordDecoderComplete = useCallback(
    (missionId: string, perfect: boolean) => {
      const pts = perfect ? 110 : 75;
      setState((prev) => {
        const list = prev.decoderCompletedIds.includes(missionId)
          ? prev.decoderCompletedIds
          : [...prev.decoderCompletedIds, missionId];
        const next: PersistedLabState = {
          ...prev,
          xp: prev.xp + pts,
          challengesCompleted: prev.challengesCompleted + 1,
          decoderCompletedIds: list,
          activityDays: [...prev.activityDays.slice(0, 6), true],
        };
        return evaluateAchievements(next);
      });
      triggerChime('LABEL DECODED', `+${pts} XP`, 'ice');
    },
    [evaluateAchievements, triggerChime]
  );

  const toggleProductInCollection = useCallback(
    (collectionId: string, productId: string) => {
      setState((prev) => {
        const collections = prev.collections.map((col) => {
          if (col.id !== collectionId) return col;
          const exists = col.productIds.includes(productId);
          return {
            ...col,
            productIds: exists
              ? col.productIds.filter((id) => id !== productId)
              : [productId, ...col.productIds],
          };
        });
        return evaluateAchievements({ ...prev, collections });
      });
      triggerChime('VAULT UPDATED', 'Collection synced locally', 'pink');
    },
    [evaluateAchievements, triggerChime]
  );

  const createCollection = useCallback(
    (name: string, description: string, theme: SnackCollection['theme']) => {
      const cleaned = name.trim();
      if (!cleaned) return;
      const newCol: SnackCollection = {
        id: `col-${Date.now()}`,
        name: cleaned,
        description: description.trim() || 'Custom snack collection',
        theme,
        productIds: [],
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 20,
        collections: [newCol, ...prev.collections],
      }));
      triggerChime('NEW FOLDER', cleaned, 'purple');
    },
    [triggerChime]
  );

  const deleteCollection = useCallback(
    (collectionId: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== collectionId),
      }));
      triggerChime('FOLDER REMOVED', undefined, 'ice');
    },
    [triggerChime]
  );

  const toggleSetting = useCallback(
    (key: 'reduceMotion' | 'highContrast' | 'visualFeedbackEnabled') => {
      setState((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const resetLabProgress = useCallback(() => {
    setState(DEFAULT_PERSISTED);
    triggerChime('LAB RESET', 'Starter progress restored', 'ice');
  }, [triggerChime]);

  return (
    <LabContext.Provider
      value={{
        state,
        windows,
        activeWindowId,
        popupProductId,
        chimes,
        eqPulseTick,
        recentUnlock,
        dismissRecentUnlock: () => setRecentUnlock(null),
        openWindow,
        closeWindow,
        minimizeWindow,
        focusWindow,
        moveWindow,
        closeAllWindows,
        openProductPopup,
        closeProductPopup,
        triggerChime,
        recordQuizFinish,
        markCardRead,
        toggleBookmarkCard,
        recordMysteryWin,
        recordDecoderComplete,
        toggleProductInCollection,
        createCollection,
        deleteCollection,
        toggleSetting,
        resetLabProgress,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export function useLab() {
  const ctx = useContext(LabContext);
  if (!ctx) throw new Error('useLab must be used inside LabProvider');
  return ctx;
}
