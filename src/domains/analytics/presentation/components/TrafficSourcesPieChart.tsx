import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { LeadSourceMetric } from '../../domain/entities/analytics-event.entity';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/shared/ui/card';
import { cn } from '@/shared/utils/cn';
import { VEYROO_CHART_PALETTE, useChartTheme } from '../utils/chartTheme';

export interface TrafficSourcesPieChartProps {
  sources?: LeadSourceMetric[];
  className?: string;
}

export function TrafficSourcesPieChart({
  sources,
  className = '',
}: TrafficSourcesPieChartProps) {
  const { legendColor, tooltipStyle } = useChartTheme();
  const data = (sources || []).map((s) => ({
    name: (s.source || 'Direct').replace('_', ' ').toUpperCase(),
    value: s.leadCount,
  }));

  return (
    <Card className={cn('border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900', className)}>
      <CardHeader>
        <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
          Inbound Acquisition Channels
        </CardTitle>
        <CardDescription className="text-xs text-slate-500">
          Source distribution of leads and client inquiries
        </CardDescription>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <p className="text-xs">
              No inbound acquisition source data recorded for this period.
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={VEYROO_CHART_PALETTE[index % VEYROO_CHART_PALETTE.length]}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: legendColor }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
