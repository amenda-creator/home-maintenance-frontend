import ContractService from './contract-service';
import type {
  AnalyticsCostsRequest,
  AnalyticsCostsResponse,
  AssetCreateRequest,
  AssetListRequest,
  AssetListResponse,
  AssetMaintenanceScheduleRequest,
  AttachmentDownloadContentRequest,
  AttachmentDownloadContentResponse,
  AttachmentDownloadMetaRequest,
  AttachmentDownloadMetaResponse,
  AttachmentUploadRequest,
  AttachmentUploadResponse,
  AuditListRequest,
  AuthLoginRequest,
  AuthLoginResponse,
  AuthLogoutRequest,
  AuthPasswordResetConfirmRequest,
  AuthPasswordResetRequestRequest,
  AuthPasswordResetRequestResponse,
  AuthRefreshRequest,
  AuthRefreshResponse,
  AuthRegisterRequest,
  AuthRegisterResponse,
  DashboardSummaryResponse,
  HouseholdCreateRequest,
  HouseholdCreateResponse,
  HouseholdGetRequest,
  HouseholdInviteRequest,
  HouseholdInviteResponse,
  HouseholdListMembersRequest,
  HouseholdListMembersResponse,
  HouseholdListRequest,
  HouseholdListResponse,
  HouseholdUpdateMemberRequest,
  HouseholdUpdateMemberResponse,
  ListItemsResponse,
  NotificationRow,
  NotificationsListRequest,
  NotificationsMarkReadRequest,
  OkResponse,
  ProviderCreateRequest,
  ProviderListRequest,
  ProviderRow,
  ProviderUpdateRatingRequest,
  RecordCreateRequest,
  RecordRow,
  Room,
  RoomCreateRequest,
  RoomDeleteRequest,
  RoomUpdateRequest,
  SearchRequest,
  SearchResponse,
  TaskCreateRequest,
  TaskListRequest,
  TaskListResponse,
  TaskSetStatusRequest,
  WarrantyCreateRequest,
  WarrantyListExpiringRequest,
  WarrantyListExpiringResponse,
  AuditRow,
} from '../types';

export default class ApiService {
  private static instance: ApiService;
  private readonly contract: ContractService;

  private constructor() {
    this.contract = ContractService.getInstance();
  }

  static getInstance(): ApiService {
    if (!ApiService.instance) ApiService.instance = new ApiService();
    return ApiService.instance;
  }

  // --- Auth (READ surface in gateway; contract handles as read requests too) ---
  auth = {
    register: async (data: AuthRegisterRequest): Promise<AuthRegisterResponse> =>
      this.contract.submitContractReadRequest<AuthRegisterResponse>({ Service: 'Auth', Action: 'Register', data }),

    login: async (data: AuthLoginRequest): Promise<AuthLoginResponse> =>
      this.contract.submitContractReadRequest<AuthLoginResponse>({ Service: 'Auth', Action: 'Login', data }),

    refresh: async (data: AuthRefreshRequest): Promise<AuthRefreshResponse> =>
      this.contract.submitContractReadRequest<AuthRefreshResponse>({ Service: 'Auth', Action: 'Refresh', data }),

    logout: async (data: AuthLogoutRequest): Promise<OkResponse> =>
      this.contract.submitContractReadRequest<OkResponse>({ Service: 'Auth', Action: 'Logout', data }),

    passwordResetRequest: async (data: AuthPasswordResetRequestRequest): Promise<AuthPasswordResetRequestResponse> =>
      this.contract.submitContractReadRequest<AuthPasswordResetRequestResponse>({
        Service: 'Auth',
        Action: 'PasswordResetRequest',
        data,
      }),

    passwordResetConfirm: async (data: AuthPasswordResetConfirmRequest): Promise<OkResponse> =>
      this.contract.submitContractReadRequest<OkResponse>({ Service: 'Auth', Action: 'PasswordResetConfirm', data }),

    enable2fa: async (accessToken: string): Promise<OkResponse> =>
      this.contract.submitContractReadRequest<OkResponse>({ Service: 'Auth', Action: 'Enable2FA', data: { accessToken } }),

    verify2fa: async (accessToken: string, twoFactorToken: string): Promise<OkResponse> =>
      this.contract.submitContractReadRequest<OkResponse>({
        Service: 'Auth',
        Action: 'Verify2FA',
        data: { accessToken, twoFactorToken },
      }),
  };

