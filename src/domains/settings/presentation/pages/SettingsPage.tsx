import { useState, useMemo } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { SettingGroupEnum } from '../../domain/enums/setting.enums';
import type { SettingEntity } from '../../domain/entities/setting.entity';
import type { CreateSettingDto } from '../../infrastructure/settings.dto';
import { useSettings } from '../../application/use-cases/useSettings';
import { useBulkUpdateSettings } from '../../application/use-cases/useBulkUpdateSettings';
import { useSettingsDefaults } from '../../application/use-cases/useSettingsDefaults';
import { useCreateSetting } from '../../application/use-cases/useCreateSetting';
import { useDeleteSetting } from '../../application/use-cases/useDeleteSetting';
import { SettingsForm } from '../components/SettingsForm';
import { CreateSettingForm } from '../components/CreateSettingForm';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/ui/spinner/Spinner';
import { HeaderBanner } from '@/layouts/components';
import {
  Building2,
  PhoneCall,
  Share2,
  LayoutTemplate,
  Search,
  Mail,
  KeyRound,
  Sliders,
  AlertTriangle,
  RefreshCw,
  Plus,
  ChevronDown,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export interface SettingTabMeta {
  key: string;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface SettingClusterMeta {
  id: string;
  name: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  tabs: SettingTabMeta[];
}

export const SETTINGS_CLUSTERS: SettingClusterMeta[] = [
  {
    id: 'identity',
    name: 'Organization & Identity',
    badge: 'General',
    icon: Building2,
    description: 'Corporate brand, communication channels, and official public presence',
    tabs: [
      {
        key: SettingGroupEnum.COMPANY,
        label: 'Company & Brand',
        shortLabel: 'Company',
        title: 'Platform Brand & Corporate Identity',
        description: 'Core brand identity, business entity details, legal designations, and official trademark metadata.',
        icon: Building2,
      },
      {
        key: SettingGroupEnum.CONTACT,
        label: 'Contact Coordinates',
        shortLabel: 'Contact',
        title: 'Physical & Digital Communications Channels',
        description: 'Inquiry routing addresses, corporate telephone lines, office locations, and operational hours.',
        icon: PhoneCall,
      },
      {
        key: SettingGroupEnum.SOCIAL,
        label: 'Social Profiles',
        shortLabel: 'Social',
        title: 'Corporate Social Profiles & Communities',
        description: 'Public profile handles for LinkedIn, GitHub, X (Twitter), and developer community hubs.',
        icon: Share2,
      },
    ],
  },
  {
    id: 'content',
    name: 'Web Presence & Content',
    badge: 'Marketing',
    icon: LayoutTemplate,
    description: 'Public page copy, hero sections, and search indexing metadata',
    tabs: [
      {
        key: SettingGroupEnum.PAGES,
        label: 'Pages & Content',
        shortLabel: 'Pages',
        title: 'Marketing Page Content & Live Copy',
        description: 'Hero, about, process, competencies, testimonials, newsletter, and footer copy rendered live across public pages.',
        icon: LayoutTemplate,
      },
      {
        key: SettingGroupEnum.SEO,
        label: 'SEO & Metadata',
        shortLabel: 'SEO',
        title: 'Search Engine Optimization & Indexing',
        description: 'Default title templates, meta description summaries, canonical URLs, and crawler indexing rules.',
        icon: Search,
      },
    ],
  },
  {
    id: 'platform',
    name: 'Platform & Operations',
    badge: 'System',
    icon: Sliders,
    description: 'Mail transports, third-party API credentials, and runtime governance',
    tabs: [
      {
        key: SettingGroupEnum.EMAIL,
        label: 'Email & SMTP',
        shortLabel: 'Email',
        title: 'Transactional Mail & SMTP Transport',
        description: 'Dispatch servers, DKIM credentials, outbound sender addresses, port definitions, and relays.',
        icon: Mail,
      },
      {
        key: SettingGroupEnum.INTEGRATIONS,
        label: 'Integrations & APIs',
        shortLabel: 'Integrations',
        title: 'Third-Party Services & Webhook Endpoints',
        description: 'Telemetry trackers, payment gate keys, cloud storage endpoints, and CDN webhooks.',
        icon: KeyRound,
      },
      {
        key: SettingGroupEnum.SYSTEM,
        label: 'System & Flags',
        shortLabel: 'System',
        title: 'Operational Governance & Runtime Flags',
        description: 'Maintenance mode toggles, rate limits, access guards, caching parameters, and debugging flags.',
        icon: Sliders,
      },
    ],
  },
];

export const SETTINGS_TABS: SettingTabMeta[] = SETTINGS_CLUSTERS.flatMap((cluster) => cluster.tabs);

export function SettingsPage() {
  const { user } = useAuthStore();

  const canWrite =
    user?.isAdmin ||
    (Array.isArray(user?.permissions) && user.permissions.includes('settings:write'));

  // Grouping & View State: default to first real group (COMPANY)
  const [activeTabKey, setActiveTabKey] = useState<string>(SettingGroupEnum.COMPANY);

  // Drawer & Modal State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [settingToDelete, setSettingToDelete] = useState<SettingEntity | null>(null);

  // Queries & Mutations
  const { data: dbSettings, isLoading, isRefetching, refetch } = useSettings();
  const { data: settingDefaults } = useSettingsDefaults();
  const createMutation = useCreateSetting();
  const bulkMutation = useBulkUpdateSettings();
  const deleteMutation = useDeleteSetting();

  // Seeded default values keyed by setting key (for per-field restore)
  const defaultValues = useMemo(() => {
    const map: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(settingDefaults || {})) {
      map[key] = item.value;
    }
    return map;
  }, [settingDefaults]);

  // Live database settings from backend API
  const allSettings = useMemo(() => {
    return dbSettings || [];
  }, [dbSettings]);

  // Per-category counts dictionary
  const categoryCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const tab of SETTINGS_TABS) {
      counts[tab.key] = 0;
    }
    for (const s of allSettings) {
      const grp = (s.group || '').toLowerCase();
      if (counts[grp] !== undefined) {
        counts[grp]++;
      }
    }
    return counts;
  }, [allSettings]);

  // Selected tab meta
  const activeTab = useMemo(
    () => SETTINGS_TABS.find((t) => t.key === activeTabKey) || SETTINGS_TABS[0],
    [activeTabKey],
  );

  // Active cluster containing current tab
  const activeCluster = useMemo(
    () => SETTINGS_CLUSTERS.find((c) => c.tabs.some((t) => t.key === activeTabKey)) || SETTINGS_CLUSTERS[0],
    [activeTabKey],
  );

  // Filtered settings for active category tab only (no "all" dump)
  const filteredSettings = useMemo(() => {
    return allSettings.filter(
      (setting) => (setting.group || '').toLowerCase() === activeTabKey.toLowerCase(),
    );
  }, [allSettings, activeTabKey]);

  const handleSave = async (updates: Record<string, unknown>) => {
    const items = Object.entries(updates).map(([key, value]) => ({
      key,
      value,
    }));
    await bulkMutation.mutateAsync({ items });
    refetch();
  };

  const handleCreateSetting = async (dto: CreateSettingDto) => {
    await createMutation.mutateAsync(dto);
    setIsDrawerOpen(false);
    refetch();
  };

  const handleConfirmDelete = async () => {
    if (!settingToDelete) return;
    await deleteMutation.mutateAsync(settingToDelete.key);
    setSettingToDelete(null);
    refetch();
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <HeaderBanner
        badge="Operational Administration & System Configuration"
        title="System Settings & Configurations"
        description="Manage global website constants, marketing page content, email relays, search engine optimization indexes, and secure third-party credentials."
      />

      {/* Global Actions & Status Context Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-xl bg-brand-500/10 text-brand-500 dark:bg-brand-500/20 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">Settings /</span>
              <span className="text-slate-500 dark:text-slate-400">{activeCluster.name} /</span>
              <span className="text-slate-900 dark:text-white font-bold">{activeTab.label}</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {allSettings.length} platform parameters configured across {SETTINGS_TABS.length} specialized categories
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="text-xs gap-1.5 h-9"
          >
            <RefreshCw className={cn('w-3.5 h-3.5', isRefetching ? 'animate-spin' : '')} />
            <span>{isRefetching ? 'Syncing...' : 'Reload Settings'}</span>
          </Button>

          {canWrite && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setIsDrawerOpen(true)}
              className="text-xs gap-1.5 h-9"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Configuration</span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Navigation (< lg) */}
      <div className="lg:hidden space-y-3">
        {/* Dropdown Jump Selector */}
        <div className="space-y-1.5">
          <label
            htmlFor="mobile-settings-category"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Select Configuration Category
          </label>
          <div className="relative">
            <select
              id="mobile-settings-category"
              value={activeTabKey}
              onChange={(e) => setActiveTabKey(e.target.value)}
              className="w-full min-h-[44px] appearance-none rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 pr-10 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            >
              {SETTINGS_CLUSTERS.map((cluster) => (
                <optgroup key={cluster.id} label={cluster.name}>
                  {cluster.tabs.map((tab) => (
                    <option key={tab.key} value={tab.key}>
                      {tab.label} ({categoryCounts[tab.key] || 0} items)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Swipeable Tab Ribbon with Icons & Count Badges */}
        <div className="flex gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar snap-x">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTabKey === tab.key;
            const count = categoryCounts[tab.key] || 0;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTabKey(tab.key)}
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 snap-start transition-all cursor-pointer active:scale-95 border',
                  isActive
                    ? 'bg-brand-500 text-white border-brand-500 shadow-xs ring-2 ring-brand-500/20'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-500/40',
                )}
              >
                <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-brand-500')} />
                <span>{tab.shortLabel}</span>
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded-full text-[10px] font-bold',
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sticky Left Sidebar (lg+) */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-24 space-y-5">
          <nav
            aria-label="Settings Categories Navigation"
            className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3.5 shadow-xs space-y-6"
          >
            {SETTINGS_CLUSTERS.map((cluster) => {
              const clusterCount = cluster.tabs.reduce(
                (sum, t) => sum + (categoryCounts[t.key] || 0),
                0,
              );
              return (
                <div key={cluster.id} className="space-y-2">
                  <div className="px-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <span>{cluster.name}</span>
                    <span className="text-[10px] font-normal text-slate-400">
                      {clusterCount}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {cluster.tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTabKey === tab.key;
                      const count = categoryCounts[tab.key] || 0;

                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveTabKey(tab.key)}
                          className={cn(
                            'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer text-xs font-medium',
                            isActive
                              ? 'bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-300 font-bold border border-brand-500/30 shadow-xs'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white border border-transparent active:scale-[0.99]',
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={cn(
                                'p-1.5 rounded-lg shrink-0 transition-colors',
                                isActive
                                  ? 'bg-brand-500 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-slate-700',
                              )}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <span className="truncate">{tab.label}</span>
                          </div>

                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0',
                              isActive
                                ? 'bg-brand-500/20 text-brand-700 dark:text-brand-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
                            )}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>

          {/* Sidebar Auxiliary Card */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 text-xs space-y-3">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Registry Status: Active</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Updates saved here are immediately populated to production caches and served live to public landing pages.
            </p>
            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
              <span>Category parameters:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {filteredSettings.length} active
              </span>
            </div>
          </div>
        </aside>

        {/* Content Area (Form for selected category tab) */}
        <main className="lg:col-span-8 xl:col-span-9">
          {isLoading ? (
            <div className="p-16 text-center text-xs text-slate-400 space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <Spinner size="lg" className="mx-auto" />
              <p>Loading application configurations...</p>
            </div>
          ) : (
            <SettingsForm
              activeCategory={activeTab.key}
              categoryTitle={activeTab.title}
              categoryDescription={activeTab.description}
              categoryIcon={activeTab.icon}
              clusterName={activeCluster.name}
              settings={filteredSettings}
              defaults={defaultValues}
              onSave={handleSave}
              onDelete={
                canWrite
                  ? (key) => {
                      const found = allSettings.find((s) => s.key === key);
                      if (found) setSettingToDelete(found);
                    }
                  : undefined
              }
              canDelete={canWrite}
              onAddNew={canWrite ? () => setIsDrawerOpen(true) : undefined}
              isSaving={bulkMutation.isPending}
            />
          )}
        </main>
      </div>

      {/* Add Configuration Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Add Configuration Parameter"
        description={`Register a new parameter under "${activeTab.label}".`}
        size="lg"
      >
        <CreateSettingForm
          initialGroup={activeTabKey}
          onSubmit={handleCreateSetting}
          onCancel={() => setIsDrawerOpen(false)}
          isLoading={createMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(settingToDelete)}
        onClose={() => setSettingToDelete(null)}
        title="Delete Configuration Parameter"
        description="Are you sure you want to delete this setting?"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSettingToDelete(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
              isLoading={deleteMutation.isPending}
            >
              Delete Parameter
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/30 text-xs text-red-800 dark:text-red-300">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="space-y-1">
              <p className="font-semibold">Permanent Deletion Warning</p>
              <p className="leading-relaxed">
                Deleting configuration key{' '}
                <code className="font-mono font-bold">{settingToDelete?.key}</code>{' '}
                will remove it from production and purge it from cache. Services relying on this key will revert to code-level defaults.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 text-xs space-y-1 bg-slate-50 dark:bg-slate-850">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Label:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {settingToDelete?.label}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Group:</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">
                {settingToDelete?.group}
              </span>
            </div>
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Type:</span>
              <span className="font-mono uppercase text-slate-800 dark:text-slate-200">
                {settingToDelete?.type}
              </span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default SettingsPage;
export { SettingsPage as Component };
