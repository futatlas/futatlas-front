import type { UniverseResponse } from '@futatlas/libs/contracts';
import { createContext, useContext } from 'react';

export interface ActiveUniverseContextValue {
  readonly universes: readonly UniverseResponse[];
  readonly activeUniverse: UniverseResponse | null;
  readonly activeUniverseId: string | null;
  readonly isLoading: boolean;
  readonly isError: boolean;
  setActiveUniverseId(universeId: string | null): void;
}

export const ActiveUniverseContext = createContext<ActiveUniverseContextValue | null>(null);

export function useActiveUniverse(): ActiveUniverseContextValue {
  const context = useContext(ActiveUniverseContext);
  if (!context) {
    throw new Error('useActiveUniverse must be used within an ActiveUniverseProvider');
  }
  return context;
}
