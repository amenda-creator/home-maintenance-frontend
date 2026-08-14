import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import type { RecordRow } from '../types';

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = String(v ?? '');
    if (/[\n",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  return [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
}

export default function RecordsPage() {
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const q = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['records', selectedHouseholdId],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().records.list({ accessToken, householdId: selectedHouseholdId });
    },
  });

  const rows: RecordRow[] = q.data?.items ?? [];

  const csv = useMemo(() => toCsv(rows as unknown as Record<string, unknown>[]), [rows]);

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Maintenance records</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  if (q.isLoading) return <Loading text="Loading records…" />;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Maintenance records</h1>
          <p className="mt-1 text-sm text-gray-600">Completed work history and costs.</p>
        </div>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download={`records_household_${selectedHouseholdId}.csv`}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Export CSV
        </a>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full border-separate border-spacing-y-2">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2">Completed</th>
                <th className="px-3 py-2">Summary</th>
                <th className="px-3 py-2">Asset</th>
                <th className="px-3 py-2">Task</th>
                <th className="px-3 py-2">Provider</th>
                <th className="px-3 py-2">Cost</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r: RecordRow) => (
                <tr key={r.Id} className="rounded-xl bg-white shadow-sm">
                  <td className="px-3 py-3 text-sm text-gray-700">{new Date(r.CompletedDate).toLocaleString()}</td>
                  <td className="px-3 py-3 text-sm font-medium text-gray-900">{r.Summary}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{r.AssetId ?? '—'}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{r.TaskId ?? '—'}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{r.ProviderId ?? '—'}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{r.ActualCost ?? '—'}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-sm text-gray-500">
                    No records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        Attachments are supported via Attachments.Upload/DownloadContent. Add per-record attachment browsing in a follow-up.
      </div>
    </div>
  );
}
