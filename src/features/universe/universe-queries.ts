import { api } from '@app/api';
import type {
  ChangeUniverseStatusPayload,
  CreateUniverseInput,
  ListUniversesQuery,
  UpdateUniversePayload,
} from '@futatlas/libs/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const universeKeys = {
  all: ['universes'] as const,
  lists: () => [...universeKeys.all, 'list'] as const,
  list: (query?: ListUniversesQuery) => [...universeKeys.lists(), query ?? {}] as const,
  details: () => [...universeKeys.all, 'detail'] as const,
  detail: (idOrSlug: string) => [...universeKeys.details(), idOrSlug] as const,
};

export function useUniversesQuery(query?: ListUniversesQuery) {
  return useQuery({
    queryKey: universeKeys.list(query),
    queryFn: () => api.universe.list(query),
  });
}

export function useUniverseDetailQuery(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: universeKeys.detail(idOrSlug ?? ''),
    queryFn: () => {
      if (!idOrSlug) {
        throw new Error('Universe identifier is required');
      }
      return api.universe.getByIdOrSlug(idOrSlug);
    },
    enabled: Boolean(idOrSlug),
  });
}

export function useCreateUniverseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUniverseInput) => api.universe.create(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: universeKeys.lists() });
    },
  });
}

export interface UpdateUniverseVariables {
  readonly universeId: string;
  readonly payload: UpdateUniversePayload;
}

export function useUpdateUniverseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ universeId, payload }: UpdateUniverseVariables) =>
      api.universe.update(universeId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: universeKeys.all });
    },
  });
}

export interface ChangeUniverseStatusVariables {
  readonly universeId: string;
  readonly payload: ChangeUniverseStatusPayload;
}

export function useChangeUniverseStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ universeId, payload }: ChangeUniverseStatusVariables) =>
      api.universe.changeStatus(universeId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: universeKeys.all });
    },
  });
}

export function useDeleteUniverseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (universeId: string) => api.universe.remove(universeId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: universeKeys.all });
    },
  });
}
