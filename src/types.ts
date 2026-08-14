export interface ContractMessage {
  Service: string;
  Action: string;
  data?: unknown;
}

export interface ContractResponse<T = unknown> {
  success?: T;
  error?: {
    code?: number;
    message?: string;
    details?: unknown;
  } | string;
  promiseId?: string;
}

export type HouseholdRole = 'owner' | 'admin' | 'member';
export type MembershipStatus = 'active' | 'invited' | 'revoked';

export interface AuthRegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthRegisterResponse {
  userId: number;
  email: string;
  name: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  accessToken?: string;
  refreshToken?: string;
  userId?: number;
  email?: string;
  twoFactorRequired?: boolean;
}

export interface AuthRefreshRequest {
  refreshToken: string;
}

export interface AuthRefreshResponse {
  accessToken: string;
  refreshToken: string;
  userId: number;
  email: string;
}

export interface AuthLogoutRequest {
  refreshToken: string;
}

export interface AuthPasswordResetRequestRequest {
  email: string;
}

export interface AuthPasswordResetRequestResponse {
  sent: boolean;
  demoResetToken?: string;
}

export interface AuthPasswordResetConfirmRequest {
  token: string;
  newPassword: string;
}

export interface OkResponse {
  [k: string]: unknown;
}

export interface Household {
  Id: number;
  Name: string;
  Street: string | null;
  City: string | null;
  State: string | null;
  Zip: string | null;
  Country: string | null;
  Timezone: string;
  CreatedAt: string;
  UpdatedAt: string;
  Role?: HouseholdRole;
}

export interface HouseholdCreateRequest {
  accessToken: string;
  name: string;
  timezone?: string;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  zip?: string | null;
  country?: string | null;
}

export interface HouseholdCreateResponse {
  id: number;
}

export interface HouseholdGetRequest {
  accessToken: string;
  id: number;
}

export interface HouseholdListRequest {
  accessToken: string;
}

export interface HouseholdListResponse {
  items: Household[];
}

export interface HouseholdInviteRequest {
  accessToken: string;
  householdId: number;
  userId: number;
  role: HouseholdRole;
}

export interface HouseholdInviteResponse {
  invited: boolean;
}

export interface HouseholdUpdateMemberRequest {
  accessToken: string;
  householdId: number;
  memberId: number;
  role?: HouseholdRole;
  status?: MembershipStatus;
}

export interface HouseholdUpdateMemberResponse {
  updated: boolean;
}

export interface HouseholdMemberRow {
  Id: number;
  HouseholdId: number;
  UserId: number;
  Role: HouseholdRole;
  InvitedAt: string | null;
  JoinedAt: string | null;
  Status: MembershipStatus;
  Email: string;
  Name: string;
}

export interface HouseholdListMembersRequest {
  accessToken: string;
  householdId: number;
}

export interface HouseholdListMembersResponse {
  items: HouseholdMemberRow[];
}

export interface Room {
  Id: number;
  HouseholdId: number;
  Name: string;
  Notes: string | null;
}

export interface RoomCreateRequest {
  accessToken: string;
  householdId: number;
  name: string;
  notes?: string | null;
}

export interface RoomUpdateRequest {
  accessToken: string;
  householdId: number;
  id: number;
  name?: string;
  notes?: string | null;
}

export interface RoomDeleteRequest {
  accessToken: string;
  householdId: number;
  id: number;
}

export interface ListItemsResponse<T> {
  items: T[];
}

export type AssetCategory = 'appliance' | 'system' | 'fixture' | 'other';

export interface AssetRow {
  Id: number;
  HouseholdId: number;
  RoomId: number | null;
  Name: string;
  Category: AssetCategory;
  Manufacturer: string | null;
  Model: string | null;
  SerialNumber: string | null;
  PurchaseDate: string | null;
  WarrantyExpiryDate: string | null;
  MaintenanceIntervalDays: number | null;
  Notes: string | null;
  AcquisitionCost: number | null;
  TagsJson: string | null;
  Active: number;
  Tags?: string[];
}

