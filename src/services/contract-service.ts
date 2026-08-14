import type { ContractMessage, ContractResponse } from '../types';

const HotPocket = (window as any).HotPocket;

interface PendingResolver {
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
}

export default class ContractService {
  private static instance: ContractService;

  private client: any = null;
  private keyPair: any = null;
  private connected = false;
  private mockMode = false;
  private readonly promiseMap = new Map<string, PendingResolver>();

  private readonly servers: string[] = (import.meta.env.VITE_CONTRACT_URLS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  private mockDb: {
    accessToken: string;
    refreshToken: string;
    userId: number;
    email: string;
    households: any[];
    rooms: any[];
    assets: any[];
    providers: any[];
    tasks: any[];
    records: any[];
    warranties: any[];
    notifications: any[];
    audit: any[];
  } = {
    accessToken: 'mock_access',
    refreshToken: 'mock_refresh',
    userId: 1,
    email: 'demo@example.com',
    households: [
      {
        Id: 1,
        Name: 'Demo Household',
        Street: '1 Main St',
        City: 'Metropolis',
        State: 'CA',
        Zip: '90001',
        Country: 'US',
        Timezone: 'UTC',
        CreatedAt: new Date().toISOString(),
        UpdatedAt: new Date().toISOString(),
        Role: 'owner',
      },
    ],
    rooms: [
      { Id: 1, HouseholdId: 1, Name: 'Kitchen', Notes: '' },
      { Id: 2, HouseholdId: 1, Name: 'Garage', Notes: '' },
    ],
    assets: [
      {
        Id: 1,
        HouseholdId: 1,
        RoomId: 1,
        Name: 'Dishwasher',
        Category: 'appliance',
        Manufacturer: 'Acme',
        Model: 'DW-100',
        SerialNumber: 'SN123',
        PurchaseDate: '2024-01-10T00:00:00.000Z',
        WarrantyExpiryDate: '2026-01-10T00:00:00.000Z',
        MaintenanceIntervalDays: 180,
        Notes: '',
        AcquisitionCost: 599.99,
        TagsJson: '["kitchen","water"]',
        Active: 1,
        Tags: ['kitchen', 'water'],
      },
    ],
    providers: [
      {
        Id: 1,
        HouseholdId: 1,
        Name: 'Best Plumbing',
        ServiceCategory: 'plumbing',
        Email: 'plumb@example.com',
        Phone: '+15550001',
        Website: null,
        Address: null,
        Rating: 4.5,
        Notes: '',
      },
    ],
    tasks: [
      {
        Id: 1,
        HouseholdId: 1,
        AssetId: 1,
        Title: 'Clean dishwasher filter',
        Description: 'Routine maintenance',
        DueDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        ScheduledDate: null,
        Priority: 'normal',
        Status: 'pending',
        AssignedToUserId: 1,
        EstimatedCost: 0,
        RecurrenceRule: null,
        IsRecurring: 0,
        ParentRecurringTaskId: null,
        NextDueDate: null,
        CreatedByUserId: 1,
        CreatedAt: new Date().toISOString(),
        UpdatedAt: new Date().toISOString(),
      },
    ],
    records: [],
    warranties: [
      {
        Id: 1,
        HouseholdId: 1,
        AssetId: 1,
        ProviderName: 'Acme Warranty',
        PolicyNumber: 'POL-001',
        CoverageNotes: 'Parts & labor',
        ExpiryDate: '2026-01-10T00:00:00.000Z',
        ContactInfo: '{"phone":"+15550002"}',
      },
    ],
    notifications: [],
    audit: [],
  };

  private constructor() {}

  static getInstance(): ContractService {
    if (!ContractService.instance) {
      ContractService.instance = new ContractService();
    }
    return ContractService.instance;
  }

  async init(): Promise<boolean> {
    const urls = this.servers.join(',');
    const urlsPlaceholder = !urls || /example|placeholder|your-server/i.test(urls);

    if (import.meta.env.VITE_MOCK_MODE === 'true' || urlsPlaceholder || !HotPocket) {
      this.mockMode = true;
      console.warn(
        '[HomeKeep] Running in MOCK MODE. Set VITE_MOCK_MODE=false and configure VITE_CONTRACT_URLS to connect to HotPocket.',
      );
      return true;
    }

    if (!this.keyPair) this.keyPair = await HotPocket.generateKeys();
    if (!this.client) {
      this.client = await HotPocket.createClient(this.servers, this.keyPair);
    }

    this.registerEvents();

    if (!this.connected) {
      const ok = await this.client.connect();
      if (!ok) {
        throw new Error(
          'HotPocket connection failed. Verify VITE_CONTRACT_URLS (ws://localhost:8081) or enable VITE_MOCK_MODE=true.',
        );
      }
      this.connected = true;
    }

    return true;
  }

  private registerEvents(): void {
    this.client.on(HotPocket.events.disconnect, () => {
      this.connected = false;
      window.location.reload();
    });

    this.client.on(HotPocket.events.connectionChange, (server: string, action: string) => {
      console.log(`HotPocket ${action}: ${server}`);
    });

    this.client.on(HotPocket.events.contractOutput, (r: { outputs: unknown[] }) => {
      r.outputs.forEach((output) => {
        const parsed = this.deserialize<ContractResponse>(output);
        const pId = parsed.promiseId;
        if (!pId) return;
        const pending = this.promiseMap.get(pId);
        if (!pending) return;
        if (parsed.error) {
          const msg = typeof parsed.error === 'string' ? parsed.error : parsed.error.message || 'Contract error';
          pending.reject(new Error(msg));
        } else {
          pending.resolve(parsed.success);
        }
        this.promiseMap.delete(pId);
      });
    });

    this.client.on(HotPocket.events.healthEvent, (ev: unknown) => console.log(ev));
  }

  async submitContractReadRequest<T = unknown>(message: ContractMessage): Promise<T> {
    if (this.mockMode) return this.mockResponse<T>(message);
    const out = await this.client.submitContractReadRequest(this.serialize(message));
    const parsed = this.deserialize<ContractResponse<T>>(out);
    if (parsed.error) {
      const msg = typeof parsed.error === 'string' ? parsed.error : parsed.error.message || 'Contract error';
      throw new Error(msg);
    }
    return (parsed.success ?? null) as T;
  }

  async submitInputToContract<T = unknown>(message: ContractMessage): Promise<T> {
    if (this.mockMode) return this.mockResponse<T>(message);
    const promiseId = this.getUniqueId();

    const result = new Promise<T>((resolve, reject) => {
      this.promiseMap.set(promiseId, { resolve: resolve as (value: any) => void, reject });
    });

    const input = await this.client.submitContractInput(this.serialize({ promiseId, ...message }));
    const status = await input.submissionStatus;
    if (status.status !== 'accepted') {
      this.promiseMap.delete(promiseId);
      throw new Error(`Ledger rejection: ${status.reason ?? 'Unknown reason'}`);
    }

    return result;
  }

  private serialize(payload: unknown): string {
    return JSON.stringify(payload);
  }

  private deserialize<T>(output: unknown): T {
    if (typeof output === 'string') {
      try {
        return JSON.parse(output) as T;
      } catch {
        return output as T;
      }
    }
    return output as T;
  }

  private getUniqueId(): string {
    const bytes = new Uint8Array(10);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private async mockResponse<T>(message: ContractMessage): Promise<T> {
    await new Promise((r) => setTimeout(r, 120));

    const { Service, Action } = message;
    const d = (message.data ?? {}) as any;

    const ok = <X,>(success: X): X => success;

    if (Service === 'Auth' && Action === 'Register') {
      return ok({ userId: 2, email: String(d.email || '').toLowerCase(), name: String(d.name || 'User') }) as any as T;
    }
    if (Service === 'Auth' && Action === 'Login') {
      return ok({ accessToken: this.mockDb.accessToken, refreshToken: this.mockDb.refreshToken, userId: 1, email: this.mockDb.email }) as any as T;
    }
    if (Service === 'Auth' && Action === 'Refresh') {
      return ok({ accessToken: this.mockDb.accessToken, refreshToken: this.mockDb.refreshToken, userId: 1, email: this.mockDb.email }) as any as T;
    }
    if (Service === 'Auth' && Action === 'Logout') {
      return ok({ revoked: true }) as any as T;
    }
    if (Service === 'Auth' && Action === 'PasswordResetRequest') {
      return ok({ sent: true, demoResetToken: 'mock_reset_token' }) as any as T;
    }
    if (Service === 'Auth' && Action === 'PasswordResetConfirm') {
      return ok({ reset: true }) as any as T;
    }
    if (Service === 'Auth' && (Action === 'Enable2FA' || Action === 'Verify2FA')) {
      return ok({ supported: false, message: 'TOTP 2FA stubbed in this contract build' }) as any as T;
    }

    if (Service === 'Households' && Action === 'List') {
      return ok({ items: this.mockDb.households }) as any as T;
    }
    if (Service === 'Households' && Action === 'Create') {
      const nextId = Math.max(...this.mockDb.households.map((h) => h.Id)) + 1;
      this.mockDb.households.unshift({
        Id: nextId,
        Name: String(d.name || 'New Household'),
        Street: d.street ?? null,
        City: d.city ?? null,
        State: d.state ?? null,
        Zip: d.zip ?? null,
        Country: d.country ?? null,
        Timezone: d.timezone ?? 'UTC',
        CreatedAt: new Date().toISOString(),
        UpdatedAt: new Date().toISOString(),
        Role: 'owner',
      });
      return ok({ id: nextId }) as any as T;
    }

    if (Service === 'Rooms' && Action === 'List') {
      const items = this.mockDb.rooms.filter((r) => r.HouseholdId === Number(d.householdId));
      return ok({ items }) as any as T;
    }
    if (Service === 'Rooms' && Action === 'Create') {
      const nextId = Math.max(...this.mockDb.rooms.map((r) => r.Id)) + 1;
      this.mockDb.rooms.unshift({ Id: nextId, HouseholdId: Number(d.householdId), Name: d.name, Notes: d.notes ?? null });
      return ok({ id: nextId }) as any as T;
    }
    if (Service === 'Rooms' && Action === 'Update') {
      const idx = this.mockDb.rooms.findIndex((r) => r.Id === Number(d.id));
      if (idx >= 0) {
        this.mockDb.rooms[idx] = {
          ...this.mockDb.rooms[idx],
          Name: d.name ?? this.mockDb.rooms[idx].Name,
          Notes: d.notes ?? this.mockDb.rooms[idx].Notes,
        };
      }
      return ok({ updated: true }) as any as T;
    }
    if (Service === 'Rooms' && Action === 'Delete') {
      this.mockDb.rooms = this.mockDb.rooms.filter((r) => r.Id !== Number(d.id));
      return ok({ deleted: true }) as any as T;
    }

    if (Service === 'Assets' && Action === 'List') {
      const householdId = Number(d.householdId);
      const limit = Math.min(200, Math.max(1, Number(d.limit ?? 50)));
      const cursor = d.cursor ? Number(d.cursor) : null;
      let rows = this.mockDb.assets.filter((a) => a.HouseholdId === householdId);
      if (d.category) rows = rows.filter((a) => a.Category === d.category);
      if (d.roomId) rows = rows.filter((a) => a.RoomId === Number(d.roomId));
      if (d.active !== undefined) rows = rows.filter((a) => a.Active === (d.active ? 1 : 0));
      if (d.search) {
        const term = String(d.search).toLowerCase();
        rows = rows.filter((a) => String(a.Name).toLowerCase().includes(term));
      }
      rows = rows.sort((a, b) => b.Id - a.Id);
      if (cursor) rows = rows.filter((a) => a.Id < cursor);
      const slice = rows.slice(0, limit + 1);
      const hasMore = slice.length > limit;
      const items = slice.slice(0, limit);
      const nextCursor = hasMore ? items[items.length - 1]?.Id ?? null : null;
      return ok({ items, nextCursor, totalCountHint: null }) as any as T;
    }

    if (Service === 'Tasks' && Action === 'List') {
      const householdId = Number(d.householdId);
      const limit = Math.min(200, Math.max(1, Number(d.limit ?? 50)));
      const cursor = d.cursor ? Number(d.cursor) : null;
      let rows = this.mockDb.tasks.filter((t) => t.HouseholdId === householdId);
      if (d.status) rows = rows.filter((t) => t.Status === d.status);
      if (cursor) rows = rows.filter((t) => t.Id < cursor);
      rows = rows.sort((a, b) => b.Id - a.Id);
      const slice = rows.slice(0, limit + 1);
      const hasMore = slice.length > limit;
      const items = slice.slice(0, limit);
      const nextCursor = hasMore ? items[items.length - 1]?.Id ?? null : null;
      return ok({ items, nextCursor }) as any as T;
    }

    if (Service === 'Dashboard' && Action === 'Summary') {
      const householdId = Number(d.householdId);
      const tasks = this.mockDb.tasks.filter((t) => t.HouseholdId === householdId);
      return ok({
        rangeDays: 30,
        upcoming: tasks.filter((t) => t.Status !== 'completed').slice(0, 20),
        overdue: [],
        expiringWarranties: this.mockDb.warranties.filter((w) => w.HouseholdId === householdId),
        recentRecords: this.mockDb.records.filter((r) => r.HouseholdId === householdId),
        upcomingEstimatedCost: 0,
      }) as any as T;
    }

    if (Service === 'Notifications' && Action === 'List') {
      const householdId = Number(d.householdId);
      const items = this.mockDb.notifications.filter((n) => n.HouseholdId === householdId);
      return ok({ items }) as any as T;
    }

    if (Service === 'Search' && Action === 'Search') {
      const householdId = Number(d.householdId);
      const term = String(d.q ?? '').toLowerCase();
      if (!term) return ok({ assets: [], tasks: [], providers: [] }) as any as T;
      return ok({
        assets: this.mockDb.assets.filter((a) => a.HouseholdId === householdId && String(a.Name).toLowerCase().includes(term)),
        tasks: this.mockDb.tasks.filter((t) => t.HouseholdId === householdId && String(t.Title).toLowerCase().includes(term)),
        providers: this.mockDb.providers.filter((p) => p.HouseholdId === householdId && String(p.Name).toLowerCase().includes(term)),
      }) as any as T;
    }

    console.warn('[MOCK] Unhandled', Service, Action);
    return null as T;
  }
}
