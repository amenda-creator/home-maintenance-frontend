import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import type { AssetRow, ProviderRow, TaskRow } from '../types';

export default function SearchPage() {
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();
  const [q, setQ] = useState('');

  const query = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['search', selectedHouseholdId, q],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().search.search({ accessToken, householdId: selectedHouseholdId, q });
    },
  });

  const assets: AssetRow[] = query.data?.assets ?? [];
  const tasks: TaskRow[] = query.data?.tasks ?? [];
  const providers: ProviderRow[] = query.data?.providers ?? [];

  const total = useMemo(() => assets.length + tasks.length + providers.length, [assets.length, tasks.length, providers.length]);

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Search</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Search</h1>
        <p className="mt-1 text-sm text-gray-600">Search across assets, tasks and providers.</p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-gray-700" htmlFor="q">
          Search term
        </label>
        <input
          id="q"
          value={q}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)}
          placeholder="Try: dishwasher, plumbing, filter"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <div className="mt-2 text-xs text-gray-500">Results: {total}</div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Assets</h2>
          <div className="mt-3 space-y-2">
            {assets.slice(0, 10).map((a: AssetRow) => (
              <div key={a.Id} className="rounded-xl bg-gray-50 p-3">
                <div className="text-sm font-semibold text-gray-900">{a.Name}</div>
                <div className="text-xs text-gray-500">{a.Category}</div>
              </div>
            ))}
            {assets.length === 0 && <div className="text-sm text-gray-500">No matches.</div>}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Tasks</h2>
          <div className="mt-3 space-y-2">
            {tasks.slice(0, 10).map((t: TaskRow) => (
              <div key={t.Id} className="rounded-xl bg-gray-50 p-3">
                <div className="text-sm font-semibold text-gray-900">{t.Title}</div>
                <div className="text-xs text-gray-500">{t.Status}</div>
              </div>
            ))}
            {tasks.length === 0 && <div className="text-sm text-gray-500">No matches.</div>}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Providers</h2>
          <div className="mt-3 space-y-2">
            {providers.slice(0, 10).map((p: ProviderRow) => (
              <div key={p.Id} className="rounded-xl bg-gray-50 p-3">
                <div className="text-sm font-semibold text-gray-900">{p.Name}</div>
                <div className="text-xs text-gray-500">{p.ServiceCategory}</div>
              </div>
            ))}
            {providers.length === 0 && <div className="text-sm text-gray-500">No matches.</div>}
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        Deep-links to detail pages can be added once entity detail routes are introduced.
      </div>
    </div>
  );
}
