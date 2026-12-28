import { AuthUser, useAuthStore } from '../store/authStore';

export interface ApiErrorShape {
  code: string;
  message: string;
  field_errors: Record<string, string[]>;
  request_id: string | null;
  status: number;
}

export class ApiClientError extends Error implements ApiErrorShape {
  code: string;
  field_errors: Record<string, string[]>;
  request_id: string | null;
  status: number;

  constructor(payload: Partial<ApiErrorShape>, status: number) {
    const firstFieldMsg = payload.field_errors
      ? Object.values(payload.field_errors).flat().find(Boolean)
      : undefined;
    super(firstFieldMsg || payload.message || 'Request failed');
    this.code = payload.code || 'HTTP_ERROR';
    this.field_errors = payload.field_errors || {};
    this.request_id = payload.request_id || null;
    this.status = status;
  }
}

const configuredApiOrigin = (
  ((import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_URL ?? '')
)
  .trim()
  .replace(/\/+$/, '');

const isLocalProxyOrigin =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  window.location.port === '3000';

export const API_BASE = !isLocalProxyOrigin && configuredApiOrigin ? `${configuredApiOrigin}/api/v1` : '/api/v1';
const pendingRefreshes = new Map<string, Promise<boolean>>();

async function tryRefreshToken(): Promise<boolean> {
  const { refreshToken, setSession, clearSession } = useAuthStore.getState();
  if (!refreshToken) {
    clearSession();
    return false;
  }
  const pending = pendingRefreshes.get(refreshToken);
  if (pending) return pending;

  const refresh = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        if ([401, 403].includes(res.status) && useAuthStore.getState().refreshToken === refreshToken) clearSession();
        return false;
      }

      const json = await res.json();
      if (useAuthStore.getState().refreshToken !== refreshToken) return false;
      const d = json.data;
      if (d?.access_token && d?.refresh_token && d?.user) {
        setSession(d.access_token, d.refresh_token, d.user);
        return true;
      }
      clearSession();
      return false;
    } catch {
      return false;
    }
  })();
  pendingRefreshes.set(refreshToken, refresh);
  try {
    return await refresh;
  } finally {
    pendingRefreshes.delete(refreshToken);
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { idempotencyKey?: string; skipAuthRetry?: boolean } = {}
): Promise<T> {
  const { accessToken, user } = useAuthStore.getState();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }
  if (options.idempotencyKey) {
    headers.set('Idempotency-Key', options.idempotencyKey);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && accessToken && !options.skipAuthRetry &&
      (!path.startsWith('/auth/') || path === '/auth/me' || path === '/auth/logout') &&
      !new Headers(options.headers).has('Authorization') && useAuthStore.getState().user?.id === user?.id) {
    const refreshed = useAuthStore.getState().accessToken !== accessToken || await tryRefreshToken();
    if (refreshed) {
      return apiRequest<T>(path, { ...options, skipAuthRetry: true });
    }
  }

  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiClientError({ message: 'The CRM API returned an invalid response.' }, res.status);
  }

  if (!res.ok) {
    throw new ApiClientError(json, res.status);
  }

  return json as T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface UserRecord {
  id: string;
  company_id: string;
  name: string;
  email: string;
  mobile: string | null;
  status: 'active' | 'inactive' | 'locked';
  mfa_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
  roles: Array<{ id: string; name: string; slug: string; is_primary: boolean }>;
  employee: {
    id: string;
    employee_code: string;
    department: string | null;
    designation: string | null;
  } | null;
}

export interface RoleRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_system: boolean;
  users_count?: number;
  permissions_count?: number;
  permissions?: Array<{ id: string; module: string; action: string; scope: 'own' | 'team' | 'all' }>;
}

export interface PermissionMatrixResponse {
  modules: string[];
  actions: string[];
  scopes: ('own' | 'team' | 'all')[];
  permissions: Array<{ id: string; module: string; action: string; scope: 'own' | 'team' | 'all'; description: string | null }>;
}

export interface CompanyProfile {
  id: string;
  legal_name: string;
  trade_name: string;
  pan: string | null;
  gstin: string | null;
  address: string | null;
  state_code: string | null;
  currency_code: string;
  bank_details: {
    bank_name?: string;
    account_name?: string;
    account_number?: string;
    ifsc?: string;
    branch?: string;
  } | null;
  logo_file_id: string | null;
}

export interface NumberSequenceRecord {
  id: string;
  type: 'lead' | 'quotation' | 'booking' | 'invoice' | 'receipt' | 'voucher';
  financial_year: string;
  prefix: string;
  next_value: number;
  padding: number;
}

export interface ApprovalLimitRecord {
  id: string;
  role_id: string | null;
  employee_id: string | null;
  module: string;
  max_discount_percent: string;
  max_discount_amount: string;
  credit_override_limit: string;
  role?: { id: string; name: string; slug: string } | null;
  employee?: { id: string; employee_code: string; user?: { name: string } } | null;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor?: { id: string; name: string; email: string } | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  before_json: Record<string, any> | null;
  after_json: Record<string, any> | null;
  ip: string | null;
  user_agent: string | null;
  request_id: string | null;
  occurred_at: string;
}

export interface SystemHealthData {
  status: 'healthy' | 'degraded';
  timestamp_utc: string;
  php_version: string;
  laravel_version: string;
  database: { driver: string; status: string; latency_ms: number };
  storage: { disk: string; writable: boolean };
  cache_driver: string;
  queue_driver: string;
  metrics: {
    active_company: string | null;
    users_count: number;
    audit_logs_count: number;
  };
}

export type LoginResult =
  | { requires_otp: true; challenge_id: string; expires_in: number; dev_otp?: string }
  | { requires_otp: false; access_token: string; refresh_token: string; token_type: string; expires_in: number; user: AuthUser };
