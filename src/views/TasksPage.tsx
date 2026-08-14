import { useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import type { TaskListResponse, TaskRow } from '../types';

export default function TasksPage() {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const [status, setStatus] = useState<TaskRow['Status'] | ''>('');

  const q = useInfiniteQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['tasks', selectedHouseholdId, status],
    initialPageParam: null as number | null,
    queryFn: async ({ pageParam }: { pageParam: number | null }) => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().tasks.list({
        accessToken,
        householdId: selectedHouseholdId,
        limit: 50,
        cursor: pageParam,
        status: status || undefined,
      });
    },
    getNextPageParam: (last: TaskListResponse) => last.nextCursor,
  });

  const rows: TaskRow[] = useMemo(() => {
    const pages: TaskListResponse[] = (q.data?.pages ?? []) as TaskListResponse[];
    return pages.flatMap((p: TaskListResponse) => p.items ?? []);
  }, [q.data]);

  const parentRef = useRef<HTMLDivElement | null>(null);
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 72,
    overscan: 10,
  });

  const setStatusM = useMutation({
    mutationFn: async ({ id, action }: { id: number; action: 'Start' | 'Complete' | 'Cancel' }) => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      const base = { accessToken, householdId: selectedHouseholdId, id };
      if (action === 'Start') return ApiService.getInstance().tasks.start(base);
      if (action === 'Complete') return ApiService.getInstance().tasks.complete(base);
      return ApiService.getInstance().tasks.cancel(base);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['tasks', selectedHouseholdId, status] });
    },
    onError: (e: unknown) => {
      dispatch(showSnackbar({ severity: 'error', message: e instanceof Error ? e.message : 'Update failed' }));
    },
  });

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Tasks</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  if (q.isLoading) return <Loading text="Loading tasks…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <p className="mt-1 text-sm text-gray-600">Virtualized table + status actions (Start/Complete/Cancel).</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value as TaskRow['Status'] | '')}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In progress</option>
            <option value="blocked">Blocked</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-3 text-sm font-semibold text-gray-900">Results: {rows.length}</div>

        <div ref={parentRef} className="h-[60vh] overflow-auto" role="region" aria-label="Tasks list">
          <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
            {virtualizer.getVirtualItems().map((v: VirtualItem) => {
              const t = rows[v.index];
              return (
                <div
                  key={t?.Id ?? v.key}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${v.start}px)` }}
                  className="border-b border-gray-50 px-5 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-gray-900">{t.Title}</div>
                      <div className="truncate text-xs text-gray-500">
                        Due {new Date(t.DueDate).toLocaleString()} • {t.Priority}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">{t.Status}</span>
                      <div className="hidden gap-2 md:flex">
                        <button
                          type="button"
                          disabled={setStatusM.isPending}
                          onClick={() => setStatusM.mutate({ id: t.Id, action: 'Start' })}
                          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                          Start
                        </button>
                        <button
                          type="button"
                          disabled={setStatusM.isPending}
                          onClick={() => setStatusM.mutate({ id: t.Id, action: 'Complete' })}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Complete
                        </button>
                        <button
                          type="button"
                          disabled={setStatusM.isPending}
                          onClick={() => setStatusM.mutate({ id: t.Id, action: 'Cancel' })}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-4">
          <div className="text-sm text-gray-600">{q.hasNextPage ? 'More available' : 'End of list'}</div>
          <button
            type="button"
            onClick={() => {
              if (!q.hasNextPage || q.isFetchingNextPage) return;
              void q.fetchNextPage().catch((e: unknown) =>
                dispatch(showSnackbar({ severity: 'error', message: e instanceof Error ? e.message : 'Load more failed' })),
              );
            }}
            disabled={!q.hasNextPage || q.isFetchingNextPage}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {q.isFetchingNextPage ? 'Loading…' : 'Load more'}
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        Kanban, Calendar, recurrence editing, bulk actions, and record creation dialog are supported by backend primitives,
        but require additional UI scaffolding. This baseline focuses on performance patterns (cursor pagination + virtualization).
      </div>
    </div>
  );
}
