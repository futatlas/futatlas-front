import { createUniverseSchema, type UniverseResponse } from '@futatlas/libs/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useId, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { getApiErrorMessage } from '@shared/lib/api-error-message';
import { cn } from '@shared/lib/cn';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { Modal } from '@shared/ui/modal';
import { Select } from '@shared/ui/select';
import { CALENDAR_TYPE_LABELS, UNIVERSE_KIND_LABELS } from '../universe-metadata';
import { useCreateUniverseMutation, useUpdateUniverseMutation } from '../universe-queries';
import { CURRENT_YEAR } from '@/shared/lib/date';

const KIND_OPTIONS = [
  { value: 'FANTASY', label: UNIVERSE_KIND_LABELS.FANTASY },
  { value: 'REAL', label: UNIVERSE_KIND_LABELS.REAL },
  { value: 'CUSTOM', label: UNIVERSE_KIND_LABELS.CUSTOM },
] as const;

const CALENDAR_OPTIONS = [
  { value: 'SPLIT_YEAR', label: CALENDAR_TYPE_LABELS.SPLIT_YEAR },
  { value: 'CALENDAR_YEAR', label: CALENDAR_TYPE_LABELS.CALENDAR_YEAR },
] as const;

export interface UniverseFormModalProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly universe?: UniverseResponse | null;
  readonly onSuccess?: (universe: UniverseResponse) => void;
}

function getFormDefaults(universe?: UniverseResponse | null) {
  return {
    name: universe?.name ?? '',
    description: universe?.description ?? '',
    kind: universe?.kind ?? ('FANTASY' as const),
    baseStartYear: universe?.baseStartYear ?? CURRENT_YEAR,
    defaultCalendarType: universe?.defaultCalendarType ?? ('SPLIT_YEAR' as const),
    isPublicRead: universe?.isPublicRead ?? true,
  };
}

export function UniverseFormModal({
  open,
  onOpenChange,
  universe,
  onSuccess,
}: UniverseFormModalProps) {
  const isEditing = Boolean(universe);
  const formId = useId();
  const descriptionId = `${formId}-description`;
  const [serverError, setServerError] = useState<string | null>(null);

  const createMutation = useCreateUniverseMutation();
  const updateMutation = useUpdateUniverseMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createUniverseSchema),
    defaultValues: getFormDefaults(universe),
  });

  useEffect(() => {
    if (open) {
      reset(getFormDefaults(universe));
    }
  }, [open, universe, reset]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setServerError(null);
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);

    const normalizedDescription =
      data.description && data.description.length > 0 ? data.description : null;

    const payload = {
      name: data.name,
      description: normalizedDescription,
      kind: data.kind,
      baseStartYear: data.baseStartYear,
      defaultCalendarType: data.defaultCalendarType,
      isPublicRead: data.isPublicRead,
    };

    try {
      const savedUniverse = universe
        ? await updateMutation.mutateAsync({ universeId: universe.id, payload })
        : await createMutation.mutateAsync(payload);

      handleOpenChange(false);
      onSuccess?.(savedUniverse);
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          isEditing
            ? 'Unable to update universe. Please try again.'
            : 'Unable to create universe. Please try again.',
        ),
      );
    }
  });

  const isBusy = isSubmitting || createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      size="lg"
      title={isEditing ? 'Edit universe' : 'Create universe'}
      description={
        isEditing
          ? 'Update metadata and calendar defaults. Permalink updates only while in initial Draft.'
          : 'Define the base world settings. A unique permalink slug is generated automatically.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={() => handleOpenChange(false)} disabled={isBusy}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isBusy}>
            {isEditing ? 'Save changes' : 'Create universe'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {serverError ? (
          <div
            role="alert"
            className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
          >
            {serverError}
          </div>
        ) : null}

        <Input
          label="Name"
          placeholder="Enter universe name"
          error={errors.name?.message}
          {...register('name')}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={descriptionId} className="text-sm font-medium text-fg-primary">
            Description
          </label>
          <textarea
            id={descriptionId}
            rows={3}
            placeholder="Describe the confederations, league pyramid, or historical premise..."
            aria-invalid={errors.description ? true : undefined}
            className={cn(
              'w-full rounded-md border bg-surface px-3 py-2 text-sm text-fg-primary placeholder:text-fg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
              errors.description
                ? 'border-danger focus-visible:ring-danger'
                : 'border-border-strong',
            )}
            {...register('description')}
          />
          {errors.description?.message ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {errors.description.message}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <Select
                label="Kind"
                value={field.value ?? 'FANTASY'}
                onValueChange={field.onChange}
                options={KIND_OPTIONS}
                error={errors.kind?.message}
              />
            )}
          />

          <Input
            label="Base start year"
            type="number"
            min={1850}
            max={2200}
            error={errors.baseStartYear?.message}
            {...register('baseStartYear', { valueAsNumber: true })}
          />
        </div>

        <Controller
          control={control}
          name="defaultCalendarType"
          render={({ field }) => (
            <Select
              label="Default calendar type"
              value={field.value ?? 'SPLIT_YEAR'}
              onValueChange={field.onChange}
              options={CALENDAR_OPTIONS}
              error={errors.defaultCalendarType?.message}
            />
          )}
        />

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border-subtle bg-surface-elevated/50 p-3">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-border-strong accent-accent"
            {...register('isPublicRead')}
          />
          <span className="flex flex-col text-sm">
            <span className="font-medium text-fg-primary">Public read access</span>
            <span className="text-xs text-fg-muted">
              Allow anonymous visitors to browse this universe once published.
            </span>
          </span>
        </label>
      </form>
    </Modal>
  );
}
