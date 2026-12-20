import { create } from 'zustand';
import { queryClient } from '../lib/queryClient';

export type ScopeLevel = 'own' | 'team' | 'all';
export type FontScale = 'normal' | 'large' | 'xlarge';

export interface AuthRole {
  id: string;
  name: string;
  slug: string;
  is_primary: boolean;
}

export interface AuthUser {
  id: string;
  company_id: string;
  name: string;
  email: string;
  mobile: string | null;
  status: string;
  is_platform_admin?: boolean;
  subscription?: {
    status: string;
    plan_name: string;
    plan_id: string | null;
    modules?: string[];
    ends_at: string | null;
    days_remaining: number;
    is_trial: boolean;
    is_expired: boolean;
    is_expiring_soon: boolean;
  } | null;
  mfa_enabled: boolean;
  last_login_at: string | null;
  roles: AuthRole[];
  employee: {
    id: string;
    employee_code: string;
    department: string | null;
    designation: string | null;
  } | null;
  permissions: Record<string, Record<string, ScopeLevel>>;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  requiresOtp: boolean;
  challengeId: string | null;
  theme: 'dark' | 'light';
  fontScale: FontScale;
  toasts: ToastItem[];

  setSession: (accessToken: string, refreshToken: string, user: AuthUser) => void;
  setOtpChallenge: (challengeId: string) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setFontScale: (fontScale: FontScale) => void;
  addToast: (messageOrType: string, typeOrMessage?: string) => void;
  removeToast: (id: string) => void;
  can: (module: string, action: string, requiredScope?: ScopeLevel) => boolean;
}

const SCOPE_RANK: Record<ScopeLevel, number> = {
  own: 1,
  team: 2,
  all: 3,
};

const STORAGE_KEY = 'just_tours_auth_v1';

function loadInitial(): { accessToken: string | null; refreshToken: string | null; user: AuthUser | null; theme: 'dark' | 'light'; fontScale: FontScale } {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        accessToken: parsed.accessToken || null,
        refreshToken: parsed.refreshToken || null,
        user: parsed.user || null,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        fontScale: parsed.fontScale === 'large' || parsed.fontScale === 'xlarge' ? parsed.fontScale : 'normal',
      };
    }
  } catch {
    // ignore storage errors
  }
  return { accessToken: null, refreshToken: null, user: null, theme: 'dark', fontScale: 'normal' };
}

function persist(accessToken: string | null, refreshToken: string | null, user: AuthUser | null, theme: 'dark' | 'light', fontScale: FontScale) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, refreshToken, user, theme, fontScale }));
    }
  } catch {
    // ignore
  }
}

const initial = loadInitial();

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: initial.accessToken,
  refreshToken: initial.refreshToken,
  user: initial.user,
  isAuthenticated: Boolean(initial.accessToken && initial.user),
  requiresOtp: false,
  challengeId: null,
  theme: initial.theme,
  fontScale: initial.fontScale,
  toasts: [],

  setSession: (accessToken, refreshToken, user) => {
    if (get().user?.id !== user.id || get().user?.company_id !== user.company_id) queryClient.clear();
    persist(accessToken, refreshToken, user, get().theme, get().fontScale);
    set({
      accessToken,
      refreshToken,
      user,
      isAuthenticated: true,
      requiresOtp: false,
      challengeId: null,
    });
  },

  setOtpChallenge: (challengeId) => {
    set({ requiresOtp: true, challengeId });
  },

  setUser: (user) => {
    const { accessToken, refreshToken, theme, fontScale } = get();
    persist(accessToken, refreshToken, user, theme, fontScale);
    set({ user });
  },

  clearSession: () => {
    queryClient.clear();
    persist(null, null, null, get().theme, get().fontScale);
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      requiresOtp: false,
      challengeId: null,
    });
  },

  setTheme: (theme) => {
    const { accessToken, refreshToken, user, fontScale } = get();
    persist(accessToken, refreshToken, user, theme, fontScale);
    set({ theme });
  },

  setFontScale: (fontScale) => {
    const { accessToken, refreshToken, user, theme } = get();
    persist(accessToken, refreshToken, user, theme, fontScale);
    set({ fontScale });
  },

  addToast: (messageOrType, typeOrMessage) => {
    const isLevelFirst =
      typeOrMessage !== undefined &&
      (messageOrType === 'success' || messageOrType === 'error' || messageOrType === 'info');
    const type: 'success' | 'error' | 'info' = isLevelFirst
      ? (messageOrType as 'success' | 'error' | 'info')
      : typeOrMessage === 'success' || typeOrMessage === 'error' || typeOrMessage === 'info'
      ? typeOrMessage
      : 'info';
    const message = isLevelFirst ? String(typeOrMessage) : messageOrType;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    if (typeof window !== 'undefined') {
      setTimeout(() => get().removeToast(id), 4500);
    }
  },

  removeToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  can: (module, action, requiredScope) => {
    const user = get().user;
    if (!user || user.status !== 'active' || !user.permissions) {
      return false;
    }
    const grantedScope = user.permissions[module]?.[action];
    if (!grantedScope) {
      return false;
    }
    if (!requiredScope) {
      return true;
    }
    return (SCOPE_RANK[grantedScope] ?? 0) >= (SCOPE_RANK[requiredScope] ?? 3);
  },
}));
