import { useState } from 'react';
import { Link } from 'react-router';
import {
  Database,
  RefreshCw,
  Search,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import {
  useAdminAssistantMetrics,
  useAdminKnowledgeDocuments,
  useReindexKnowledge,
} from '../../application/use-cases/useAdminKnowledge';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Spinner } from '@/shared/ui/spinner';

export function AdminKnowledgeConsole() {
  const { user, hasPermission } = useAuthStore();
  const canManage = Boolean(
    user?.isAdmin || hasPermission('assistant:manage'),
  );

  const [search, setSearch] = useState('');
  const [sourceType, setSourceType] = useState('');
  const [page, setPage] = useState(1);

  const { data: metrics } = useAdminAssistantMetrics(true);
  const { data: docsRes, isLoading } = useAdminKnowledgeDocuments({
    search: search || undefined,
    sourceType: sourceType || undefined,
    page,
    limit: 20,
  });

  const reindexMutation = useReindexKnowledge();

  const docs = docsRes?.data ?? [];
  const pagination = docsRes?.meta?.pagination;
  const sourceCounts = metrics?.index?.bySourceType ?? {};

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            RAG Knowledge Base &amp; Evaluation
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Synced automatically via backend EventBus and BullMQ workers across all public Veyroo domains.
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={reindexMutation.isPending}
              onClick={() => reindexMutation.mutate({ force: false })}
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Incremental Sync
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={reindexMutation.isPending}
              onClick={() => reindexMutation.mutate({ force: true })}
            >
              <Database className="h-3.5 w-3.5 mr-1.5" />
              Force Full Re-index
            </Button>
          </div>
        )}
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Indexed Documents</span>
            <Database className="h-4 w-4 text-brand-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {metrics?.index?.totalDocuments ?? 0}
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {metrics?.index?.totalChunks ?? 0} searchable vector/FTS chunks
          </p>
        </Card>

        <Card className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Assistant Turns</span>
            <Layers className="h-4 w-4 text-brand-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {metrics?.usage?.assistantReplies ?? 0}
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Across {metrics?.usage?.totalSessions ?? 0} conversations
          </p>
        </Card>

        <Card className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Avg Latency</span>
            <Clock className="h-4 w-4 text-brand-500" />
          </div>
          <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {metrics?.usage?.avgLatencyMs ?? 0} ms
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Hybrid retrieval + synthesis time
          </p>
        </Card>

        <Card className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>User Feedback</span>
            <ThumbsUp className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-center gap-4 text-lg font-black text-slate-900 dark:text-white">
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <ThumbsUp className="h-4 w-4" />
              {metrics?.usage?.thumbsUp ?? 0}
            </span>
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
              <ThumbsDown className="h-4 w-4" />
              {metrics?.usage?.thumbsDown ?? 0}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Real-time response rating telemetry
          </p>
        </Card>
      </div>

      {/* Domain Source Filter Chips */}
      {Object.keys(sourceCounts).length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSourceType('');
              setPage(1);
            }}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              sourceType === ''
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All Sources ({metrics?.index?.totalDocuments ?? 0})
          </button>
          {Object.entries(sourceCounts).map(([type, count]) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setSourceType(type);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                sourceType === type
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {type} ({count})
            </button>
          ))}
        </div>
      )}

      {/* Search Bar & Documents Table */}
      <Card className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search indexed titles, slugs, or sources..."
              className="pl-9 h-9 text-xs"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="md" />
          </div>
        ) : docs.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No indexed documents match this filter. Trigger an Incremental Sync to populate the RAG store.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-4 py-3 font-bold">Title</th>
                  <th className="px-4 py-3 font-bold">Domain</th>
                  <th className="px-4 py-3 font-bold">Visibility</th>
                  <th className="px-4 py-3 font-bold">Chunks</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Route</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {docs.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {doc.title}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral" size="sm" className="font-mono text-[10px]">
                        {doc.sourceType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {doc.visibility}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-200">
                      {doc.chunkCount}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="success" size="sm">
                        {doc.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={doc.routePath || '/'}
                        className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline dark:text-brand-400"
                      >
                        <span>{doc.routePath}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} docs)
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