  households = {
    create: async (data: HouseholdCreateRequest): Promise<HouseholdCreateResponse> =>
      this.contract.submitContractReadRequest<HouseholdCreateResponse>({ Service: 'Households', Action: 'Create', data }),

    get: async (data: HouseholdGetRequest): Promise<any> =>
      this.contract.submitContractReadRequest<any>({ Service: 'Households', Action: 'Get', data }),

    list: async (data: HouseholdListRequest): Promise<HouseholdListResponse> =>
      this.contract.submitContractReadRequest<HouseholdListResponse>({ Service: 'Households', Action: 'List', data }),

    invite: async (data: HouseholdInviteRequest): Promise<HouseholdInviteResponse> =>
      this.contract.submitContractReadRequest<HouseholdInviteResponse>({ Service: 'Households', Action: 'Invite', data }),

    updateMember: async (data: HouseholdUpdateMemberRequest): Promise<HouseholdUpdateMemberResponse> =>
      this.contract.submitContractReadRequest<HouseholdUpdateMemberResponse>({
        Service: 'Households',
        Action: 'UpdateMember',
        data,
      }),

    listMembers: async (data: HouseholdListMembersRequest): Promise<HouseholdListMembersResponse> =>
      this.contract.submitContractReadRequest<HouseholdListMembersResponse>({
        Service: 'Households',
        Action: 'ListMembers',
        data,
      }),
  };

  rooms = {
    list: async (data: { accessToken: string; householdId: number }): Promise<ListItemsResponse<Room>> =>
      this.contract.submitContractReadRequest<ListItemsResponse<Room>>({ Service: 'Rooms', Action: 'List', data }),

    create: async (data: RoomCreateRequest): Promise<{ id: number }> =>
      this.contract.submitContractReadRequest<{ id: number }>({ Service: 'Rooms', Action: 'Create', data }),

    update: async (data: RoomUpdateRequest): Promise<{ updated: boolean }> =>
      this.contract.submitContractReadRequest<{ updated: boolean }>({ Service: 'Rooms', Action: 'Update', data }),

    delete: async (data: RoomDeleteRequest): Promise<{ deleted: boolean }> =>
      this.contract.submitContractReadRequest<{ deleted: boolean }>({ Service: 'Rooms', Action: 'Delete', data }),
  };

  assets = {
    create: async (data: AssetCreateRequest): Promise<{ id: number }> =>
      this.contract.submitContractReadRequest<{ id: number }>({ Service: 'Assets', Action: 'Create', data }),

    list: async (data: AssetListRequest): Promise<AssetListResponse> =>
      this.contract.submitContractReadRequest<AssetListResponse>({ Service: 'Assets', Action: 'List', data }),

    maintenanceSchedule: async (data: AssetMaintenanceScheduleRequest): Promise<any> =>
      this.contract.submitContractReadRequest<any>({ Service: 'Assets', Action: 'MaintenanceSchedule', data }),
  };

  warranties = {
    create: async (data: WarrantyCreateRequest): Promise<{ id: number }> =>
      this.contract.submitContractReadRequest<{ id: number }>({ Service: 'Warranties', Action: 'Create', data }),

    listExpiring: async (data: WarrantyListExpiringRequest): Promise<WarrantyListExpiringResponse> =>
      this.contract.submitContractReadRequest<WarrantyListExpiringResponse>({
        Service: 'Warranties',
        Action: 'ListExpiring',
        data,
      }),
  };

  providers = {
    create: async (data: ProviderCreateRequest): Promise<{ id: number }> =>
      this.contract.submitContractReadRequest<{ id: number }>({ Service: 'Providers', Action: 'Create', data }),

    list: async (data: ProviderListRequest): Promise<ListItemsResponse<ProviderRow>> =>
      this.contract.submitContractReadRequest<ListItemsResponse<ProviderRow>>({ Service: 'Providers', Action: 'List', data }),

    updateRating: async (data: ProviderUpdateRatingRequest): Promise<{ updated: boolean }> =>
      this.contract.submitContractReadRequest<{ updated: boolean }>({ Service: 'Providers', Action: 'UpdateRating', data }),
  };