export interface AssetCreateRequest {
  accessToken: string;
  householdId: number;
  name: string;
  category: AssetCategory;
  roomId?: number | null;
  manufacturer?: string | null;
  model?: string | null;
  serial_number?: string | null;
  purchase_date?: string | null;
  warranty_expiry_date?: string | null;
  maintenance_interval_days?: number | null;
  notes?: string | null;
  acquisition_cost?: number | null;
  tags?: string[];
  active?: boolean;
}

export interface AssetListRequest {
  accessToken: string;
  householdId: number;
  limit?: number;
  cursor?: number | null;
  category?: AssetCategory;
  roomId?: number;
  active?: boolean;
  search?: string;
}

export interface AssetListResponse {
  items: AssetRow[];
  nextCursor: number | null;
  totalCountHint: number | null;
}

export interface AssetMaintenanceScheduleRequest {
  accessToken: string;
  householdId: number;
  assetId: number;
}

export interface TaskRow {
  Id: number;
  HouseholdId: number;
  AssetId: number | null;
  Title: string;
  Description: string | null;
  DueDate: string;
  ScheduledDate: string | null;
  Priority: 'low' | 'normal' | 'high' | 'critical';
  Status: 'pending' | 'in_progress' | 'blocked' | 'completed' | 'cancelled';
  AssignedToUserId: number | null;
  EstimatedCost: number | null;
  RecurrenceRule: string | null;
  IsRecurring: number;
  ParentRecurringTaskId: number | null;
  NextDueDate: string | null;
  CreatedByUserId: number;
  CreatedAt: string;
  UpdatedAt: string;
}

export interface TaskCreateRequest {
  accessToken: string;
  householdId: number;
  title: string;
  description?: string | null;
  due_date: string;
  scheduled_date?: string | null;
  priority?: 'low' | 'normal' | 'high' | 'critical';
  status?: 'pending' | 'in_progress' | 'blocked' | 'completed' | 'cancelled';
  asset_id?: number | null;
  assigned_to_user_id?: number | null;
  estimated_cost?: number | null;
  recurrence_rule?: string | null;
  is_recurring?: boolean;
  parent_recurring_task_id?: number | null;
  next_due_date?: string | null;
}

export interface TaskListRequest {
  accessToken: string;
  householdId: number;
  limit?: number;
  cursor?: number | null;
  status?: TaskRow['Status'];
  priority?: TaskRow['Priority'];
  asset_id?: number;
  assigned_to?: number;
  due_from?: string;
  due_to?: string;
}

export interface TaskListResponse {
  items: TaskRow[];
  nextCursor: number | null;
}

export interface TaskSetStatusRequest {
  accessToken: string;
  householdId: number;
  id: number;
}

export interface RecordRow {
  Id: number;
  HouseholdId: number;
  TaskId: number | null;
  AssetId: number | null;
  CompletedDate: string;
  Summary: string;
  ProviderId: number | null;
  ActualCost: number | null;
  DurationMinutes: number | null;
  Notes: string | null;
  CreatedByUserId: number;
  CreatedAt: string;
}

export interface RecordCreateRequest {
  accessToken: string;
  householdId: number;
  completed_date?: string | null;
  summary: string;
  task_id?: number | null;
  asset_id?: number | null;
  provider_id?: number | null;
  actual_cost?: number | null;
  duration_minutes?: number | null;
  notes?: string | null;
}

export interface WarrantyRow {
  Id: number;
  HouseholdId: number;
  AssetId: number;
  ProviderName: string | null;
  PolicyNumber: string | null;
  CoverageNotes: string | null;
  ExpiryDate: string;
  ContactInfo: string | null;
}

