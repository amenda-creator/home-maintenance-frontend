import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import type { Household, HouseholdMemberRow } from '../types';

export default function HouseholdsPage() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  const { accessToken } = useSession();
  const { selectedHouseholdId, setHouseholdId } = useHouseholdContext();

  const [name, setName] = useState('');
  const [timezone, setTimezone] = useState('UTC');

  const householdsQ = useQuery({
    queryKey: ['households'],
    queryFn: async () => {
      if (!accessToken) throw new Error('Missing access token');
      return ApiService.getInstance().households.list({ accessToken });
    },
  });

  const selected = useMemo(
    () => (householdsQ.data?.items ?? []).find((h: Household) => h.Id === selectedHouseholdId) ?? null,
    [householdsQ.data, selectedHouseholdId],
  );

  const membersQ = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['members', selectedHouseholdId],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Missing household context');
      return ApiService.getInstance().households.listMembers({ accessToken, householdId: selectedHouseholdId });
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!accessToken) throw new Error('Missing access token');
      return ApiService.getInstance().households.create({ accessToken, name, timezone });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['households'] });
      setName('');
      dispatch(showSnackbar({ severity: 'success', message: 'Household created.' }));
    },
    onError: (e: unknown) => {
      dispatch(showSnackbar({ severity: 'error', message: e instanceof Error ? e.message : 'Create failed' }));
    },
  });

  if (householdsQ.isLoading) return <Loading text="Loading households…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Households</h1>
        <p className="mt-1 text-sm text-gray-600">Create households and manage membership.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Your households</h2>
          <div className="mt-4 space-y-2">
            {(householdsQ.data?.items ?? []).map((h: Household) => (
              <button
                key={h.Id}
                type="button"
                onClick={() => setHouseholdId(h.Id)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
                  h.Id === selectedHouseholdId
                    ? 'border-blue-200 bg-blue-50'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="font-semibold text-gray-900">{h.Name}</div>
                <div className="text-xs text-gray-500">Role: {h.Role ?? 'member'} • TZ: {h.Timezone}</div>
              </button>
            ))}
            {(householdsQ.data?.items ?? []).length === 0 && (
              <div className="rounded-xl bg-gray-50 p-4 text-sm text-gray-600">No households yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900">Create household</h2>
          <form
            className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2"
            onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              void createMutation.mutateAsync();
            }}
          >
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="hhName">
                Name
              </label>
              <input
                id="hhName"
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="tz">
                Timezone
              </label>
              <input
                id="tz"
                value={timezone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTimezone(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {createMutation.isPending ? 'Creating…' : 'Create'}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <h3 className="text-base font-semibold text-gray-900">Members</h3>
            <p className="mt-1 text-sm text-gray-600">Role enforcement is done server-side; UI will reflect errors.</p>

            {!selectedHouseholdId ? (
              <div className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">Select a household to view members.</div>
            ) : membersQ.isLoading ? (
              <Loading text="Loading members…" heightClass="h-32" />
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] border-separate border-spacing-y-2">
                  <thead>
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-400">
                      <th className="px-3 py-2">Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">Role</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(membersQ.data?.items ?? []).map((m: HouseholdMemberRow) => (
                      <tr key={m.Id} className="rounded-xl bg-white shadow-sm">
                        <td className="px-3 py-3 text-sm font-medium text-gray-900">{m.Name}</td>
                        <td className="px-3 py-3 text-sm text-gray-600">{m.Email}</td>
                        <td className="px-3 py-3 text-sm text-gray-700">{m.Role}</td>
                        <td className="px-3 py-3 text-sm text-gray-700">{m.Status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {selected && (
              <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                Invitations are supported by the contract via <code>Households.Invite</code>, but this UI keeps the MVP
                list-only. Next step: add invite + role change + revoke with server-side validation.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
