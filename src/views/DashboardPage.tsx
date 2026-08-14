import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CalendarClock, DollarSign, ShieldCheck } from 'lucide-react';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import type { Household, TaskRow, WarrantyRow } from '../types';

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{title}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className="rounded-2xl bg-gray-50 p-3 text-gray-700">{icon}</div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { accessToken } = useSession();
  const { selectedHouseholdId, setHouseholdId } = useHouseholdContext();

  const householdsQ = useQuery({
    queryKey: ['households'],
    queryFn: async () => {
      if (!accessToken) throw new Error('Missing access token');
      return ApiService.getInstance().households.list({ accessToken });
    },
  });

  useEffect(() => {
    const first = householdsQ.data?.items?.[0]?.Id ?? null;
    if (!selectedHouseholdId && first) setHouseholdId(first);
  }, [householdsQ.data, selectedHouseholdId, setHouseholdId]);

  const summaryQ = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['dashboard', selectedHouseholdId],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Missing household context');
      return ApiService.getInstance().dashboard.summary({ accessToken, householdId: selectedHouseholdId });
    },
  });

  if (householdsQ.isLoading || summaryQ.isLoading) return <Loading text="Loading dashboard…" />;

  if (householdsQ.error) {
    dispatch(
      showSnackbar({
        severity: 'error',
        message: householdsQ.error instanceof Error ? householdsQ.error.message : 'Failed',
      }),
    );
  }

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">No household selected</h1>
        <p className="mt-2 text-sm text-gray-600">Create a household to start tracking maintenance.</p>
      </div>
    );
  }

  const summary = summaryQ.data;
  const upcomingCount = summary?.upcoming?.length ?? 0;
  const overdueCount = summary?.overdue?.length ?? 0;
  const expiringCount = summary?.expiringWarranties?.length ?? 0;
  const upcomingCost = summary?.upcomingEstimatedCost ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">Overview for the selected household.</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="hh">
            Household
          </label>
          <select
            id="hh"
            value={selectedHouseholdId}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setHouseholdId(Number(e.target.value))}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {(householdsQ.data?.items ?? []).map((h: Household) => (
              <option key={h.Id} value={h.Id}>
                {h.Name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Upcoming tasks" value={String(upcomingCount)} icon={<CalendarClock className="h-5 w-5" />} />
        <StatCard title="Overdue" value={String(overdueCount)} icon={<AlertTriangle className="h-5 w-5" />} />
        <StatCard title="Expiring warranties" value={String(expiringCount)} icon={<ShieldCheck className="h-5 w-5" />} />
        <StatCard
          title="Upcoming cost (30d)"
          value={`$${Number(upcomingCost).toFixed(2)}`}
          icon={<DollarSign className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming maintenance</h2>
          <p className="mt-1 text-sm text-gray-600">Next 30 days (contract default).</p>
          <div className="mt-4 divide-y">
            {(summary?.upcoming ?? []).slice(0, 8).map((t: TaskRow) => (
              <div key={t.Id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-medium text-gray-900">{t.Title}</div>
                  <div className="text-xs text-gray-500">Due {new Date(t.DueDate).toLocaleString()}</div>
                </div>
                <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">{t.Status}</span>
              </div>
            ))}
            {(summary?.upcoming ?? []).length === 0 && <div className="py-10 text-center text-sm text-gray-500">No upcoming tasks.</div>}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Expiring warranties</h2>
          <p className="mt-1 text-sm text-gray-600">Next 30 days (contract default).</p>
          <div className="mt-4 divide-y">
            {(summary?.expiringWarranties ?? []).slice(0, 8).map((w: WarrantyRow) => (
              <div key={w.Id} className="flex items-center justify-between py-3">
                <div>
                  <div className="text-sm font-medium text-gray-900">Asset #{w.AssetId}</div>
                  <div className="text-xs text-gray-500">Expires {new Date(w.ExpiryDate).toLocaleDateString()}</div>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">Warranty</span>
              </div>
            ))}
            {(summary?.expiringWarranties ?? []).length === 0 && (
              <div className="py-10 text-center text-sm text-gray-500">No warranties expiring soon.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
