import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useAuth } from '@/features/auth';
import { addToCompare, removeFromCompare, toggleFavorite } from '@/lib/favorites';
import { EMPTY_FILTERS, type CatalogFilters } from '@/lib/filter-state';
import { pullCloud, pushCloud, reconcileWithCloud } from '@/services/cloud/sync';
import { createShareToken, roomsMatch } from '@/services/cloud/sync-logic';
import { supabase } from '@/services/supabase/client';
import type { RealPreviewChoice, SavedRoom, SavedVisualization } from '@/types/room';

const STORAGE_KEY = 'ai-interior-state-v1';

type PersistedState = {
  favoriteIds: string[];
  compareIds: string[];
  rooms: SavedRoom[];
  activeRoomId: string | null;
  filters: CatalogFilters;
  realPreviewChoice: RealPreviewChoice;
  cachedUserId: string | null;
};

type AppStateValue = PersistedState & {
  ready: boolean;
  draftImageUri: string | null;
  setDraftImageUri: (uri: string | null) => void;
  toggleFavoriteId: (productId: string) => void;
  addCompareId: (productId: string) => void;
  removeCompareId: (productId: string) => void;
  setFilters: (filters: CatalogFilters) => void;
  setKind: (kind: CatalogFilters['kind']) => void;
  saveRoom: (input: { name: string; imageUri: string; visualization?: SavedVisualization }) => string;
  setRealPreviewChoice: (choice: RealPreviewChoice) => void;
  clearLocalData: () => void;
  ensureShareToken: (roomId: string) => string | null;
  activeImageUri: string | null;
};

const initialState: PersistedState = {
  favoriteIds: [],
  compareIds: [],
  rooms: [],
  activeRoomId: null,
  filters: EMPTY_FILTERS,
  realPreviewChoice: 'unset',
  cachedUserId: null,
};

function readChoice(value: unknown): RealPreviewChoice {
  return value === 'allow' || value === 'demo' ? value : 'unset';
}

const AppStateContext = createContext<AppStateValue | null>(null);

