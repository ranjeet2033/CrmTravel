import React, { useEffect, useMemo, useState } from 'react';
import { Shield, Plus, Save, Trash2, Loader2 } from 'lucide-react';
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  usePermissionsMatrixQuery,
  useRoleDetailQuery,
  useRolesQuery,
  useSyncRolePermissionsMutation,
} from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import ConfirmDialog from '../common/ConfirmDialog';

export default function RolesPermissionsView() {
  const { theme, can, addToast } = useAuthStore();
  const { data: rolesRes, isLoading: loadingRoles } = useRolesQuery();
  const { data: matrixRes } = usePermissionsMatrixQuery();

  const roles = rolesRes?.data || [];
  const matrix = matrixRes?.data;

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [selectedPermIds, setSelectedPermIds] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState(false);

  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedRoleId && roles.length > 0) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  const { data: roleDetailRes, isLoading: loadingDetail } = useRoleDetailQuery(selectedRoleId);
  const syncMut = useSyncRolePermissionsMutation();
  const createRoleMut = useCreateRoleMutation();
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

  const togglePerm = (permId: string) => {
    if (!can('permissions', 'administer')) return;
    setSelectedPermIds((prev) => {
      const next = new Set(prev);
      if (next.has(permId)) next.delete(permId);
      else next.add(permId);
      return next;
    });
    setDirty(true);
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

  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const selectedRole = roles.find((r) => r.id === selectedRoleId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Shield className="h-6 w-6 text-blue-500" />
            Roles & Permission Matrix
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-142 & SCR-143 · Deny-by-default RBAC across modules, actions, and scopes.</p>
        </div>
        <div className="flex items-center gap-2">
          {can('roles', 'create') && (
            <button
              onClick={() => setNewRoleOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> New Role
            </button>
          )}
          {can('permissions', 'administer') && (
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
        <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-2 ${cardBg}`}>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 pb-2">Roles ({roles.length})</h2>
          {loadingRoles ? (
            <div className="py-10 text-center text-xs text-slate-400">Loading roles...</div>
          ) : (
            <div className="space-y-1.5 max-h-[580px] overflow-y-auto">
              {roles.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedRoleId(r.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-center justify-between ${
                    r.id === selectedRoleId
                      ? 'bg-blue-600/15 border-blue-500/40 text-slate-100'
                      : 'border-slate-800/60 hover:bg-slate-800/40 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold flex items-center gap-2">
                      <span>{r.name}</span>
                      {r.is_system && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">System</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {r.users_count ?? 0} users · {r.permissions_count ?? 0} permissions
                    </div>
                  </div>
                  {!r.is_system && can('roles', 'administer') && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget(r.id); }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Permission Matrix */}
        <div className={`lg:col-span-8 rounded-2xl border overflow-hidden ${cardBg}`}>
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold font-display">{selectedRole?.name || 'Select a role'}</h2>
              <p className="text-[11px] text-slate-400">{selectedRole?.description}</p>
            </div>
            {dirty && <span className="text-[11px] text-amber-400 font-medium">Unsaved changes</span>}
          </div>

          {loadingDetail || !matrix ? (
            <div className="py-16 text-center text-xs text-slate-400">Loading permission matrix...</div>
          ) : (
            <div className="overflow-x-auto max-h-[560px]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Module</th>
                    {matrix.actions.map((act) => (
                      <th key={act} className="py-2.5 px-2 text-center font-semibold capitalize">{act}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {matrix.modules.map((mod) => (
                    <tr key={mod} className="hover:bg-slate-800/20">
                      <td className="py-2.5 px-4 font-medium capitalize text-slate-200">{mod.replace(/_/g, ' ')}</td>
                      {matrix.actions.map((act) => (
                        <td key={act} className="py-2 px-1.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {matrix.scopes.map((scope) => {
                              const pid = permIndex.get(`${mod}:${act}:${scope}`);
                              if (!pid) return null;
                              const checked = selectedPermIds.has(pid);
                              return (
                                <button
                                  key={scope}
                                  type="button"
                                  title={`${mod}.${act} (${scope})`}
                                  onClick={() => togglePerm(pid)}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                                    checked
                                      ? 'bg-blue-600 border-blue-500 text-white'
                                      : 'border-slate-800 text-slate-500 hover:border-slate-700'
                                  }`}
                                >
                                  {scope[0].toUpperCase()}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {newRoleOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <h3 className="text-base font-bold font-display">Create Custom Role</h3>
            <form onSubmit={handleCreateRole} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Role Name <span className="text-rose-400">*</span></label>
                <input required value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <input value={newRoleDesc} onChange={(e) => setNewRoleDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setNewRoleOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Create</button>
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
            await deleteRoleMut.mutateAsync(deleteTarget);
            setDeleteTarget(null);
            setSelectedRoleId(null);
            addToast('Role deleted.', 'success');
          }
        }}
        onCancel={() => setDeleteTarget(null)}
        theme={theme}
      />
    </div>
  );
}