export interface WarrantyCreateRequest {
  accessToken: string;
  householdId: number;
  asset_id: number;
  expiry_date: string;
  provider_name?: string | null;
  policy_number?: string | null;
  coverage_notes?: string | null;
  contact_info?: unknown;
}

export interface WarrantyListExpiringRequest {
  accessToken: string;
  householdId: number;
  days?: number;
}

export interface WarrantyListExpiringResponse {
  items: WarrantyRow[];
  until: string;
}

export interface ProviderRow {
  Id: number;
  HouseholdId: number;
  Name: string;
  ServiceCategory: string;
  Email: string | null;
  Phone: string | null;
  Website: string | null;
  Address: string | null;
  Rating: number | null;
  Notes: string | null;
}

export interface ProviderCreateRequest {
  accessToken: string;
  householdId: number;
  name: string;
  service_category: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  address?: string | null;
  rating?: number | null;
  notes?: string | null;
}

export interface ProviderListRequest {
  accessToken: string;
  householdId: number;
  search?: string;
  category?: string;
}

export interface ProviderUpdateRatingRequest {
  accessToken: string;
  householdId: number;
  id: number;
  rating: number;
}

export interface DashboardSummaryResponse {
  rangeDays: number;
  upcoming: TaskRow[];
  overdue: TaskRow[];
  expiringWarranties: WarrantyRow[];
  recentRecords: RecordRow[];
  upcomingEstimatedCost: number;
}

export interface AnalyticsCostsRequest {
  accessToken: string;
  householdId: number;
  groupBy?: 'month' | 'asset' | 'provider';
  from?: string;
  to?: string;
}

export interface AnalyticsCostsItem {
  key: string | number;
  count: number;
  total: number;
}

export interface AnalyticsCostsResponse {
  groupBy: 'month' | 'asset' | 'provider';
  items: AnalyticsCostsItem[];
}

export interface SearchRequest {
  accessToken: string;
  householdId: number;
  q: string;
}

export interface SearchResponse {
  assets: AssetRow[];
  tasks: TaskRow[];
  providers: ProviderRow[];
}

export type NotificationType =
  | 'upcoming_maintenance'
  | 'overdue_task'
  | 'warranty_expiring'
  | 'task_assigned'
  | 'task_due_today';

export interface NotificationRow {
  Id: number;
  HouseholdId: number;
  UserId: number;
  Type: NotificationType;
  Payload: string;
  Read: number;
  CreatedAt: string;
}

export interface NotificationsListRequest {
  accessToken: string;
  householdId: number;
}

export interface NotificationsMarkReadRequest {
  accessToken: string;
  householdId: number;
  id: number;
}

export interface AuditRow {
  Id: number;
  HouseholdId: number;
  ActorUserId: number;
  EntityType: string;
  EntityId: number;
  Action: 'create' | 'update' | 'delete';
  Diff: string;
  CreatedAt: string;
}

export interface AuditListRequest {
  accessToken: string;
  householdId: number;
  entity_type?: string;
  actor_user_id?: number;
  from?: string;
  to?: string;
}

export interface AttachmentUploadRequest {
  accessToken: string;
  householdId: number;
  owner_type: 'task' | 'record' | 'asset' | 'warranty' | 'provider' | 'household';
  owner_id: number;
  filename: string;
  content_type: string;
  content_base64: string;
}

export interface AttachmentUploadResponse {
  id: number;
  sha256: string;
  sizeBytes: number;
  contentType: string;
}

export interface AttachmentDownloadMetaRequest {
  accessToken: string;
  householdId: number;
  id: number;
}

export interface AttachmentDownloadMetaResponse {
  id: number;
  filename: string;
  contentType: string;
  sizeBytes: number;
  sha256: string;
}

export interface AttachmentDownloadContentRequest {
  accessToken: string;
  householdId: number;
  id: number;
}

export interface AttachmentDownloadContentResponse {
  filename: string;
  contentType: string;
  contentBase64: string;
  sha256: string;
}
