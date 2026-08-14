import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import type { NotificationRow } from '../types';

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const pollMs = Number(import.meta.env.VITE_NOTIF_POLL_MS ?? '15000');

  const q = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['notifications', selectedHouseholdId],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().notifications.list({ accessToken, householdId: selectedHouseholdId });
    },
    refetchInterval: pollMs,
  });

  useEffect(() => {
    const subscribe = async (): Promise<void> => {
      if (!accessToken || !selectedHouseholdId) return;
      try {
        await ApiService.getInstance().events.subscribe({ accessToken, householdId: selectedHouseholdId });
      } catch {
        // ignore: contract only returns a hint
      }
    };
    void subscribe();
  }, [accessToken, selectedHouseholdId]);

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  if (q.isLoading) return <Loading text="Loading notifications…" />;

  if (q.error) {
    dispatch(showSnackbar({ severity: 'error', message: q.error instanceof Error ? q.error.message : 'Failed' }));
  }

  const items: NotificationRow[] = q.data?.items ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
        <p className="mt-1 text-sm text-gray-600">Real-time SSE is not available in HotPocket; this view polls the contract.</p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-gray-900">Inbox</div>
          <button
            type="button"
            onClick={() => qc.invalidateQueries({ queryKey: ['notifications', selectedHouseholdId] })}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 divide-y">
          {items.map((n: NotificationRow) => (
            <div key={n.Id} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-gray-900">{n.Type}</div>
                  <div className="mt-1 text-xs text-gray-500">{new Date(n.CreatedAt).toLocaleString()}</div>
                  <pre className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-gray-50 p-3 text-xs text-gray-700">
                    {n.Payload}
                  </pre>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    n.Read ? 'bg-gray-100 text-gray-600' : 'bg-blue-50 text-blue-700'
                  }`}
                >
                  {n.Read ? 'Read' : 'Unread'}
                </span>
              </div>
            </div>
          ))}

          {items.length === 0 && <div className="py-10 text-center text-sm text-gray-500">No notifications.</div>}
        </div>
      </div>

      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        Settings like reminder windows and per-type toggles are stored server-side as NotificationPreferences JSON on User,
        but this contract build does not expose CRUD for it yet.
      </div>
    </div>
  );
}
