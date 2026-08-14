import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import type { Room } from '../types';

export default function RoomsPage() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  const roomsQ = useQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['rooms', selectedHouseholdId],
    queryFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().rooms.list({ accessToken, householdId: selectedHouseholdId });
    },
  });

  const createM = useMutation({
    mutationFn: async () => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().rooms.create({ accessToken, householdId: selectedHouseholdId, name, notes });
    },
    onSuccess: async () => {
      setName('');
      setNotes('');
      await qc.invalidateQueries({ queryKey: ['rooms', selectedHouseholdId] });
      dispatch(showSnackbar({ severity: 'success', message: 'Room created.' }));
    },
    onError: (e: unknown) => {
      dispatch(showSnackbar({ severity: 'error', message: e instanceof Error ? e.message : 'Create failed' }));
    },
  });

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Rooms</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household from Dashboard or Households first.</p>
      </div>
    );
  }

  if (roomsQ.isLoading) return <Loading text="Loading rooms…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Rooms</h1>
        <p className="mt-1 text-sm text-gray-600">Organize assets by room.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900">Add room</h2>
          <form
            className="mt-4 space-y-3"
            onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              void createM.mutateAsync();
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="roomName">
                Name
              </label>
              <input
                id="roomName"
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="roomNotes">
                Notes
              </label>
              <textarea
                id="roomNotes"
                value={notes}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                rows={4}
              />
            </div>
            <button
              type="submit"
              disabled={createM.isPending}
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {createM.isPending ? 'Saving…' : 'Add room'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900">Room list</h2>
          <div className="mt-4 divide-y">
            {(roomsQ.data?.items ?? []).map((r: Room) => (
              <div key={r.Id} className="py-3">
                <div className="text-sm font-semibold text-gray-900">{r.Name}</div>
                {r.Notes ? <div className="text-sm text-gray-600">{r.Notes}</div> : null}
              </div>
            ))}
            {(roomsQ.data?.items ?? []).length === 0 ? (
              <div className="py-10 text-center text-sm text-gray-500">No rooms yet.</div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
