import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import type { AnalyticsCostsItem } from '../types';

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max <= 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="grid grid-cols-12 items-center gap-3">
      <div className="col-span-4 truncate text-sm text-gray-700">{label}</div>
      <div className="col-span-6 h-2 overflow-hidden rounded-full bg-gray-100">
        <div className="h-2 bg-blue-600" style={{ width: `${pct}%` }} />
      </div>
      <div className="col-span-2 text-right text-sm font-semibold text-gray-900">${value.toFixed(2)}</div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const [groupBy, setGroupBy] = useState<'month' | 'asset' | 'provider'>('month');

  const q = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['analytics', selectedHouseholdId, groupBy],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().analytics.costs({ accessToken, householdId: selectedHouseholdId, groupBy });
    },
  });

  const items: AnalyticsCostsItem[] = q.data?.items ?? [];
  const max: number = useMemo(() => Math.max(0, ...items.map((i: AnalyticsCostsItem) => Number(i.total ?? 0))), [items]);

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Analytics</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  if (q.isLoading) return <Loading text="Loading analytics…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-1 text-sm text-gray-600">Cost analytics from MaintenanceRecord (grouped by backend).</p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="groupBy">
            Group by
          </label>
          <select
            id="groupBy"
            value={groupBy}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setGroupBy(e.target.value as 'month' | 'asset' | 'provider')
            }
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="month">Month</option>
            <option value="asset">Asset</option>
            <option value="provider">Provider</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Totals</h2>
        <div className="mt-4 space-y-3">
          {items.slice(0, 20).map((i: AnalyticsCostsItem) => (
            <div key={String(i.key)}>
              <Bar label={String(i.key)} value={Number(i.total ?? 0)} max={max} />
            </div>
          ))}
          {items.length === 0 && <div className="py-10 text-center text-sm text-gray-500">No records/costs yet.</div>}
        </div>
      </div>

      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        The contract currently supports groupBy: month|asset|provider. Category analytics would require a join or derived
        data.
      </div>
    </div>
  );
}
