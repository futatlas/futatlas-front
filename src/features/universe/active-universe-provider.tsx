import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { useUniversesQuery } from './universe-queries';
import { ActiveUniverseContext, type ActiveUniverseContextValue } from './active-universe-context';

const ACTIVE_UNIVERSE_STORAGE_KEY = 'futatlas-active-universe-id';
const EMPTY_UNIVERSES = [] as const;

function readStoredUniverseId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.localStorage.getItem(ACTIVE_UNIVERSE_STORAGE_KEY);
}

export interface ActiveUniverseProviderProps {
  readonly children: ReactNode;
}

export function ActiveUniverseProvider({ children }: ActiveUniverseProviderProps) {
  const [selectedUniverseId, setSelectedUniverseId] = useState<string | null>(readStoredUniverseId);
  const { data, isLoading, isError } = useUniversesQuery({ page: 1, pageSize: 50 });

  const universes = data?.data ?? EMPTY_UNIVERSES;

  const activeUniverse = useMemo(() => {
    if (universes.length === 0) {
      return null;
    }

    if (selectedUniverseId) {
      const matched = universes.find((universe) => universe.id === selectedUniverseId);
      if (matched) {
        return matched;
      }
    }

    return universes[0] ?? null;
  }, [universes, selectedUniverseId]);

  const setActiveUniverseId = useCallback((universeId: string | null) => {
    setSelectedUniverseId(universeId);

    if (typeof window === 'undefined') {
      return;
    }

    if (universeId) {
      window.localStorage.setItem(ACTIVE_UNIVERSE_STORAGE_KEY, universeId);
    } else {
      window.localStorage.removeItem(ACTIVE_UNIVERSE_STORAGE_KEY);
    }
  }, []);

  const contextValue = useMemo<ActiveUniverseContextValue>(
    () => ({
      universes,
      activeUniverse,
      activeUniverseId: activeUniverse?.id ?? null,
      isLoading,
      isError,
      setActiveUniverseId,
    }),
    [universes, activeUniverse, isLoading, isError, setActiveUniverseId],
  );

  return (
    <ActiveUniverseContext.Provider value={contextValue}>{children}</ActiveUniverseContext.Provider>
  );
}
