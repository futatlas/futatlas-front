import type { UniverseResponse } from '@futatlas/libs/contracts';
import { useState } from 'react';
import { useDeleteUniverseMutation } from '../universe-queries';
import { getApiErrorMessage } from '@/shared/lib/api-error-message';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';

export interface DeleteUniverseModalProps {
  readonly universe: UniverseResponse | null;
  readonly onOpenChange: (open: boolean) => void;
  readonly onDeleted?: (universeId: string) => void;
}

export function DeleteUniverseModal({
  universe,
  onOpenChange,
  onDeleted,
}: DeleteUniverseModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const deleteMutation = useDeleteUniverseMutation();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleConfirmDelete = async () => {
    if (!universe) {
      return;
    }

    setServerError(null);

    try {
      await deleteMutation.mutateAsync(universe.id);
      handleOpenChange(false);
      onDeleted?.(universe.id);
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to delete universe. Please try again.'));
    }
  };

  return (
    <Modal
      open={Boolean(universe)}
      onOpenChange={handleOpenChange}
      size="sm"
      title="Delete universe"
      description="This soft-deletes the universe and frees its permalink slug for future use."
      footer={
        <>
          <Button
            variant="secondary"
            onClick={() => handleOpenChange(false)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            isLoading={deleteMutation.isPending}
            onClick={() => void handleConfirmDelete()}
          >
            Delete universe
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3 text-sm text-fg-secondary">
        {serverError ? (
          <div
            role="alert"
            className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
          >
            {serverError}
          </div>
        ) : null}

        <p>
          Are you sure you want to delete{' '}
          <strong className="text-fg-primary">{universe?.name}</strong>?
        </p>
      </div>
    </Modal>
  );
}
