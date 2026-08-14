import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import type { AuditRow } from '../types';

export default function AuditPage() {
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const [entityType, setEntityType] = useState('');

  const q = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['audit', selectedHouseholdId, entityType],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().audit.list({
        accessToken,
        householdId: selectedHouseholdId,
        entity_type: entityType || undefined,
      });
    },
  });

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Audit history</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  if (q.isLoading) return <Loading text="Loading audit log…" />;

  const items: AuditRow[] = q.data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Audit history</h1>
          <p className="mt-1 text-sm text-gray-600">Owner/admin only (enforced server-side).</p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="entityType">
            Entity type filter
          </label>
          <input
            id="entityType"
            value={entityType}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEntityType(e.target.value)}
            placeholder="e.g., Asset, Room, MaintenanceTask"
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-[900px] w-full border-separate border-spacing-y-2">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-400">
                <th className="px-3 py-2">Time</th>
                <th className="px-3 py-2">Actor</th>
                <th className="px-3 py-2">Entity</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Diff</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a: AuditRow) => (
                <tr key={a.Id} className="rounded-xl bg-white shadow-sm">
                  <td className="px-3 py-3 text-sm text-gray-700">{new Date(a.CreatedAt).toLocaleString()}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">{a.ActorUserId}</td>
                  <td className="px-3 py-3 text-sm text-gray-700">
                    {a.EntityType} #{a.EntityId}
                  </td>
                  <td className="px-3 py-3 text-sm font-semibold text-gray-900">{a.Action}</td>
                  <td className="px-3 py-3">
                    <pre className="max-w-[520px] whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-3 text-xs text-gray-700">
                      {a.Diff}
                    </pre>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-10 text-center text-sm text-gray-500">
                    No audit entries.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
