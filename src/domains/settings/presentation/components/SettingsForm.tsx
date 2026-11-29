import { useMemo, useState } from 'react';
import type { SettingEntity } from '../../domain/entities/setting.entity';
import { SettingGroup } from './SettingGroup';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/utils/cn';

export interface SettingsFormProps {
  activeCategory: string;
  categoryTitle: string;
  categoryDescription?: string;
  categoryIcon?: React.ComponentType<{ className?: string }>;
  clusterName?: string;
  settings: SettingEntity[];
  defaults?: Record<string, unknown>;
  onSave: (updates: Record<string, unknown>) => Promise<void>;
  onDelete?: (key: string) => void;
  canDelete?: boolean;
  onAddNew?: () => void;
  isSaving?: boolean;
  className?: string;
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (typeof a === 'object' || typeof b === 'object') {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return a === b;
    }
  }
  return a === b;
}

export function SettingsForm({
  activeCategory,
  categoryTitle,
  categoryDescription,
  categoryIcon,
  clusterName,
  settings,
  defaults,
  onSave,
  onDelete,
  canDelete = false,
  onAddNew,
  isSaving = false,
  className = '',
}: SettingsFormProps) {
  const [draftEdits, setDraftEdits] = useState<Record<string, unknown>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  const formValues = useMemo(() => {
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      map[s.key] = Object.prototype.hasOwnProperty.call(draftEdits, s.key)
        ? draftEdits[s.key]
        : s.value;
    }
    return map;
  }, [settings, draftEdits]);

  const dirtyKeys = useMemo(() => {
    const dirty = new Set<string>();
    for (const s of settings) {
      if (Object.prototype.hasOwnProperty.call(draftEdits, s.key)) {
        if (!valuesEqual(draftEdits[s.key], s.value)) {
          dirty.add(s.key);
        }
      }
    }
    return dirty;
  }, [settings, draftEdits]);

  const handleFieldChange = (key: string, newValue: unknown) => {
    const originalSetting = settings.find((s) => s.key === key);
    setDraftEdits((prev) => {
      if (originalSetting && valuesEqual(newValue, originalSetting.value)) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: newValue };
    });
    setSaveSuccess(false);
  };

  const handleSingleReset = (key: string) => {
    setDraftEdits((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleResetAll = () => {
    setDraftEdits({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (dirtyKeys.size === 0) return;

    const updates: Record<string, unknown> = {};
    dirtyKeys.forEach((k) => {
      updates[k] = formValues[k];
    });

    try {
      await onSave(updates);
      setDraftEdits({});
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch {
      // Handled in parent / query mutation
    }
  };

  const isDirty = dirtyKeys.size > 0;

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      <SettingGroup
        activeCategory={activeCategory}
        title={categoryTitle}
        description={categoryDescription}
        icon={categoryIcon}
        clusterName={clusterName}
        settings={settings}
        values={formValues}
        defaults={defaults}
        onChange={handleFieldChange}
        onReset={handleSingleReset}
        onDelete={onDelete}
        canDelete={canDelete}
        onAddNew={onAddNew}
      />

      {/* Floating Sticky Action Bar */}
      <div
        className={cn(
          'sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 backdrop-blur-md transition-all duration-300',
          isDirty
            ? 'border-brand-500/40 bg-white/95 dark:border-brand-500/30 dark:bg-slate-900/95 ring-2 ring-brand-500/20'
            : 'border-slate-200/90 bg-white/90 dark:border-slate-800 dark:bg-slate-900/90',
        )}
      >
        <div className="flex items-center gap-2.5 text-xs">
          {isDirty ? (
            <div className="flex items-center gap-2 text-brand-700 dark:text-brand-400 font-semibold">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-500"></span>
              </span>
              <span>
                {dirtyKeys.size} modified setting{dirtyKeys.size === 1 ? '' : 's'} awaiting deployment
              </span>
            </div>
          ) : saveSuccess ? (
            <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold">
              <span>All changes saved and synchronized across services</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <span>All configurations active and in sync</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {isDirty && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetAll}
              disabled={isSaving}
              className="text-xs"
            >
              Discard Changes
            </Button>
          )}

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!isDirty || isSaving}
            isLoading={isSaving}
            className="text-xs"
          >
            {isSaving ? 'Saving Configurations...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </form>
  );
}

export default SettingsForm;
