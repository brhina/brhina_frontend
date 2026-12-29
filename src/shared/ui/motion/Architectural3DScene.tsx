import { ShieldCheck, Cpu, Layers, Cloud, GitBranch, CheckCircle2 } from 'lucide-react';
import { Tilt3DCard } from './ArchitecturalMotion';
import { cn } from '@/shared/utils/cn';

export type SceneVariant = 'platform' | 'ai' | 'cloud' | 'web' | 'case-study' | 'editorial';

export interface Architectural3DSceneProps {
  variant?: SceneVariant;
  title: string;
  subtitle?: string;
  badge?: string;
  layers?: Array<{
    code: string;
    label: string;
    detail: string;
    accent?: 'orange' | 'emerald' | 'sky' | 'neutral';
  }>;
  metrics?: Array<{
    value: string;
    label: string;
  }>;
  className?: string;
}

const DEFAULT_LAYERS: Record<
  SceneVariant,
  Array<{ code: string; label: string; detail: string; accent: 'orange' | 'emerald' | 'sky' | 'neutral' }>
> = {
  platform: [
    { code: 'L1 / EDGE', label: 'Tenant-Scoped Workspace UI', detail: 'x-org-id isolation & RBAC guards', accent: 'orange' },
    { code: 'L2 / CORE', label: 'Dependency & Graph Engine', detail: 'DFS cycle check + atomic mutations', accent: 'sky' },
    { code: 'L3 / DATA', label: 'Isolated Multi-Tenant Store', detail: 'Indexed queries & audit trail', accent: 'emerald' },
  ],
  ai: [
    { code: '01 / INTAKE', label: 'Sanitized Stream & Docs', detail: 'PII redaction before model call', accent: 'sky' },
    { code: '02 / GROUND', label: 'Hybrid Vector + FTS Retrieval', detail: 'Cited passages with policy lint', accent: 'orange' },
    { code: '03 / GATE', label: 'Human-in-the-Loop Approval', detail: 'Staff review & override log', accent: 'emerald' },
  ],
  cloud: [
    { code: 'EDGE / WAF', label: 'Zero-Downtime Ingress', detail: 'Auto-scaling & rate guards', accent: 'sky' },
    { code: 'WORKERS', label: 'Resilient Queue & Cache', detail: 'Redis + BullMQ idempotent retries', accent: 'orange' },
    { code: 'RECOVERY', label: 'Verified Snapshots & SLA', detail: 'Automated PITR & health probes', accent: 'emerald' },
  ],
  web: [
    { code: 'PUBLIC', label: 'Self-Service Customer Portal', detail: 'Booking, tracking & live status', accent: 'orange' },
    { code: 'OPS', label: 'Unified Staff Desk', detail: 'Approvals, billing & queue triage', accent: 'sky' },
    { code: 'SYNC', label: 'Real-Time Notifications', detail: 'Email, SMS & status webhooks', accent: 'emerald' },
  ],
  'case-study': [
    { code: '01 / BOTTLENECK', label: 'Manual Latency & Risk', detail: 'Eliminated via deterministic locks', accent: 'orange' },
    { code: '02 / BLUEPRINT', label: 'Clean Domain Architecture', detail: 'Strict boundary & schema contracts', accent: 'sky' },
    { code: '03 / PRODUCTION', label: 'Verified Live Outcomes', detail: 'Zero conflict & full observability', accent: 'emerald' },
  ],
  editorial: [
    { code: 'PATTERN', label: 'Production Architecture Note', detail: 'Battle-tested schema & isolation', accent: 'orange' },
    { code: 'GUARDRAIL', label: 'Failure Mode Verification', detail: 'Deadlocks, retries & safety gates', accent: 'sky' },
    { code: 'OUTCOME', label: 'Observable Systems', detail: 'Measured latency & clean recovery', accent: 'emerald' },
  ],
};

function renderVariantIcon(variant: SceneVariant) {
  switch (variant) {
    case 'ai':
      return <Cpu className="h-4 w-4 text-brand-400" aria-hidden="true" />;
    case 'cloud':
      return <Cloud className="h-4 w-4 text-sky-400" aria-hidden="true" />;
    case 'case-study':
      return <GitBranch className="h-4 w-4 text-brand-400" aria-hidden="true" />;
    case 'web':
      return <Layers className="h-4 w-4 text-brand-400" aria-hidden="true" />;
    default:
      return <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />;
  }
}

const ACCENT_DOT: Record<'orange' | 'emerald' | 'sky' | 'neutral', string> = {
  orange: 'bg-brand-500 shadow-[0_0_10px_rgba(234,88,12,0.7)]',
  emerald: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]',
  sky: 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.65)]',
  neutral: 'bg-zinc-400',
};

/**
 * Interactive 3D Architectural Topology Visual.
 * Replaces repetitive static UI screenshots with a crisp, layered 3D schematic
 * that communicates system structure, isolation, and flow with pointer-tracked depth.
 */
export function Architectural3DScene({
  variant = 'platform',
  title,
  subtitle,
  badge = '3D ARCHITECTURE',
  layers,
  metrics,
  className,
}: Architectural3DSceneProps) {
  const stack = layers && layers.length > 0 ? layers : DEFAULT_LAYERS[variant];

  return (
    <Tilt3DCard maxTilt={4} animateIdle className={cn('rounded-[20px]', className)}>
      <div className="relative overflow-hidden rounded-[20px] border border-carbon-800 border-t-2 border-t-brand-600 bg-carbon-950 p-6 sm:p-7 text-white">
        {/* SVG Architectural Drafting Grid (Solid Stroke, Zero Gradients) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        >
          <defs>
            <pattern id="vt-arch-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.75" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#vt-arch-grid)" />
        </svg>

        <div className="relative z-10 flex flex-col gap-5">
          {/* Header Chrome */}
          <div className="flex items-center justify-between gap-3 border-b border-carbon-800 pb-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-carbon-800 bg-carbon-900">
                {renderVariantIcon(variant)}
              </span>
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-white truncate">{title}</div>
                {subtitle && (
                  <div className="font-mono text-[10px] text-zinc-400 truncate">{subtitle}</div>
                )}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-emerald-300 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              {badge}
            </span>
          </div>

          {/* 3D Isometric Stacked System Planes */}
          <div className="vt-perspective py-1">
            <div className="flex flex-col gap-2.5 vt-preserve-3d">
              {stack.map((layer, idx) => (
                <div
                  key={layer.code}
                  style={{
                    transform: `translateZ(${(stack.length - idx) * 10}px)`,
                  }}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-xl border border-carbon-800 bg-carbon-900/95 px-4 py-3 transition-transform duration-300 hover:translate-x-1',
                    idx === 0 && 'vt-animate-float-3d border-brand-500/30',
                    idx === 1 && 'vt-animate-float-3d-delayed',
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full shrink-0',
                        ACCENT_DOT[layer.accent ?? 'orange'],
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-brand-400">
                          {layer.code}
                        </span>
                        <span className="text-xs font-semibold text-white truncate">
                          {layer.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">{layer.detail}</p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>

          {/* Optional Bottom Telemetry Strip */}
          {metrics && metrics.length > 0 && (
            <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-carbon-800">
              {metrics.slice(0, 3).map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-carbon-800 bg-carbon-900/80 px-3 py-2"
                >
                  <div className="font-display text-base font-extrabold text-white">{m.value}</div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.05em] text-zinc-400 truncate">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Tilt3DCard>
  );
}
