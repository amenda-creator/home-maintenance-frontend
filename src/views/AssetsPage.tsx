import { useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import ApiService from '../services/api-service';
import Loading from '../Components/Shared/Loading';
import { useSession } from '../hooks/useSession';
import { useHouseholdContext } from '../hooks/useHouseholdContext';
import { showSnackbar } from '../features/snackbar/snackbarSlice';
import type { AssetCategory, AssetListResponse, AssetRow } from '../types';

export default function AssetsPage() {
  const dispatch = useDispatch();
  const { accessToken } = useSession();
  const { selectedHouseholdId } = useHouseholdContext();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AssetCategory | ''>('');
  const [activeOnly, setActiveOnly] = useState(true);

  const q = useInfiniteQuery({
    enabled: !!accessToken && !!selectedHouseholdId,
    queryKey: ['assets', selectedHouseholdId, search, category, activeOnly],
    initialPageParam: null as number | null,
    queryFn: async ({ pageParam }: { pageParam: number | null }) => {
      if (!accessToken || !selectedHouseholdId) throw new Error('Select a household first');
      return ApiService.getInstance().assets.list({
        accessToken,
        householdId: selectedHouseholdId,
        limit: 50,
        cursor: pageParam,
        search: search || undefined,
        category: category || undefined,
        active: activeOnly ? true : undefined,
      });
    },
    getNextPageParam: (last: AssetListResponse) => last.nextCursor,
  });

  const rows: AssetRow[] = useMemo(() => {
    const pages: AssetListResponse[] = (q.data?.pages ?? []) as AssetListResponse[];
    return pages.flatMap((p: AssetListResponse) => p.items ?? []);
  }, [q.data]);

  const parentRef = useRef<HTMLDivElement | null>(null);

  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64,
    overscan: 10,
  });

  const items = virtualizer.getVirtualItems();

  if (!selectedHouseholdId) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">Assets</h1>
        <p className="mt-2 text-sm text-gray-600">Select a household first.</p>
      </div>
    );
  }

  if (q.isLoading) return <Loading text="Loading assets…" />;

  if (q.error) {
    dispatch(
      showSnackbar({
        severity: 'error',
        message: q.error instanceof Error ? q.error.message : 'Failed to load assets',
      }),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assets</h1>
          <p className="mt-1 text-sm text-gray-600">Virtualized list with cursor pagination for large datasets.</p>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 md:max-w-3xl md:grid-cols-3">
          <input
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            placeholder="Search name/manufacturer/model/serial"
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
          <select
            value={category}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCategory(e.target.value as AssetCategory | '')}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All categories</option>
            <option value="appliance">Appliance</option>
            <option value="system">System</option>
            <option value="fixture">Fixture</option>
            <option value="other">Other</option>
          </select>
          <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setActiveOnly(e.target.checked)}
            />
            Active only
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-3 text-sm font-semibold text-gray-900">Results: {rows.length}</div>

        <div ref={parentRef} className="h-[60vh] overflow-auto" role="region" aria-label="Assets list">
          <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
            {items.map((v: VirtualItem) => {
              const row = rows[v.index];
              return (
                <div
                  key={row?.Id ?? v.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${v.start}px)`,
                  }}
                  className="border-b border-gray-50 px-5 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-gray-900">{row.Name}</div>
                      <div className="truncate text-xs text-gray-500">
                        {row.Category} • {row.Manufacturer ?? '—'} {row.Model ?? ''}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                        row.Active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {row.Active ? 'Active' : 'Inactive'}
                    </span>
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
    </div>
  );
}