  tasks = {
    create: async (data: TaskCreateRequest): Promise<{ id: number }> =>
      this.contract.submitContractReadRequest<{ id: number }>({ Service: 'Tasks', Action: 'Create', data }),

    list: async (data: TaskListRequest): Promise<TaskListResponse> =>
      this.contract.submitContractReadRequest<TaskListResponse>({ Service: 'Tasks', Action: 'List', data }),

    start: async (data: TaskSetStatusRequest): Promise<{ updated: boolean; status: string }> =>
      this.contract.submitContractReadRequest<{ updated: boolean; status: string }>({ Service: 'Tasks', Action: 'Start', data }),

    complete: async (data: TaskSetStatusRequest): Promise<{ updated: boolean; status: string }> =>
      this.contract.submitContractReadRequest<{ updated: boolean; status: string }>({ Service: 'Tasks', Action: 'Complete', data }),

    cancel: async (data: TaskSetStatusRequest): Promise<{ updated: boolean; status: string }> =>
      this.contract.submitContractReadRequest<{ updated: boolean; status: string }>({ Service: 'Tasks', Action: 'Cancel', data }),
  };

  records = {
    create: async (data: RecordCreateRequest): Promise<{ id: number }> =>
      this.contract.submitContractReadRequest<{ id: number }>({ Service: 'Records', Action: 'Create', data }),

    list: async (data: { accessToken: string; householdId: number }): Promise<ListItemsResponse<RecordRow>> =>
      this.contract.submitContractReadRequest<ListItemsResponse<RecordRow>>({ Service: 'Records', Action: 'List', data }),
  };

  attachments = {
    upload: async (data: AttachmentUploadRequest): Promise<AttachmentUploadResponse> =>
      this.contract.submitContractReadRequest<AttachmentUploadResponse>({ Service: 'Attachments', Action: 'Upload', data }),

    downloadMeta: async (data: AttachmentDownloadMetaRequest): Promise<AttachmentDownloadMetaResponse> =>
      this.contract.submitContractReadRequest<AttachmentDownloadMetaResponse>({
        Service: 'Attachments',
        Action: 'DownloadMeta',
        data,
      }),

    downloadContent: async (data: AttachmentDownloadContentRequest): Promise<AttachmentDownloadContentResponse> =>
      this.contract.submitContractReadRequest<AttachmentDownloadContentResponse>({
        Service: 'Attachments',
        Action: 'DownloadContent',
        data,
      }),
  };

  dashboard = {
    summary: async (data: { accessToken: string; householdId: number }): Promise<DashboardSummaryResponse> =>
      this.contract.submitContractReadRequest<DashboardSummaryResponse>({ Service: 'Dashboard', Action: 'Summary', data }),
  };

  analytics = {
    costs: async (data: AnalyticsCostsRequest): Promise<AnalyticsCostsResponse> =>
      this.contract.submitContractReadRequest<AnalyticsCostsResponse>({ Service: 'Analytics', Action: 'Costs', data }),
  };

  search = {
    search: async (data: SearchRequest): Promise<SearchResponse> =>
      this.contract.submitContractReadRequest<SearchResponse>({ Service: 'Search', Action: 'Search', data }),
  };

  notifications = {
    list: async (data: NotificationsListRequest): Promise<ListItemsResponse<NotificationRow>> =>
      this.contract.submitContractReadRequest<ListItemsResponse<NotificationRow>>({
        Service: 'Notifications',
        Action: 'List',
        data,
      }),

    markRead: async (data: NotificationsMarkReadRequest): Promise<{ updated: boolean }> =>
      this.contract.submitContractReadRequest<{ updated: boolean }>({ Service: 'Notifications', Action: 'MarkRead', data }),
  };

  audit = {
    list: async (data: AuditListRequest): Promise<ListItemsResponse<AuditRow>> =>
      this.contract.submitContractReadRequest<ListItemsResponse<AuditRow>>({ Service: 'Audit', Action: 'List', data }),
  };

  events = {
    subscribe: async (data: { accessToken: string; householdId: number }): Promise<OkResponse> =>
      this.contract.submitContractReadRequest<OkResponse>({ Service: 'Events', Action: 'Subscribe', data }),
  };
}
