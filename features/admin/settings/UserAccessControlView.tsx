'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  KeyRound,
  Trash2,
  Power,
  X,
  AlertCircle,
  CheckCircle2,
  Building,
  Phone,
  Mail,
  Store,
} from 'lucide-react';
import {
  apiClient,
  AccessUserItem,
  RoleOption,
  BranchItem,
  RestaurantStoreItem,
} from '@/lib/apiClient';
import { useRestaurant } from '@/context/RestaurantContext';

export default function UserAccessControlView() {
  const { accessProfile } = useRestaurant();

  const [users, setUsers] = useState<AccessUserItem[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [stores, setStores] = useState<RestaurantStoreItem[]>([]);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [branchFilter, setBranchFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  // Add / Edit Modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AccessUserItem | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState<string>('2');
  const [restaurantId, setRestaurantId] = useState<string>('1');
  const [branchId, setBranchId] = useState<string>('1');
  const [selectedBranchIds, setSelectedBranchIds] = useState<number[]>([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Password Reset Modal
  const [resetTarget, setResetTarget] = useState<AccessUserItem | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetError, setResetError] = useState('');

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<AccessUserItem | null>(null);

  const notify = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [uList, rList, sList, bList] = await Promise.all([
        apiClient.fetchAccessUsers(),
        apiClient.fetchRolesList(),
        apiClient.fetchRestaurants(),
        apiClient.fetchBranches(),
      ]);
      if (uList) setUsers(uList);
      if (rList) setRoles(rList);
      if (sList) setStores(sList);
      if (bList) setBranches(bList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserModalOpen(false);
        setResetTarget(null);
        setDeleteTarget(null);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const roleNameById = useMemo(() => {
    const map = new Map<number, string>();
    roles.forEach((r) => map.set(r.id, r.roleName));
    return map;
  }, [roles]);

  const storeNameById = useMemo(() => {
    const map = new Map<number, string>();
    stores.forEach((s) => map.set(s.id, s.restaurantName));
    return map;
  }, [stores]);

  const branchLabelById = useMemo(() => {
    const map = new Map<number, string>();
    branches.forEach((b) =>
      map.set(b.id, `${b.branchName}${b.branchCode ? ` (${b.branchCode})` : ''}`)
    );
    return map;
  }, [branches]);

  const branchesForSelectedStore = useMemo(() => {
    const rIdNum = Number(restaurantId);
    if (!rIdNum) return branches;
    return branches.filter((b) => b.restaurantId === rIdNum);
  }, [branches, restaurantId]);

  const stats = useMemo(() => {
    const active = users.filter((u) => u.isActive).length;
    return {
      total: users.length,
      active,
      inactive: users.length - active,
      rolesCount: roles.length,
    };
  }, [users, roles]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'Active' && !u.isActive) return false;
      if (statusFilter === 'Inactive' && u.isActive) return false;
      if (roleFilter !== 'All' && String(u.roleId || '') !== roleFilter) return false;
      if (branchFilter !== 'All') {
        const bNum = Number(branchFilter);
        const mapped = u.branchIds || [];
        if (u.branchId !== bNum && !mapped.includes(bNum)) return false;
      }
      if (q) {
        const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
        return (
          fullName.includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.mobileNumber || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, search, roleFilter, branchFilter, statusFilter]);

  const openAddModal = () => {
    const defaultRoleId = accessProfile.roleTier === 'app_admin' ? roles[1]?.id || 2 : roles[roles.length - 1]?.id || 3;
    const defaultStoreId = accessProfile.restaurantId || stores[0]?.id || 1;
    const storeOutlets = branches.filter((b) => b.restaurantId === defaultStoreId);
    const defaultBranchId = storeOutlets[0]?.id || branches[0]?.id || 1;

    setEditingUser(null);
    setFirstName('');
    setLastName('');
    setEmail('');
    setMobileNumber('');
    setPassword('');
    setRoleId(String(defaultRoleId));
    setRestaurantId(String(defaultStoreId));
    setBranchId(String(defaultBranchId));
    setSelectedBranchIds(defaultBranchId ? [defaultBranchId] : []);
    setFormError('');
    setUserModalOpen(true);
  };

  const openEditModal = (u: AccessUserItem) => {
    const defaultStoreId = u.restaurantId || accessProfile.restaurantId || stores[0]?.id || 1;
    const existingList =
      u.branchIds && u.branchIds.length > 0
        ? u.branchIds
        : u.branchId
        ? [u.branchId]
        : [];

    setEditingUser(u);
    setFirstName(u.firstName || '');
    setLastName(u.lastName || '');
    setEmail(u.email || '');
    setMobileNumber(u.mobileNumber || '');
    setPassword('');
    setRoleId(String(u.roleId || roles[0]?.id || 3));
    setRestaurantId(String(defaultStoreId));
    setBranchId(String(u.branchId || existingList[0] || branches[0]?.id || 1));
    setSelectedBranchIds(existingList);
    setFormError('');
    setUserModalOpen(true);
  };

  const toggleOutletSelection = (bId: number) => {
    setSelectedBranchIds((prev) =>
      prev.includes(bId) ? prev.filter((id) => id !== bId) : [...prev, bId]
    );
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setFormError('First name and last name are required.');
      return;
    }
    if (!editingUser) {
      if (!email.trim()) {
        setFormError('Email address is required.');
        return;
      }
      if (!password || password.length < 6) {
        setFormError('Initial password must be at least 6 characters.');
        return;
      }
    }

    const rIdNum = Number(roleId);
    const isAppAdminTarget = rIdNum === 1;
    const isStoreAdminTarget = rIdNum === 2;

    const finalRestaurantId = isAppAdminTarget ? null : Number(restaurantId) || accessProfile.restaurantId || 1;
    const finalBranchIds = isAppAdminTarget
      ? []
      : isStoreAdminTarget
      ? selectedBranchIds.length > 0
        ? selectedBranchIds
        : branchId
        ? [Number(branchId)]
        : []
      : branchId
      ? [Number(branchId)]
      : [];
    const primaryBranch = isAppAdminTarget ? null : finalBranchIds[0] || Number(branchId) || null;

    if (!isAppAdminTarget && finalBranchIds.length === 0) {
      setFormError('Assign at least one Outlet for Store Admin or Cashier.');
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      if (editingUser) {
        const res = await apiClient.updateAccessUser(editingUser.id, {
          restaurantId: finalRestaurantId,
          branchId: primaryBranch,
          branchIds: finalBranchIds,
          roleId: rIdNum,
          firstName,
          lastName,
          mobileNumber,
        });
        if (!res.ok) {
          setFormError(res.error || 'Failed to update user.');
          return;
        }
        notify(`Updated access profile for ${firstName} ${lastName}.`);
      } else {
        const res = await apiClient.createAccessUser({
          restaurantId: finalRestaurantId,
          branchId: primaryBranch,
          branchIds: finalBranchIds,
          roleId: rIdNum,
          firstName,
          lastName,
          mobileNumber,
          email,
          password,
        });
        if (!res.ok) {
          setFormError(res.error || 'Failed to create user. Ensure email is unique.');
          return;
        }
        notify(`Created user account for ${firstName} ${lastName}.`);
      }
      setUserModalOpen(false);
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u: AccessUserItem) => {
    setBusyId(u.id);
    try {
      const ok = u.isActive
        ? await apiClient.deactivateUser(u.id)
        : await apiClient.activateUser(u.id);
      if (ok) {
        setUsers((prev) =>
          prev.map((row) => (row.id === u.id ? { ...row, isActive: !u.isActive } : row))
        );
        notify(`${u.firstName} ${u.lastName} is now ${u.isActive ? 'Deactivated' : 'Active'}.`);
      } else {
        notify('Could not update account status.', 'err');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (newPassword.length < 6) {
      setResetError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }
    setResetError('');
    setSaving(true);
    try {
      const ok = await apiClient.resetUserPassword(resetTarget.id, newPassword);
      if (!ok) {
        setResetError('Failed to reset password on server.');
        return;
      }
      notify(`Password updated for ${resetTarget.firstName} ${resetTarget.lastName}.`);
      setResetTarget(null);
      setNewPassword('');
      setConfirmPassword('');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const ok = await apiClient.deleteUser(deleteTarget.id);
      if (ok) {
        setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
        notify(`Removed user ${deleteTarget.firstName} ${deleteTarget.lastName}.`);
        setDeleteTarget(null);
      } else {
        notify('Failed to delete user.', 'err');
      }
    } finally {
      setSaving(false);
    }
  };

  const modalRoleNum = Number(roleId);

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            toast.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              User Access Control
            </h1>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              {accessProfile.roleTier === 'app_admin'
                ? 'Manage App Admins, Store Admins, Cashiers, Store scopes, and multi-Outlet mappings'
                : 'Manage staff & Cashier accounts within your assigned Store and mapped Outlets'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add User
          </button>
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* 4 Vibrant WMS Summary Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="dms-kpi-card dms-kpi-blue p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <Users className="h-4 w-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">
            Scoped Users
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.total}</div>
          <p className="mt-1 text-xs text-white/90 font-medium">Accounts visible in your scope</p>
        </div>

        <div className="dms-kpi-card dms-kpi-emerald p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <UserCheck className="h-4 w-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">
            Active Access
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.active}</div>
          <p className="mt-1 text-xs text-white/90 font-medium">Enabled to sign in &amp; operate</p>
        </div>

        <div className="dms-kpi-card dms-kpi-red p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <UserX className="h-4 w-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">
            Suspended / Inactive
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.inactive}</div>
          <p className="mt-1 text-xs text-white/90 font-medium">Blocked from login</p>
        </div>

        <div className="dms-kpi-card dms-kpi-violet p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">
            Assignable Roles
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-white">{stats.rolesCount}</div>
          <p className="mt-1 text-xs text-white/90 font-medium">Role tiers in your authority</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user name, email, or phone..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={String(r.id)}>
              {r.roleName}
            </option>
          ))}
        </select>

        <select
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          aria-label="Filter by outlet"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All Accessible Outlets</option>
          {branches.map((b) => (
            <option key={b.id} value={String(b.id)}>
              {b.branchName}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive')}
          aria-label="Filter by status"
          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 focus:border-blue-500 focus:bg-white focus:outline-none"
        >
          <option value="All">All Access States</option>
          <option value="Active">Active Only</option>
          <option value="Inactive">Suspended / Inactive</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="w-16 text-center">Sr. No</th>
                <th className="px-4 py-3">User Account</th>
                <th className="px-3 py-3">Email &amp; Phone</th>
                <th className="px-3 py-3">Role Tier</th>
                <th className="px-3 py-3">Store &amp; Mapped Outlets</th>
                <th className="px-3 py-3">Access State</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-zinc-500">
                    Loading user access directory...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-zinc-500">
                    No user accounts match the current filters.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u, idx) => {
                  const fullName = `${u.firstName} ${u.lastName}`.trim() || `User #${u.id}`;
                  const roleLabel = u.roleId
                    ? roleNameById.get(u.roleId) || `Role #${u.roleId}`
                    : 'Unassigned';
                  const storeLabel = u.roleId === 1
                    ? 'All Stores (Global)'
                    : u.restaurantId
                    ? storeNameById.get(u.restaurantId) || `Store #${u.restaurantId}`
                    : 'Default Store';

                  const mappedBranchIds =
                    u.branchIds && u.branchIds.length > 0
                      ? u.branchIds
                      : u.branchId
                      ? [u.branchId]
                      : [];

                  return (
                    <tr key={u.id} className="hover:bg-zinc-50/80">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
                            {fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-950">{fullName}</div>
                            <div className="text-[11px] text-zinc-400">ID #{u.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-zinc-800">
                          <Mail className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{u.email}</span>
                        </div>
                        {u.mobileNumber && (
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <Phone className="h-3 w-3 text-zinc-400" />
                            <span>{u.mobileNumber}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            u.roleId === 1
                              ? 'border-zinc-900 bg-zinc-950 text-white'
                              : u.roleId === 2
                              ? 'border-blue-200 bg-blue-50 text-blue-700'
                              : 'border-zinc-200 bg-zinc-100 text-zinc-800'
                          }`}
                        >
                          {roleLabel}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-zinc-700 space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold text-zinc-800">
                          <Store className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          <span>{storeLabel}</span>
                        </div>
                        {u.roleId !== 1 && mappedBranchIds.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {mappedBranchIds.map((bId) => (
                              <span
                                key={bId}
                                className="inline-flex items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-700"
                              >
                                <Building className="h-2.5 w-2.5 text-zinc-400" />
                                {branchLabelById.get(bId) || `Outlet #${bId}`}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {u.isActive ? (
                          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(u)}
                            title="Edit user, role & mapped outlets"
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setResetTarget(u);
                              setNewPassword('');
                              setConfirmPassword('');
                              setResetError('');
                            }}
                            title="Reset password"
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>
                          <button
                            disabled={busyId === u.id}
                            onClick={() => handleToggleActive(u)}
                            title={u.isActive ? 'Deactivate user' : 'Activate user'}
                            className={`rounded-md p-1.5 cursor-pointer ${
                              u.isActive
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-600 hover:bg-emerald-50'
                            }`}
                          >
                            <Power className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(u)}
                            title="Delete user"
                            className="rounded-md p-1.5 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveUser}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-950">
                  {editingUser ? 'Edit User & Outlet Scope' : 'Add New System User'}
                </h3>
                <p className="text-xs text-zinc-500">
                  Assign role tier, Store, and permitted Outlet mappings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Rohan"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Sharma"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required={!editingUser}
                  disabled={!!editingUser}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cashier@storefront.local"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 disabled:bg-zinc-100 disabled:text-zinc-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                />
              </div>
              {!editingUser && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Initial Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Role Tier *
                </label>
                <select
                  value={roleId}
                  onChange={(e) => setRoleId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={String(r.id)}>
                      {r.roleName}
                    </option>
                  ))}
                </select>
              </div>

              {modalRoleNum !== 1 && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Assigned Store *
                  </label>
                  <select
                    value={restaurantId}
                    disabled={accessProfile.roleTier !== 'app_admin'}
                    onChange={(e) => {
                      const nextStore = e.target.value;
                      setRestaurantId(nextStore);
                      const storeOutlets = branches.filter(
                        (b) => b.restaurantId === Number(nextStore)
                      );
                      setBranchId(String(storeOutlets[0]?.id || ''));
                      setSelectedBranchIds(storeOutlets[0] ? [storeOutlets[0].id] : []);
                    }}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 disabled:bg-zinc-100 focus:border-blue-500 focus:outline-none"
                  >
                    {stores.map((s) => (
                      <option key={s.id} value={String(s.id)}>
                        {s.restaurantName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Store Admin gets Multi-Outlet checkbox mapper; Cashier gets Single Outlet select */}
              {modalRoleNum === 2 && (
                <div className="sm:col-span-2 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-2">
                  <div className="text-xs font-bold text-zinc-900">
                    Mapped Outlets for Store Admin (Select 1 or more)
                  </div>
                  {branchesForSelectedStore.length === 0 ? (
                    <p className="text-xs text-zinc-500">No outlets created for this Store yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {branchesForSelectedStore.map((b) => (
                        <label
                          key={b.id}
                          className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 cursor-pointer hover:border-blue-400"
                        >
                          <input
                            type="checkbox"
                            checked={selectedBranchIds.includes(b.id)}
                            onChange={() => toggleOutletSelection(b.id)}
                            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span>
                            {b.branchName} ({b.branchCode})
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {modalRoleNum === 3 && (
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-zinc-700">
                    Assigned Cashier Outlet (Single Outlet) *
                  </label>
                  <select
                    value={branchId}
                    onChange={(e) => setBranchId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
                  >
                    {branchesForSelectedStore.map((b) => (
                      <option key={b.id} value={String(b.id)}>
                        {b.branchName} ({b.branchCode})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-100 pt-4">
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleResetPassword}
            className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-zinc-950">Reset User Password</h3>
                <p className="text-xs text-zinc-500">
                  {resetTarget.firstName} {resetTarget.lastName} ({resetTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg p-1 text-zinc-400 hover:text-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {resetError && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-700">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete User Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-zinc-950">Delete User Account?</h3>
            <p className="mt-1.5 text-sm text-zinc-600">
              Permanently remove{' '}
              <strong>
                {deleteTarget.firstName} {deleteTarget.lastName}
              </strong>{' '}
              ({deleteTarget.email})?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                onClick={handleDeleteUser}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
