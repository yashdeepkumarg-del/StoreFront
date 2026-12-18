'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';
import { apiClient, RoleOption, RolePermissionItem } from '@/lib/apiClient';
import { useRestaurant } from '@/context/RestaurantContext';

export default function RolePermissionsMatrixView() {
  const { accessProfile } = useRestaurant();
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number>(3);
  const [permissions, setPermissions] = useState<RolePermissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadRoles = useCallback(async () => {
    const rList = await apiClient.fetchRolesList();
    if (rList && rList.length > 0) {
      setRoles(rList);
      if (!rList.some((r) => r.id === selectedRoleId)) {
        setSelectedRoleId(rList[rList.length - 1].id);
      }
    }
  }, [selectedRoleId]);

  const loadPermissions = useCallback(async (roleId: number) => {
    setLoading(true);
    try {
      const list = await apiClient.fetchRolePermissions(roleId);
      if (list) setPermissions(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  useEffect(() => {
    if (selectedRoleId) {
      loadPermissions(selectedRoleId);
    }
  }, [selectedRoleId, loadPermissions]);

  const grouped = useMemo(() => {
    const map = new Map<string, RolePermissionItem[]>();
    permissions.forEach((p) => {
      const arr = map.get(p.groupName) || [];
      arr.push(p);
      map.set(p.groupName, arr);
    });
    return Array.from(map.entries());
  }, [permissions]);

  const togglePermission = (key: string) => {
    if (selectedRoleId === 1) return; // App Admin always full access
    setPermissions((prev) =>
      prev.map((p) => (p.permissionKey === key ? { ...p, isAllowed: !p.isAllowed } : p))
    );
  };

  const toggleGroup = (groupItems: RolePermissionItem[], allow: boolean) => {
    if (selectedRoleId === 1) return;
    const keys = new Set(groupItems.map((i) => i.permissionKey));
    setPermissions((prev) =>
      prev.map((p) => (keys.has(p.permissionKey) ? { ...p, isAllowed: allow } : p))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const allowedKeys = permissions
        .filter((p) => p.isAllowed)
        .map((p) => p.permissionKey);
      const updated = await apiClient.updateRolePermissions(selectedRoleId, allowedKeys);
      if (updated) {
        setPermissions(updated);
        setNotice({
          type: 'ok',
          msg: 'Role permissions updated in StoreDB. Affected users receive updated menus & API access on next sign-in.',
        });
      } else {
        setNotice({ type: 'err', msg: 'Failed to update role permissions.' });
      }
    } finally {
      setSaving(false);
    }
  };

  if (accessProfile.roleTier !== 'app_admin') {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center space-y-3">
        <Lock className="w-8 h-8 text-blue-600 mx-auto" />
        <h3 className="text-base font-bold text-zinc-950">App Admin Configuration Only</h3>
        <p className="text-xs text-zinc-500 max-w-md mx-auto">
          System Role &amp; Permission Matrix configuration can only be modified by an App Admin.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.msg}</span>
        </div>
      )}

      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              System Role &amp; Permission Settings
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Configure permitted menus, submenus, and backend operations per role tier
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || loading || selectedRoleId === 1}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] disabled:opacity-50 text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Role Permissions
        </button>
      </div>

      {/* Role Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => setSelectedRoleId(r.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
              selectedRoleId === r.id
                ? 'bg-gradient-to-br from-[#102B6B] to-[#2563EB] border-[#1D4ED8] text-white shadow-[0_6px_14px_-6px_rgba(37,99,235,0.5)]'
                : 'bg-white border-slate-300 text-slate-600 hover:border-[#2563EB] hover:text-[#1D4ED8] hover:bg-blue-50/60'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{r.roleName}</span>
          </button>
        ))}
      </div>

      {selectedRoleId === 1 && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
          <strong>App Admin</strong> holds full unrestricted access across all stores, branches, users, and configurations and cannot be restricted.
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center text-sm text-zinc-500">
          Loading permission matrix...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {grouped.map(([groupName, items]) => {
            const allEnabled = items.every((i) => i.isAllowed);
            return (
              <div key={groupName} className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50 px-4 py-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                    {groupName}
                  </span>
                  {selectedRoleId !== 1 && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(items, !allEnabled)}
                      className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      {allEnabled ? 'Disable All' : 'Enable All'}
                    </button>
                  )}
                </div>
                <div className="divide-y divide-zinc-100">
                  {items.map((perm) => (
                    <label
                      key={perm.permissionKey}
                      className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-zinc-50/70 cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-zinc-900">{perm.label}</div>
                        <div className="text-[11px] text-zinc-400">
                          {perm.permissionKey}
                          {perm.submenuRoute ? ` · ${perm.submenuRoute}` : ''}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={perm.isAllowed}
                        disabled={selectedRoleId === 1}
                        onChange={() => togglePermission(perm.permissionKey)}
                        className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                      />
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
