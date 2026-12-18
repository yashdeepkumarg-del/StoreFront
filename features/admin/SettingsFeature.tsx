'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant } from '@/context/RestaurantContext';
import { apiClient, SettingsData, TaxSettingsData, PrinterSettingsData, BusinessHoursData, BranchItem, CreateBranchRequest, UpdateBranchRequest } from '@/lib/apiClient';
import { Check, Settings, MapPin, Clock, Users, Percent, ShieldCheck, Printer, Save, Loader2, RefreshCw, Plus, Edit2, Trash2, Building, Phone, Mail, X } from 'lucide-react';
import UserAccessControlView from './settings/UserAccessControlView';
import RolePermissionsMatrixView from './settings/RolePermissionsMatrixView';

export default function SettingsFeature() {
  const {
    gstRate,
    setGstRate
  } = useRestaurant();

  const pathname = usePathname() || '';

  // Alert State
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3500);
  };

  // Subpage determination
  const isBranchView = pathname.includes('/admin/settings/branch');
  const isHoursView = pathname.includes('/admin/settings/business-hours');
  const isUsersView = pathname.includes('/admin/settings/users');
  const isTaxView = pathname.includes('/admin/settings/tax');
  // const isPrinterView = pathname.includes('/admin/settings/printer');
    const isPrinterView = pathname.includes('/admin/settings/printer') || pathname.includes('/admin/settings/printers') || pathname.includes('/admin/settings/kot');

  const isRolesView = pathname.includes('/admin/settings/roles');
  const isRestaurantView = !isBranchView && !isHoursView && !isUsersView && !isTaxView && !isPrinterView && !isRolesView;

  // Loading States
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // 1. General Settings Form State (/api/v1/settings)
  const [generalSettings, setGeneralSettings] = useState<SettingsData>({
    restaurantName: 'STOREFRONT RETAIL',
    corporateTitle: 'STOREFRONT RETAIL PRIVATE LIMITED',
    contactHotline: '+91 95482 11042',
    gstNumber: '07AAAAB1234C1ZX',
    corporateEmail: 'billing@storefront.local',
    address: 'D-45, Green Park Main, New Delhi',
    currencySymbol: '₹',
    timeZone: 'Asia/Kolkata'
  });

  // 2. Tax Settings Form State (/api/v1/settings/tax)
  const [taxSettings, setTaxSettings] = useState<TaxSettingsData>({
    gstRate: gstRate || 5,
    cgstRate: 2.5,
    sgstRate: 2.5,
    serviceTaxRate: 0,
    gstNumber: '07AAAAB1234C1ZX',
    isTaxEnabled: true
  });

  // 3. Printer Settings Form State (/api/v1/settings/printer)
  const [printerSettings, setPrinterSettings] = useState<PrinterSettingsData>({
    printerName: 'EPSON TM-T82III Thermal Receipt',
    printerIp: '192.168.1.100',
    paperWidth: '80mm',
    enableKotPrinting: true,
    receiptCopies: 2,
    autoPrintReceipt: true
  });

  // 4. Business Hours Settings Form State (/api/v1/settings/business-hours)
  const [businessHours, setBusinessHours] = useState<BusinessHoursData>({
    weekdayOpening: '09:30 AM',
    weekdayClosing: '10:00 PM',
    weekendOpening: '10:00 AM',
    weekendClosing: '10:30 PM',
    isStoreOpen: true,
    closingMessage: 'Store is currently closed for online orders.'
  });

  // 5. Branch Locations State (/api/v1/branches)
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [showBranchModal, setShowBranchModal] = useState<boolean>(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const [branchForm, setBranchForm] = useState<CreateBranchRequest>({
    restaurantId: 1,
    branchCode: '',
    branchName: '',
    mobileNumber: '',
    email: '',
    city: '',
    state: '',
    postalCode: '',
    latitude: 28.6139,
    longitude: 77.2090,
    openingTime: '11:00 AM',
    closingTime: '11:00 PM',
    isMainBranch: false
  });

  const fetchBranchesList = async () => {
    const data = await apiClient.fetchBranches();
    if (data && Array.isArray(data)) {
      setBranches(data);
    }
  };

  // Load active subpage setting on route change / mount
  useEffect(() => {
    let isMounted = true;

    async function loadActiveSettings() {
      setLoading(true);
      try {
        if (isRestaurantView) {
          const data = await apiClient.fetchSettings();
          if (data && isMounted) {
            setGeneralSettings(prev => ({ ...prev, ...data }));
          }
        } else if (isTaxView) {
          const data = await apiClient.fetchTaxSettings();
          if (data && isMounted) {
            setTaxSettings(prev => ({ ...prev, ...data }));
            if (data.gstRate !== undefined) {
              setGstRate(data.gstRate);
            }
          }
        } else if (isPrinterView) {
          const data = await apiClient.fetchPrinterSettings();
          if (data && isMounted) {
            setPrinterSettings(prev => ({ ...prev, ...data }));
          }
        } else if (isHoursView) {
          const data = await apiClient.fetchBusinessHours();
          if (data && isMounted) {
            setBusinessHours(prev => ({ ...prev, ...data }));
          }
        } else if (isBranchView) {
          const data = await apiClient.fetchBranches();
          if (data && isMounted) {
            setBranches(data);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch settings for path:', pathname, err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadActiveSettings();

    return () => {
      isMounted = false;
    };
  }, [pathname, isRestaurantView, isTaxView, isPrinterView, isHoursView, isBranchView, setGstRate]);

  // Branch Modal & Handler actions
  const handleOpenAddBranch = () => {
    setEditingBranch(null);
    setBranchForm({
      restaurantId: 1,
      branchCode: `BR0${branches.length + 1}`,
      branchName: '',
      mobileNumber: '',
      email: '',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110001',
      latitude: 28.6139,
      longitude: 77.2090,
      openingTime: '10:00',
      closingTime: '22:00',
      isMainBranch: branches.length === 0
    });
    setShowBranchModal(true);
  };

  const handleOpenEditBranch = (b: BranchItem) => {
    setEditingBranch(b);
    setBranchForm({
      restaurantId: b.restaurantId || 1,
      branchCode: b.branchCode || '',
      branchName: b.branchName || '',
      mobileNumber: b.mobileNumber || '',
      email: b.email || '',
      city: b.city || '',
      state: b.state || '',
      postalCode: b.postalCode || '',
      latitude: b.latitude || 28.6139,
      longitude: b.longitude || 77.2090,
      openingTime: (b.openingTime || '10:00').slice(0, 5),
      closingTime: (b.closingTime || '22:00').slice(0, 5),
      isMainBranch: !!b.isMainBranch
    });
    setShowBranchModal(true);
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingBranch) {
        const res = await apiClient.updateBranch(editingBranch.id, branchForm);
        if (res) {
          showAlert('✓ Branch outlet updated successfully!');
          await fetchBranchesList();
          setShowBranchModal(false);
        } else {
          showAlert('⚠️ Error updating branch outlet.');
        }
      } else {
        const res = await apiClient.createBranch(branchForm);
        if (res) {
          showAlert('✓ New branch outlet created successfully!');
          await fetchBranchesList();
          setShowBranchModal(false);
        } else {
          showAlert('⚠️ Error creating branch outlet.');
        }
      }
    } catch {
      showAlert('⚠️ Error submitting branch details.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBranch = async (id: number) => {
    if (!confirm('Are you sure you want to delete this branch outlet?')) return;
    setSaving(true);
    try {
      const ok = await apiClient.deleteBranch(id);
      if (ok) {
        showAlert('✓ Branch outlet deleted successfully.');
        await fetchBranchesList();
      } else {
        showAlert('⚠️ Failed to delete branch outlet.');
      }
    } catch {
      showAlert('⚠️ Error connecting to branch deletion API.');
    } finally {
      setSaving(false);
    }
  };

  // Handlers for PUT API Requests
  const handleSaveGeneralSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.updateSettings(generalSettings);
      if (res) {
        setGeneralSettings(prev => ({ ...prev, ...res }));
        showAlert('✓ General Store Settings saved and synced successfully!');
      } else {
        showAlert('⚠️ Error updating General Settings. Please retry.');
      }
    } catch {
      showAlert('⚠️ Error connecting to Settings API.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTaxSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.updateTaxSettings(taxSettings);
      if (res) {
        setTaxSettings(prev => ({ ...prev, ...res }));
        if (res.gstRate !== undefined) {
          setGstRate(res.gstRate);
        }
        showAlert('✓ Tax & GST Configuration updated successfully!');
      } else {
        showAlert('⚠️ Error updating Tax Settings.');
      }
    } catch {
      showAlert('⚠️ Error connecting to Tax Settings API.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrinterSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.updatePrinterSettings(printerSettings);
      if (res) {
        setPrinterSettings(prev => ({ ...prev, ...res }));
        showAlert('✓ Receipt & Barcode Printer Configuration saved successfully!');
      } else {
        showAlert('⚠️ Error updating Printer Settings.');
      }
    } catch {
      showAlert('⚠️ Error connecting to Printer Settings API.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBusinessHours = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiClient.updateBusinessHours(businessHours);
      if (res) {
        setBusinessHours(prev => ({ ...prev, ...res }));
        showAlert('✓ Business Open Hours saved successfully!');
      } else {
        showAlert('⚠️ Error updating Business Hours.');
      }
    } catch {
      showAlert('⚠️ Error connecting to Business Hours API.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {/* ALERT NOTIFICATION */}
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-blue-600 text-white px-6 py-3 rounded-full shadow-2xl border border-blue-500 font-semibold text-sm flex items-center gap-2">
          <span>{alertMsg}</span>
        </div>
      )}

      {/* ----------------------------------------------------
          1. STORE PROFILE VIEW (/api/v1/settings)
         ---------------------------------------------------- */}
      {isRestaurantView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Store Corporate Profile</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Configure store name, contact details, currency, and branding</p>
              </div>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/14 border border-white/30 text-xs font-semibold text-white">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Syncing...
              </span>
            )}
          </div>
          <form onSubmit={handleSaveGeneralSettings} className="wms-card p-6 sm:p-8 w-full space-y-6">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-slate-900">
            <div className="space-y-4">
              <p className="text-xs font-mono uppercase tracking-wider text-blue-500 font-bold border-b border-slate-200 pb-2">
                Brand Specifications
              </p>
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Store Name</label>
                  <input
                    type="text"
                    value={generalSettings.restaurantName || ''}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, restaurantName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Corporate Title</label>
                  <input
                    type="text"
                    value={generalSettings.corporateTitle || ''}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, corporateTitle: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Contact Hotline</label>
                  <input
                    type="text"
                    value={generalSettings.contactHotline || ''}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, contactHotline: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Currency Symbol</label>
                  <input
                    type="text"
                    value={generalSettings.currencySymbol || '₹'}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, currencySymbol: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-mono uppercase tracking-wider text-blue-500 font-bold border-b border-slate-200 pb-2">
                Corporate Registry &amp; Contact
              </p>
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">GST Registration Number</label>
                  <input
                    type="text"
                    value={generalSettings.gstNumber || ''}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, gstNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Corporate Email</label>
                  <input
                    type="email"
                    value={generalSettings.corporateEmail || ''}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, corporateEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">HQ Address</label>
                  <input
                    type="text"
                    value={generalSettings.address || ''}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-slate-500">Time Zone</label>
                  <input
                    type="text"
                    value={generalSettings.timeZone || 'Asia/Kolkata'}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, timeZone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save &amp; Sync Profile Settings</span>
            </button>
          </div>
        </form>
        </div>
      )}

      {/* ----------------------------------------------------
          2. BRANCH LOCATIONS VIEW (/api/v1/branches)
         ---------------------------------------------------- */}
      {isBranchView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Branch Outlets Management</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Manage retail store outlets, branch codes, and local contact info</p>
              </div>
            </div>
            <button
              onClick={handleOpenAddBranch}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Branch</span>
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500 text-xs flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <span>Loading branch outlets...</span>
            </div>
          ) : branches.length === 0 ? (
            <div className="p-12 bg-white border border-slate-200 rounded-2xl text-center space-y-3">
              <Building className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-slate-900 font-bold text-sm">No Branch Outlets Found</p>
              <p className="text-slate-500 text-xs max-w-sm mx-auto">Create your first branch outlet location to start managing regional menus, orders, and staff.</p>
              <button
                onClick={handleOpenAddBranch}
                className="mt-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create First Branch</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {branches.map((br) => (
                <div key={br.id} className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 hover:border-slate-200 transition-all shadow-lg relative group">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          {br.branchCode || `BR-${br.id}`}
                        </span>
                        {br.isMainBranch && (
                          <span className="text-[10px] font-mono bg-blue-600/20 text-blue-600 font-bold px-2 py-0.5 rounded border border-blue-500/30">
                            Primary HQ
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-slate-900 text-lg mt-1">{br.branchName}</h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditBranch(br)}
                        title="Edit Branch"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBranch(br.id)}
                        title="Delete Branch"
                        className="p-1.5 bg-red-50 hover:bg-red-600/60 text-red-600 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500 font-mono pt-2 border-t border-slate-200">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                      <span>{br.city}{br.state ? `, ${br.state}` : ''} ({br.postalCode || '110001'})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>{br.mobileNumber || '+91 95482 11042'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="truncate">{br.email || 'branch@storefront.local'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>{br.openingTime || '09:30 AM'} - {br.closingTime || '10:00 PM'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BRANCH MODAL DIALOG */}
          {showBranchModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-xs animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-blue-500" />
                    <h3 className="font-bold text-slate-900 text-base">
                      {editingBranch ? 'Edit Branch Outlet' : 'Create New Branch Outlet'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowBranchModal(false)}
                    className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveBranch} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Branch Code *</label>
                      <input
                        type="text"
                        value={branchForm.branchCode}
                        onChange={(e) => setBranchForm({ ...branchForm, branchCode: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono uppercase focus:outline-none focus:border-blue-500"
                        placeholder="e.g. DEL01"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Branch Name *</label>
                      <input
                        type="text"
                        value={branchForm.branchName}
                        onChange={(e) => setBranchForm({ ...branchForm, branchName: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="e.g. Connaught Place Flagship"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Mobile Number</label>
                      <input
                        type="text"
                        value={branchForm.mobileNumber}
                        onChange={(e) => setBranchForm({ ...branchForm, mobileNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="+91 95482 11042"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Email Address</label>
                      <input
                        type="email"
                        value={branchForm.email}
                        onChange={(e) => setBranchForm({ ...branchForm, email: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="delhi@storefront.local"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">City</label>
                      <input
                        type="text"
                        value={branchForm.city}
                        onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="New Delhi"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">State</label>
                      <input
                        type="text"
                        value={branchForm.state}
                        onChange={(e) => setBranchForm({ ...branchForm, state: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500"
                        placeholder="Delhi"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Postal Code</label>
                      <input
                        type="text"
                        value={branchForm.postalCode}
                        onChange={(e) => setBranchForm({ ...branchForm, postalCode: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                        placeholder="110001"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Opening Time</label>
                      <input
                        type="time"
                        value={branchForm.openingTime}
                        onChange={(e) => setBranchForm({ ...branchForm, openingTime: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Closing Time</label>
                      <input
                        type="time"
                        value={branchForm.closingTime}
                        onChange={(e) => setBranchForm({ ...branchForm, closingTime: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl">
                    <div>
                      <p className="font-bold text-slate-900 text-xs">Set as Main HQ Outlet</p>
                      <p className="text-[10px] text-slate-500">Designate as corporate central headquarters branch</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={branchForm.isMainBranch}
                        onChange={(e) => setBranchForm({ ...branchForm, isMainBranch: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowBranchModal(false)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>{editingBranch ? 'Save Branch Changes' : 'Create Branch Outlet'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ----------------------------------------------------
          3. BUSINESS OPEN HOURS VIEW (/api/v1/settings/business-hours)
         ---------------------------------------------------- */}
      {isHoursView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Business Hours Configuration</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Configure store opening, closing, and holiday schedules</p>
              </div>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/14 border border-white/30 text-xs font-semibold text-white">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Fetching...
              </span>
            )}
          </div>
          <form onSubmit={handleSaveBusinessHours} className="wms-card p-6 w-full space-y-6">

          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-4 rounded-xl">
              <div>
                <p className="font-bold text-slate-900 text-xs">Store Online Status</p>
                <p className="text-[10px] text-slate-500">Accept online and QR food orders dynamically</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={businessHours.isStoreOpen ?? true}
                  onChange={(e) => setBusinessHours({ ...businessHours, isStoreOpen: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
                <p className="font-bold text-slate-900 text-xs">Weekdays (Monday - Friday)</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Open Time</label>
                    <input
                      type="text"
                      value={businessHours.weekdayOpening || ''}
                      onChange={(e) => setBusinessHours({ ...businessHours, weekdayOpening: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Close Time</label>
                    <input
                      type="text"
                      value={businessHours.weekdayClosing || ''}
                      onChange={(e) => setBusinessHours({ ...businessHours, weekdayClosing: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
                <p className="font-bold text-slate-900 text-xs">Weekends (Saturday - Sunday)</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Open Time</label>
                    <input
                      type="text"
                      value={businessHours.weekendOpening || ''}
                      onChange={(e) => setBusinessHours({ ...businessHours, weekendOpening: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Close Time</label>
                    <input
                      type="text"
                      value={businessHours.weekendClosing || ''}
                      onChange={(e) => setBusinessHours({ ...businessHours, weekendClosing: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-slate-500">Offline Closing Message Notice</label>
              <input
                type="text"
                value={businessHours.closingMessage || ''}
                onChange={(e) => setBusinessHours({ ...businessHours, closingMessage: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                placeholder="Message shown when store is closed"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Business Hours</span>
            </button>
          </div>
        </form>
        </div>
      )}

      {/* ----------------------------------------------------
          4. USER ACCESS CONTROL VIEW
         ---------------------------------------------------- */}
      {isUsersView && <UserAccessControlView />}

      {/* ----------------------------------------------------
          5. TAX SETUP & GST VIEW (/api/v1/settings/tax)
         ---------------------------------------------------- */}
      {isTaxView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Percent className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Tax Setup &amp; CGST / SGST Parameters</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Configure GST rates, tax split, and billing tax rules</p>
              </div>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/14 border border-white/30 text-xs font-semibold text-white">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Fetching...
              </span>
            )}
          </div>
          <form onSubmit={handleSaveTaxSettings} className="wms-card p-6 w-full space-y-6">

          <div className="space-y-4">
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-4 rounded-xl">
              <div>
                <p className="font-bold text-slate-900 text-xs">Enable GST Tax Computation</p>
                <p className="text-[10px] text-slate-500">Automatically calculate GST on POS &amp; online checkouts</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={taxSettings.isTaxEnabled ?? true}
                  onChange={(e) => setTaxSettings({ ...taxSettings, isTaxEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Total GST Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={taxSettings.gstRate ?? 5}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value) || 0;
                    const splitHalf = parseFloat((parsed / 2).toFixed(2));
                    setTaxSettings({
                      ...taxSettings,
                      gstRate: parsed,
                      cgstRate: splitHalf,
                      sgstRate: splitHalf
                    });
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none font-mono font-bold"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">GSTIN Number</label>
                <input
                  type="text"
                  value={taxSettings.gstNumber || '07AAAAB1234C1ZX'}
                  onChange={(e) => setTaxSettings({ ...taxSettings, gstNumber: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 p-3 rounded-xl font-mono text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">CGST Split</span>
                <span className="font-bold text-blue-600">{taxSettings.cgstRate ?? 2.5}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">SGST Split</span>
                <span className="font-bold text-blue-600">{taxSettings.sgstRate ?? 2.5}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase block">Service Tax</span>
                <span className="font-bold text-slate-700">{taxSettings.serviceTaxRate ?? 0}%</span>
              </div>
            </div>

            <p className="text-[10px] font-mono text-slate-500 leading-relaxed">
              Configure combined CGST + SGST retail GST rates according to your store&apos;s HSN/SAC tax bracket.
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Apply &amp; Sync Tax Settings</span>
            </button>
          </div>
        </form>
        </div>
      )}

      {/* ----------------------------------------------------
          6. RECEIPT & BARCODE PRINTER VIEW (/api/v1/settings/printer)
         ---------------------------------------------------- */}
      {isPrinterView && (
        <div className="space-y-5">
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Printer className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Receipt &amp; Barcode Printer Settings</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Configure thermal receipt printers, paper width, and auto-print rules</p>
              </div>
            </div>
            {loading && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/14 border border-white/30 text-xs font-semibold text-white">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Fetching...
              </span>
            )}
          </div>
          <form onSubmit={handleSavePrinterSettings} className="wms-card p-6 w-full space-y-6">

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Printer Device Name</label>
                <input
                  type="text"
                  value={printerSettings.printerName || ''}
                  onChange={(e) => setPrinterSettings({ ...printerSettings, printerName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none"
                  placeholder="e.g. EPSON TM-T82III Thermal"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Printer IP Address</label>
                <input
                  type="text"
                  value={printerSettings.printerIp || ''}
                  onChange={(e) => setPrinterSettings({ ...printerSettings, printerIp: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none"
                  placeholder="192.168.1.100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Paper Width</label>
                <select
                  value={printerSettings.paperWidth || '80mm'}
                  onChange={(e) => setPrinterSettings({ ...printerSettings, paperWidth: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none font-mono"
                >
                  <option value="80mm">80mm Thermal Paper (Standard POS)</option>
                  <option value="58mm">58mm Thermal Paper (Compact)</option>
                  <option value="A4">A4 Full Sheet Document</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase font-bold">Receipt Copies per Order</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={printerSettings.receiptCopies ?? 2}
                  onChange={(e) => setPrinterSettings({ ...printerSettings, receiptCopies: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <div>
                  <p className="font-bold text-slate-900">Enable Barcode Label Auto-Printing</p>
                  <p className="text-[10px] text-slate-500">Automatically print SKU barcode labels when new stock or purchases arrive</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={printerSettings.enableKotPrinting ?? true}
                    onChange={(e) => setPrinterSettings({ ...printerSettings, enableKotPrinting: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <div>
                  <p className="font-bold text-slate-900">Auto-Print Billing Receipt on Checkout</p>
                  <p className="text-[10px] text-slate-500">Trigger bill print prompt immediately after POS payment completion</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={printerSettings.autoPrintReceipt ?? true}
                    onChange={(e) => setPrinterSettings({ ...printerSettings, autoPrintReceipt: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-600/20 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Printer Configuration</span>
            </button>
          </div>
        </form>
        </div>
      )}

      {/* ----------------------------------------------------
          7. SYSTEM ROLE SETTINGS VIEW
         ---------------------------------------------------- */}
      {isRolesView && <RolePermissionsMatrixView />}

    </div>
  );
}
