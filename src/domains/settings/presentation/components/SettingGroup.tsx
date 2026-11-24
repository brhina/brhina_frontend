import { useState, useMemo } from 'react';
import type { SettingEntity } from '../../domain/entities/setting.entity';
import { SettingField } from './SettingField';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Search, X, SlidersHorizontal, Plus } from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export interface SettingGroupProps {
  title: string;
  description?: string;
  settings: SettingEntity[];
  values: Record<string, unknown>;
  defaults?: Record<string, unknown>;
  onChange: (key: string, newValue: unknown) => void;
  onReset?: (key: string) => void;
  onDelete?: (key: string) => void;
  canDelete?: boolean;
  onAddNew?: () => void;
  className?: string;
  icon?: React.ComponentType<{ className?: string }>;
  clusterName?: string;
}

export function SettingGroup({
  title,
  description,
  settings,
  values,
  defaults,
  onChange,
  onReset,
  onDelete,
  canDelete = false,
  onAddNew,
  className = '',
  icon: Icon,
  clusterName,
}: SettingGroupProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'public' | 'protected' | 'modified'>('all');

  // Counts for filters
  const publicCount = useMemo(() => settings.filter((s) => s.isPublic).length, [settings]);
  const protectedCount = useMemo(() => settings.filter((s) => !s.isPublic).length, [settings]);
  const modifiedCount = useMemo(() => {
    return settings.filter((s) => {
      const current = values[s.key];
      if (current === undefined) return false;
      if (typeof current === 'object' && current !== null) {
        try {
          return JSON.stringify(current) !== JSON.stringify(s.value);
        } catch {
          return current !== s.value;
        }
      }
      return current !== s.value;
    }).length;
  }, [settings, values]);

  // Filtered settings based on search query & filter mode
  const filteredSettings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return settings.filter((s) => {
      // Filter mode check
      if (filterMode === 'public' && !s.isPublic) return false;
      if (filterMode === 'protected' && s.isPublic) return false;
      if (filterMode === 'modified') {
        const current = values[s.key];
        const isDiff = (() => {
          if (current === undefined) return false;
          if (typeof current === 'object' && current !== null) {
            try {
              return JSON.stringify(current) !== JSON.stringify(s.value);
            } catch {
              return current !== s.value;
            }
          }
          return current !== s.value;
        })();
        if (!isDiff) return false;
      }

      // Search query check
      if (!q) return true;
      const keyMatch = s.key.toLowerCase().includes(q);
      const labelMatch = (s.label || '').toLowerCase().includes(q);
      const descMatch = (s.description || '').toLowerCase().includes(q);
      return keyMatch || labelMatch || descMatch;
    });
  }, [settings, searchQuery, filterMode, values]);

  const clearFilters = () => {
    setSearchQuery('');
    setFilterMode('all');
  };

  return (
    <Card className={cn('border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-xs', className)}>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-start gap-3.5">
          {Icon && (
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/60 shrink-0 mt-0.5">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
                {title}
              </CardTitle>
              {clusterName && (
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  • {clusterName}
                </span>
              )}
              <Badge variant="brand" styleVariant="outline" size="sm" className="text-xs">
                {settings.length} {settings.length === 1 ? 'parameter' : 'parameters'}
              </Badge>
            </div>
            {description && (
              <CardDescription className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                {description}
              </CardDescription>
            )}
          </div>
        </div>

        {onAddNew && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddNew}
            className="text-xs shrink-0 self-start sm:self-auto gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Configuration</span>
          </Button>
        )}
      </CardHeader>

      <CardContent className="pt-5 space-y-5">
        {/* In-category Search & Filter Toolbar */}
        {settings.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search in ${title}...`}
                className="w-full text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-8 py-2 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Filter Chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
                <SlidersHorizontal className="w-3 h-3" /> Filter:
              </span>
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                  filterMode === 'all'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-300',
                )}
              >
                All ({settings.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('public')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                  filterMode === 'public'
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-brand-500/40',
                )}
              >
                Public ({publicCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('protected')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                  filterMode === 'protected'
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-brand-500/40',
                )}
              >
                Protected ({protectedCount})
              </button>
              {modifiedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setFilterMode('modified')}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                    filterMode === 'modified'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
                  )}
                >
                  Modified ({modifiedCount})
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content list or Empty states */}
        {settings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              No configurations found in this category
            </h4>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Create a custom configuration key or verify your database registry.
            </p>
            {onAddNew && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onAddNew}
                className="mt-4 text-xs"
              >
                Add Configuration
              </Button>
            )}
          </div>
        ) : filteredSettings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800 space-y-3">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No parameters match your criteria
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No configuration keys match your current filter or search query "{searchQuery}".
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="text-xs"
            >
              Reset Search & Filters
            </Button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredSettings.map((setting) => (
              <SettingField
                key={setting.key}
                setting={setting}
                value={values[setting.key] !== undefined ? values[setting.key] : setting.value}
                defaultValue={defaults?.[setting.key]}
                onChange={onChange}
                onReset={onReset}
                onDelete={onDelete}
                canDelete={canDelete}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default SettingGroup;
