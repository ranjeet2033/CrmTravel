import React, { useEffect, useMemo, useState } from 'react';
import { Shield, Plus, Save, Trash2, Loader2, Edit2, Search, RotateCcw, X } from 'lucide-react';
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  usePermissionsMatrixQuery,
  useRoleDetailQuery,
  useRolesQuery,
  useSyncRolePermissionsMutation,
  useUpdateRoleMutation,
} from '../../api/useFoundationApi';
import { RoleRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import ConfirmDialog from '../common/ConfirmDialog';

export default function RolesPermissionsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const canViewMatrix = can('permissions', 'view');
  const canAdministerMatrix = can('permissions', 'administer');

  const { data: rolesRes, isLoading: loadingRoles } = useRolesQuery();
  const { data: matrixRes } = usePermissionsMatrixQuery();

  const roles = rolesRes?.data || [];
  const matrix = matrixRes?.data;

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [selectedPermIds, setSelectedPermIds] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState(false);

  const [roleSearch, setRoleSearch] = useState('');
  const [moduleSearch, setModuleSearch] = useState('');
  const [assignedOnly, setAssignedOnly] = useState(false);

  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const [editRoleTarget, setEditRoleTarget] = useState<RoleRecord | null>(null);
  const [editRoleName, setEditRoleName] = useState('');
  const [editRoleDesc, setEditRoleDesc] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedRoleId && roles.length > 0) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNewRoleOpen(false);
        setEditRoleTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { data: roleDetailRes, isLoading: loadingDetail } = useRoleDetailQuery(selectedRoleId);
  const syncMut = useSyncRolePermissionsMutation();
  const createRoleMut = useCreateRoleMutation();
  const updateRoleMut = useUpdateRoleMutation();
  const deleteRoleMut = useDeleteRoleMutation();

  useEffect(() => {
    if (roleDetailRes?.data?.permissions) {
      setSelectedPermIds(new Set(roleDetailRes.data.permissions.map((p) => p.id)));
      setDirty(false);
    }
  }, [roleDetailRes]);

  const permIndex = useMemo(() => {
    const map = new Map<string, string>();
    matrix?.permissions.forEach((p) => {
      map.set(`${p.module}:${p.action}:${p.scope}`, p.id);
    });
    return map;
  }, [matrix]);

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((r) => r.name.toLowerCase().includes(q) || r.slug.toLowerCase().includes(q));
  }, [roles, roleSearch]);

  const getCellScope = (mod: string, act: string): 'own' | 'team' | 'all' | '' => {
    for (const s of ['all', 'team', 'own'] as const) {
      const pid = permIndex.get(`${mod}:${act}:${s}`);
      if (pid && selectedPermIds.has(pid)) return s;
    }
    return '';
  };

  const setCellScope = (mod: string, act: string, scope: '' | 'own' | 'team' | 'all') => {
    if (!canAdministerMatrix || !matrix) return;
    setSelectedPermIds((prev) => {
      const next = new Set(prev);
      for (const s of matrix.scopes) {
        const pid = permIndex.get(`${mod}:${act}:${s}`);
        if (pid) next.delete(pid);
      }
      if (scope) {
        const targetId = permIndex.get(`${mod}:${act}:${scope}`);
        if (targetId) next.add(targetId);
      }
      return next;
    });
    setDirty(true);
  };

  const filteredModules = useMemo(() => {
    const mods = matrix?.modules || [];
    const q = moduleSearch.trim().toLowerCase();
    return mods.filter((m) => {
      if (q && !m.toLowerCase().includes(q) && !m.replace(/_/g, ' ').toLowerCase().includes(q)) {
        return false;
      }
      if (assignedOnly && matrix) {
        const hasAny = matrix.actions.some((act) =>
          matrix.scopes.some((s) => {
            const pid = permIndex.get(`${m}:${act}:${s}`);
            return pid ? selectedPermIds.has(pid) : false;
          })
        );
        if (!hasAny) return false;
      }
      return true;
    });
  }, [matrix, moduleSearch, assignedOnly, permIndex, selectedPermIds]);

  const setModuleRowScope = (mod: string, scope: '' | 'own' | 'team' | 'all') => {
    if (!canAdministerMatrix || !matrix) return;
    setSelectedPermIds((prev) => {
      const next = new Set(prev);
      for (const act of matrix.actions) {
        for (const s of matrix.scopes) {
          const pid = permIndex.get(`${mod}:${act}:${s}`);
          if (pid) next.delete(pid);
        }
        if (scope) {
          const pid = permIndex.get(`${mod}:${act}:${scope}`);
          if (pid) next.add(pid);
        }
      }
      return next;
    });
    setDirty(true);
  };

  const handleDiscard = () => {
    if (roleDetailRes?.data?.permissions) {
      setSelectedPermIds(new Set(roleDetailRes.data.permissions.map((p) => p.id)));
      setDirty(false);
    }
  };

  const handleSaveMatrix = async () => {
    if (!selectedRoleId) return;
    try {
      await syncMut.mutateAsync({
        roleId: selectedRoleId,
        permissionIds: Array.from(selectedPermIds),
      });
      setDirty(false);
      addToast('Permissions updated and effective immediately.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to update permissions', 'error');
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    try {
      const res = await createRoleMut.mutateAsync({ name: newRoleName.trim(), description: newRoleDesc.trim() || undefined });
      setNewRoleOpen(false);
      setNewRoleName('');
      setNewRoleDesc('');
      setSelectedRoleId(res.data.id);
      addToast('Role created.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to create role', 'error');
    }
  };

  const handleUpdateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRoleTarget || !editRoleName.trim()) return;
    try {
      await updateRoleMut.mutateAsync({
        id: editRoleTarget.id,
        name: editRoleName.trim(),
        description: editRoleDesc.trim() || null,
      });
      setEditRoleTarget(null);
      addToast('Role updated.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to update role', 'error');
    }
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'border-slate-800 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';
  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Shield className="h-6 w-6 text-blue-500" />
            Roles & Permission Matrix
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-142 & SCR-143 · Deny-by-default RBAC across modules, actions, and scopes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {can('roles', 'create') && (
            <button
              onClick={() => setNewRoleOpen(true)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subtleBtn}`}
            >
              <Plus className="h-4 w-4" /> New Role
            </button>
          )}
          {dirty && (
            <button
              type="button"
              onClick={handleDiscard}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subtleBtn}`}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Discard
            </button>
          )}
          {canAdministerMatrix && (
            <button
              onClick={handleSaveMatrix}
              disabled={!dirty || syncMut.isPending}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
            >
              {syncMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Matrix
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Roles List */}
        <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-3 ${cardBg}`}>
          <div className="flex items-center justify-between px-1">
            <h2 className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Roles ({filteredRoles.length})
            </h2>
          </div>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={roleSearch}
              onChange={(e) => setRoleSearch(e.target.value)}
              placeholder="Filter roles..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
            />
          </div>
          {loadingRoles ? (
            <div className={`py-10 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading roles...</div>
          ) : (
            <div className="space-y-1.5 max-h-[540px] overflow-y-auto">
              {filteredRoles.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedRoleId(r.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-center justify-between ${
                    r.id === selectedRoleId
                      ? isDark
                        ? 'bg-blue-600/15 border-blue-500/40 text-slate-100'
                        : 'bg-blue-50 border-blue-300 text-blue-950'
                      : isDark
                      ? 'border-slate-800/60 hover:bg-slate-800/40 text-slate-300'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold flex items-center gap-2">
                      <span>{r.name}</span>
                      {r.is_system && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${
                            isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          System
                        </span>
                      )}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {r.users_count ?? 0} users · {r.permissions_count ?? 0} permissions
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {can('roles', 'edit') && (
                      <button
                        type="button"
                        title="Edit role"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditRoleTarget(r);
                          setEditRoleName(r.name);
                          setEditRoleDesc(r.description || '');
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-500"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {!r.is_system && can('roles', 'administer') && (
                      <button
                        type="button"
                        title="Delete role"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(r.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Permission Matrix */}
        <div className={`lg:col-span-8 rounded-2xl border overflow-hidden ${cardBg}`}>
          <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${borderCol}`}>
            <div>
              <h2 className="text-sm font-bold font-display">
                {selectedRole?.name || 'Select a role'}{' '}
                <span className={`font-normal text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  ({selectedPermIds.size} selected)
                </span>
              </h2>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{selectedRole?.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="h-3 w-3 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={moduleSearch}
                  onChange={(e) => setModuleSearch(e.target.value)}
                  placeholder="Filter module..."
                  className={`pl-7 pr-2.5 py-1 rounded-lg border text-xs w-36 ${inputBg}`}
                />
              </div>
              <button
                type="button"
                onClick={() => setAssignedOnly((v) => !v)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                  assignedOnly
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : subtleBtn
                }`}
              >
                {assignedOnly ? 'Showing Assigned' : 'Assigned Only'}
              </button>
              {dirty && <span className="text-[11px] text-amber-500 font-medium">Unsaved changes</span>}
            </div>
          </div>

          {/* Scope Legend */}
          <div className={`px-5 py-2 border-b flex flex-wrap items-center gap-3 text-[11px] ${borderCol} ${isDark ? 'bg-slate-950/40 text-slate-400' : 'bg-slate-50/80 text-slate-600'}`}>
            <span className="font-semibold">Access Scope:</span>
            <span className={`px-2 py-0.5 rounded-md border ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-300 text-slate-500'}`}>— No Access</span>
            <span className="px-2 py-0.5 rounded-md border border-amber-500/30 bg-amber-500/15 text-amber-600 dark:text-amber-300 font-medium">Own (Self records only)</span>
            <span className="px-2 py-0.5 rounded-md border border-sky-500/30 bg-sky-500/15 text-sky-600 dark:text-sky-300 font-medium">Team (Department records)</span>
            <span className="px-2 py-0.5 rounded-md border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-medium">All (Full company access)</span>
          </div>

          {!canViewMatrix ? (
            <div className={`py-16 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              You need <span className="font-mono">permissions.view</span> permission to inspect the matrix.
            </div>
          ) : loadingDetail || !matrix ? (
            <div className={`py-16 text-center text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading permission matrix...</div>
          ) : (
            <div className="overflow-x-auto max-h-[560px]">
              <table className="w-full text-left text-xs">
                <thead
                  className={`border-b sticky top-0 z-10 ${
                    isDark ? 'bg-slate-950/95 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  <tr>
                    <th className={`py-2.5 px-4 font-semibold sticky left-0 z-20 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>Module</th>
                    {canAdministerMatrix && <th className="py-2.5 px-2 text-center font-semibold whitespace-nowrap">Quick Set</th>}
                    {matrix.actions.map((act) => (
                      <th key={act} className="py-2.5 px-2 text-center font-semibold capitalize min-w-[78px]">
                        {act}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-slate-800/50' : 'divide-slate-200'}`}>
                  {filteredModules.map((mod) => (
                    <tr key={mod} className={isDark ? 'hover:bg-slate-800/20' : 'hover:bg-slate-50'}>
                      <td className={`py-2.5 px-4 font-medium capitalize whitespace-nowrap sticky left-0 z-10 ${isDark ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-800'}`}>
                        {mod.replace(/_/g, ' ')}
                      </td>
                      {canAdministerMatrix && (
                        <td className="py-2 px-1.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              title={`Set all ${mod} actions to Own`}
                              onClick={() => setModuleRowScope(mod, 'own')}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold border border-amber-500/30 text-amber-600 dark:text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                            >
                              Own
                            </button>
                            <button
                              type="button"
                              title={`Set all ${mod} actions to Team`}
                              onClick={() => setModuleRowScope(mod, 'team')}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold border border-sky-500/30 text-sky-600 dark:text-sky-300 hover:bg-sky-500/15 cursor-pointer"
                            >
                              Team
                            </button>
                            <button
                              type="button"
                              title={`Set all ${mod} actions to All`}
                              onClick={() => setModuleRowScope(mod, 'all')}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/15 cursor-pointer"
                            >
                              All
                            </button>
                            <button
                              type="button"
                              title={`Clear all ${mod} permissions`}
                              onClick={() => setModuleRowScope(mod, '')}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold border border-rose-500/30 text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      )}
                      {matrix.actions.map((act) => {
                        const currentScope = getCellScope(mod, act);
                        const hasAnyScope = matrix.scopes.some((s) => permIndex.has(`${mod}:${act}:${s}`));
                        if (!hasAnyScope) {
                          return <td key={act} className="py-2 px-1.5 text-center text-slate-400">—</td>;
                        }
                        const scopeCls =
                          currentScope === 'all'
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                            : currentScope === 'team'
                            ? 'border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                            : currentScope === 'own'
                            ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold'
                            : isDark
                            ? 'border-slate-800 bg-slate-950 text-slate-500'
                            : 'border-slate-200 bg-white text-slate-400';
                        return (
                          <td key={act} className="py-1.5 px-1 text-center">
                            <select
                              disabled={!canAdministerMatrix}
                              value={currentScope}
                              aria-label={`${mod} ${act} scope`}
                              onChange={(e) => setCellScope(mod, act, e.target.value as '' | 'own' | 'team' | 'all')}
                              className={`w-full px-1.5 py-1 rounded-lg border text-[11px] cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-75 disabled:cursor-default ${scopeCls}`}
                            >
                              <option value="">—</option>
                              {matrix.scopes.map((scope) =>
                                permIndex.has(`${mod}:${act}:${scope}`) ? (
                                  <option key={scope} value={scope} className={isDark ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}>
                                    {scope === 'own' ? 'Own' : scope === 'team' ? 'Team' : 'All'}
                                  </option>
                                ) : null
                              )}
                            </select>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create Role Modal */}
      {newRoleOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setNewRoleOpen(false)}
        >
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold font-display">Create Custom Role</h3>
              <button type="button" onClick={() => setNewRoleOpen(false)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateRole} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Role Name <span className="text-rose-500">*</span></label>
                <input
                  required
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <input
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewRoleOpen(false)}
                  className={`px-3 py-1.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createRoleMut.isPending}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {createRoleMut.isPending ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {editRoleTarget && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setEditRoleTarget(null)}
        >
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold font-display">Edit Role ({editRoleTarget.slug})</h3>
              <button type="button" onClick={() => setEditRoleTarget(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleUpdateRole} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Role Name <span className="text-rose-500">*</span></label>
                <input
                  required
                  value={editRoleName}
                  onChange={(e) => setEditRoleName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <input
                  value={editRoleDesc}
                  onChange={(e) => setEditRoleDesc(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditRoleTarget(null)}
                  className={`px-3 py-1.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateRoleMut.isPending}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {updateRoleMut.isPending ? 'Saving...' : 'Save Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Custom Role"
        message="Are you sure you want to delete this role? Users assigned to it will lose its permissions."
        confirmLabel="Delete"
        onConfirm={async () => {
          if (deleteTarget) {
            try {
              await deleteRoleMut.mutateAsync(deleteTarget);
              setDeleteTarget(null);
              setSelectedRoleId(null);
              addToast('Role deleted.', 'success');
            } catch (err: any) {
              addToast(err.message || 'Failed to delete role', 'error');
            }
          }
        }}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleteRoleMut.isPending}
        theme={theme}
      />
    </div>
  );
}