function createId(): string {
  return crypto.randomUUID();
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const { ready: authReady, session } = useAuth();
  const userId = session?.user.id ?? null;
  const [persisted, setPersisted] = useState<PersistedState>(initialState);
  const [ready, setReady] = useState(false);
  const [draftImageUri, setDraftImageUri] = useState<string | null>(null);
  const [syncReadyFor, setSyncReadyFor] = useState<string | null>(null);
  const persistedRef = useRef(persisted);
  const pushEnabled = useRef(true);

  useEffect(() => {
    persistedRef.current = persisted;
  }, [persisted]);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!alive) return;
        if (!raw) {
          setPersisted(initialState);
          setReady(true);
          return;
        }
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setPersisted({
          ...initialState,
          ...parsed,
          filters: { ...EMPTY_FILTERS, ...parsed.filters },
          favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds : [],
          compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds : [],
          rooms: Array.isArray(parsed.rooms) ? parsed.rooms : [],
          realPreviewChoice: readChoice(parsed.realPreviewChoice),
          cachedUserId: typeof parsed.cachedUserId === 'string' ? parsed.cachedUserId : null,
        });
        setReady(true);
      })
      .catch(() => {
        if (alive) {
          setPersisted(initialState);
          setReady(true);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persisted)).catch(() => {
      // The screens already explain that saving can fail. There is no stack trace here.
    });
  }, [persisted, ready]);

  useEffect(() => {
    if (!ready || !authReady || !userId || !supabase) return;
    let cancelled = false;
    const local = persistedRef.current;
    reconcileWithCloud(supabase, userId, {
      favoriteIds: local.favoriteIds,
      compareIds: local.compareIds,
      rooms: local.rooms,
      cachedUserId: local.cachedUserId,
    })
      .then((next) => {
        if (cancelled) return;
        setPersisted((current) => ({
          ...current,
          favoriteIds: next.favoriteIds,
          compareIds: next.compareIds,
          rooms: next.rooms,
          cachedUserId: userId,
          activeRoomId: next.rooms.some((room) => room.id === current.activeRoomId) ? current.activeRoomId : null,
        }));
        setSyncReadyFor(userId);
      })
      .catch(() => {
        if (!cancelled) setSyncReadyFor(null);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, ready, userId]);

  useEffect(() => {
    if (!ready || !userId || !supabase || syncReadyFor !== userId || !pushEnabled.current) return;
    const snapshot = {
      favoriteIds: persisted.favoriteIds,
      compareIds: persisted.compareIds,
      rooms: persisted.rooms,
    };
    const timer = setTimeout(() => {
      if (!pushEnabled.current || !supabase || !userId) return;
      pushCloud(supabase, userId, snapshot)
        .then((rooms) => {
          setPersisted((current) => {
            if (roomsMatch(current.rooms, rooms)) return current;
            const previous = current.rooms.find((room) => room.id === current.activeRoomId);
            const activeRoomId = rooms.some((room) => room.id === current.activeRoomId)
              ? current.activeRoomId
              : (rooms.find((room) => previous && room.name === previous.name && room.createdAt === previous.createdAt)?.id ??
                null);
            return { ...current, rooms, cachedUserId: userId, activeRoomId };
          });
        })
        .catch(() => {
          // Offline: the phone keeps the local copy and tries again after the next change.
        });
    }, 700);
    return () => clearTimeout(timer);
  }, [persisted.compareIds, persisted.favoriteIds, persisted.rooms, ready, syncReadyFor, userId]);

  const update = useCallback((recipe: (current: PersistedState) => PersistedState) => {
    setPersisted((current) => recipe(current));
  }, []);

  const saveRoom = useCallback(
    (input: { name: string; imageUri: string; visualization?: SavedVisualization }) => {
      let savedId = createId();
      update((current) => {
        const existing = current.rooms.find((room) => room.id === current.activeRoomId);
        if (existing && existing.imageUri === input.imageUri) {
          savedId = existing.id;
          return {
            ...current,
            rooms: current.rooms.map((room) =>
              room.id === existing.id
                ? {
                    ...room,
                    name: input.name.trim() || room.name,
                    visualizations: input.visualization
                      ? [...room.visualizations, input.visualization]
                      : room.visualizations,
                  }
                : room,
            ),
          };
        }
        const room: SavedRoom = {
          id: savedId,
          name: input.name.trim() || 'Mijn ruimte',
          imageUri: input.imageUri,
          createdAt: new Date().toISOString(),
          visualizations: input.visualization ? [input.visualization] : [],
        };
        return {
          ...current,
          activeRoomId: room.id,
          rooms: [room, ...current.rooms],
        };
      });
      return savedId;
    },
    [update],
  );

  const clearLocalData = useCallback(() => {
    pushEnabled.current = false;
    setDraftImageUri(null);
    setPersisted((current) => ({
      ...initialState,
      cachedUserId: current.cachedUserId,
    }));
    if (!userId || !supabase) {
      pushEnabled.current = true;
      return;
    }
    pullCloud(supabase, userId)
      .then((next) => {
        setPersisted((current) => ({
          ...current,
          favoriteIds: next.favoriteIds,
          compareIds: next.compareIds,
          rooms: next.rooms,
          activeRoomId: null,
          cachedUserId: userId,
          filters: EMPTY_FILTERS,
          realPreviewChoice: 'unset',
        }));
      })
      .catch(() => {
        setSyncReadyFor(null);
      })
      .finally(() => {
        pushEnabled.current = true;
      });
  }, [userId]);

  const ensureShareToken = useCallback(
    (roomId: string) => {
      const current = persistedRef.current.rooms.find((room) => room.id === roomId);
      if (!current) return null;
      if (current.shareToken) return current.shareToken;
      const shareToken = createShareToken();
      update((state) => ({
        ...state,
        rooms: state.rooms.map((room) => (room.id === roomId ? { ...room, shareToken } : room)),
      }));
      return shareToken;
    },
    [update],
  );

  const value = useMemo<AppStateValue>(() => {
    const activeRoom = persisted.rooms.find((room) => room.id === persisted.activeRoomId);
    return {
      ...persisted,
      ready,
      draftImageUri,
      activeImageUri: draftImageUri ?? activeRoom?.imageUri ?? null,
      setDraftImageUri,
      toggleFavoriteId: (productId) =>
        update((current) => ({
          ...current,
          favoriteIds: toggleFavorite(current.favoriteIds, productId),
        })),
      addCompareId: (productId) =>
        update((current) => ({
          ...current,
          compareIds: addToCompare(current.compareIds, productId),
        })),
      removeCompareId: (productId) =>
        update((current) => ({
          ...current,
          compareIds: removeFromCompare(current.compareIds, productId),
        })),
      setFilters: (filters) => update((current) => ({ ...current, filters })),
      setKind: (kind) =>
        update((current) => ({ ...current, filters: { ...current.filters, kind } })),
      saveRoom,
      setRealPreviewChoice: (choice) => update((current) => ({ ...current, realPreviewChoice: choice })),
      clearLocalData,
      ensureShareToken,
    };
  }, [clearLocalData, draftImageUri, ensureShareToken, persisted, ready, saveRoom, update]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return value;
}
