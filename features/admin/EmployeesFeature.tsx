'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant, Employee, AttendanceRecord } from '@/context/RestaurantContext';
import { Plus, Users, Shield, CalendarCheck, Award, Star, Sparkles, Key, CheckCircle2, XCircle, Trash2, Edit, Lock, Clock, LogIn, LogOut, Wallet, Calendar, AlertCircle, RefreshCw, FileText, Tag } from 'lucide-react';

export default function EmployeesFeature() {
  const {
    employees,
    orders,
    coupons,
    addCoupon,
    deleteCoupon,
     attendanceRecords,
    checkInStaff,
    checkOutStaff,
    updateAttendanceRecord,
    deleteAttendanceRecord,
    updateEmployeeAttendance,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    activateEmployee,
    deactivateEmployee,
    resetEmployeePassword,
    addExpense
  } = useRestaurant();

  const pathname = usePathname() || '';

  // State
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [resetPwdEmployee, setResetPwdEmployee] = useState<Employee | null>(null);
  const [newPassword, setNewPassword] = useState('');
  
  // Coupons & Promotions State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'flat'>('percentage');
  const [newCouponValue, setNewCouponValue] = useState(10);
  const [newCouponMinOrder, setNewCouponMinOrder] = useState(300);
  const [newCouponDesc, setNewCouponDesc] = useState('');

  const handleAddCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    addCoupon({
      code: newCouponCode.trim().toUpperCase(),
      discountType: newCouponType,
      value: Number(newCouponValue) || 0,
      minOrderValue: Number(newCouponMinOrder) || 0,
      description: newCouponDesc.trim() || `Save ${newCouponType === 'percentage' ? `${newCouponValue}%` : `₹${newCouponValue}`} on store orders`
    });
    showAlert(`Promo coupon ${newCouponCode.trim().toUpperCase()} activated!`);
    setNewCouponCode('');
    setNewCouponDesc('');
  };

  // New Employee Form State
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState<Employee['role']>('Waiter');
  const [empPhone, setEmpPhone] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empSalary, setEmpSalary] = useState(15000);
  const [empPassword, setEmpPassword] = useState('');

  // Edit Employee Form State
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<Employee['role']>('Waiter');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editSalary, setEditSalary] = useState(15000);
    // Attendance Form & Modal State
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState<string | number>('');
   const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const [checkInShift, setCheckInShift] = useState<'Morning' | 'Evening' | 'Night' | 'Full Day'>('Morning');
  const [checkInNotes, setCheckInNotes] = useState('');

  const [editingAtt, setEditingAtt] = useState<AttendanceRecord | null>(null);
  const [attEditStatus, setAttEditStatus] = useState<string>('Present');
  const [attEditNotes, setAttEditNotes] = useState<string>('');
  const [attEditShift, setAttEditShift] = useState<string>('Morning');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 4000);
  };
    const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId) {
      showAlert('Please select a staff member to check-in');
      return;
    }
    setIsSubmitting(true);
    try {
      const rec = await checkInStaff(selectedStaffId, checkInShift, checkInNotes);
      const staffMember = employees.find(emp => String(emp.id) === String(selectedStaffId));
      showAlert(`Check-in recorded for ${staffMember?.name || 'Staff'} (POST /api/v1/attendance/check-in)`);
      setIsCheckInModalOpen(false);
      setCheckInNotes('');
        setStaffSearchQuery('');
      setIsSearchDropdownOpen(false);
    } catch (err) {
      console.error(err);
      showAlert('Check-in failed');
    } finally {
      setIsSubmitting(false);
    }
  };
 const handleCheckOut = async (rec: AttendanceRecord) => {
    setIsSubmitting(true);
    try {
      await checkOutStaff(rec.userId, rec.id, 'Shift check-out completed');
      showAlert(`Check-out recorded for ${rec.userName || 'Staff'} (POST /api/v1/attendance/check-out)`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
const handleEditAttOpen = (rec: AttendanceRecord) => {
    setEditingAtt(rec);
    setAttEditStatus(rec.status || 'Present');
    setAttEditNotes(rec.notes || '');
    setAttEditShift(rec.shift || 'Morning');
  };
 const handleEditAttSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAtt) return;
    setIsSubmitting(true);
    try {
      await updateAttendanceRecord(editingAtt.id, {
        status: attEditStatus,
        notes: attEditNotes,
        shift: attEditShift
      });
      showAlert(`Attendance record #${editingAtt.id} updated (PUT /api/v1/attendance/${editingAtt.id})`);
      setEditingAtt(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
 const handleDeleteAtt = async (rec: AttendanceRecord) => {
    if (!confirm(`Delete attendance record for ${rec.userName}?`)) return;
    setIsSubmitting(true);
    try {
      await deleteAttendanceRecord(rec.id);
      showAlert(`Deleted attendance record #${rec.id} (DELETE /api/v1/attendance/${rec.id})`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };
   const handleLogShiftExpense = (rec: AttendanceRecord) => {
    const cost = rec.wageCost || 800;
    addExpense({
      category: 'Salary',
      amount: cost,
      date: rec.date || new Date().toISOString().split('T')[0],
      description: `Daily shift payout for ${rec.userName} (${rec.shift} shift)`,
      vendor: rec.userName
    });
    showAlert(`Shift wage expense of ₹${cost} logged in Finance Ledger for ${rec.userName}!`);
  };
  const handleAddEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    

    const nameToUse = empName.trim() || 'Aayush Sharma';
    const emailToUse = empEmail.trim() || `${nameToUse.toLowerCase().replace(/[^a-z0-9]/g, '')}@bhojan.com`;
    const phoneToUse = empPhone.trim() || '+91 98765 43210';
    const pwdToUse = empPassword.trim() || 'Staff@12345';

    console.log('[API CALL START] Registering staff via POST /api/v1/users:', { nameToUse, emailToUse, phoneToUse, empRole, empSalary });

    try {
      await addEmployee({
        name: nameToUse,
        role: empRole,
        phone: phoneToUse,
        email: emailToUse,
        salary: empSalary || 18000,
        attendance: 'Present',
        password: pwdToUse
      });

      setEmpName('');
      setEmpPhone('');
      setEmpEmail('');
      setEmpPassword('');
      setIsAddEmployeeOpen(false);
      showAlert(`Registered staff member ${nameToUse}`);
    } catch (err: any) {
      console.error('Error creating staff:', err);
      showAlert(`Error creating staff member via API`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditOpen = (emp: Employee) => {
    setEditingEmployee(emp);
    setEditName(emp.name);
    setEditRole(emp.role);
    setEditPhone(emp.phone);
    setEditEmail(emp.email);
    setEditSalary(emp.salary || 15000);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;

    setIsSubmitting(true);
    console.log(`[API CALL START] Updating staff ${editingEmployee.id} via PUT /api/v1/users/${editingEmployee.id}`);

    try {
      await updateEmployee({
        ...editingEmployee,
        name: editName || editingEmployee.name,
        role: editRole,
        phone: editPhone || editingEmployee.phone,
        email: editEmail || editingEmployee.email,
        salary: editSalary
      });

      setEditingEmployee(null);
      showAlert(`Updated details for ${editName}`);
    } catch (err: any) {
      console.error('Error updating staff:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (emp: Employee) => {
    setIsSubmitting(true);
    const action = emp.isActive !== false ? 'deactivate' : 'activate';
    const method = 'PATCH';
    const endpoint = `/api/v1/users/${emp.id}/${action}`;

    console.log(`[API CALL START] ${method} ${endpoint}`);

    try {
      if (emp.isActive !== false) {
        await deactivateEmployee(emp.id);
        showAlert(`Deactivated account for ${emp.name}`);
      } else {
        await activateEmployee(emp.id);
        showAlert(`Activated account for ${emp.name}`);
      }
    } catch (err: any) {
      console.error(`Error toggling active status:`, err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (emp: Employee) => {
    if (confirm(`Are you sure you want to remove staff member "${emp.name}"?`)) {
      setIsSubmitting(true);
      const endpoint = `/api/v1/users/${emp.id}`;
      console.log(`[API CALL START] DELETE ${endpoint}`);
      try {
        await deleteEmployee(emp.id);
        showAlert(`Deleted staff member ${emp.name}`);
      } catch (err: any) {
        console.error('Error deleting staff:', err);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwdEmployee) return;

    setIsSubmitting(true);
    const pwdToSet = newPassword || 'Bhojan@2026!';
    const endpoint = `/api/v1/users/${resetPwdEmployee.id}/reset-password`;
    console.log(`[API CALL START] PATCH ${endpoint}`);

    try {
      await resetEmployeePassword(resetPwdEmployee.id, pwdToSet);
      showAlert(`Reset password for ${resetPwdEmployee.name}`);
      setResetPwdEmployee(null);
      setNewPassword('');
    } catch (err: any) {
      console.error('Error resetting password:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine active view based on pathname
  const isAttendanceView = pathname.includes('/admin/staff/attendance');
  const isRolesView = pathname.includes('/admin/staff/roles');
  const isCustomersView = pathname.includes('/admin/customers/list');
  const isLoyaltyView = pathname.includes('/admin/customers/loyalty');
  const isReviewsView = pathname.includes('/admin/customers/reviews');

  // Customer calculations from orders
  const uniqueCustomers = Array.from(new Set(orders.map(o => o.customerPhone))).map(phone => {
    const customerOrders = orders.filter(o => o.customerPhone === phone);
    const lastOrder = customerOrders[customerOrders.length - 1];
    const totalSpent = customerOrders.reduce((sum, o) => sum + o.total, 0);
    // 1 loyalty point per 10 rupees spent
    const loyaltyPoints = Math.round(totalSpent / 10);
    return {
      phone,
      name: lastOrder?.customerName || 'Walk-in Guest',
      email: lastOrder?.customerEmail || 'N/A',
      address: lastOrder?.customerAddress || 'N/A',
      totalOrders: customerOrders.length,
      totalSpent,
      loyaltyPoints
    };
  });

  // Regular simulated reviews
  const mockReviews = [
    { customer: 'Rohan Sharma', rating: 5, dish: 'Paneer Butter Masala', text: 'The cottage cheese was extremely soft and fresh, butter gravy was perfectly balanced in spices!', date: '2026-06-25' },
    { customer: 'Ananya Goel', rating: 4, dish: 'Garlic Butter Naan', text: 'Super crispy and rich but slightly too thick on the edges.', date: '2026-06-26' },
    { customer: 'Sumit Gupta', rating: 5, dish: 'Dal Makhani', text: 'Absolutely spectacular. Tasted slow-cooked over wood fire. A must try!', date: '2026-06-28' },
    { customer: 'Pooja Verma', rating: 4, dish: 'Crispy Veg Spring Rolls', text: 'Savoury stuffing was delicious, loved the spicy schezwan sauce.', date: '2026-06-28' }
  ];

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-blue-600 text-white px-6 py-3 rounded-full shadow-2xl border border-blue-500 font-semibold text-sm">
          {alertMsg}
        </div>
      )}

      {/* ----------------------------------------------------
          1. ACTIVE STAFF LIST (DEFAULT /admin/staff/employees)
         ---------------------------------------------------- */}
      {!isAttendanceView && !isRolesView && !isCustomersView && !isLoyaltyView && !isReviewsView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Staff Roster &amp; Salaries</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Manage active store employees, salaries, and assign system access designations</p>
              </div>
            </div>
            <button 
              onClick={() => setIsAddEmployeeOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" /> Add New Staff
            </button>
          </div>

          {isAddEmployeeOpen && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-lg animate-scale-up">
              <form onSubmit={handleAddEmployeeSubmit} className="space-y-4">
                <p className="text-xs font-mono text-blue-500 uppercase font-bold">New Employee Specifications</p>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Worker Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Full Name"
                      value={empName}
                      onChange={(e) => setEmpName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Worker Designation</label>
                    <select 
                      value={empRole} 
                      onChange={(e) => setEmpRole(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Manager">Store Manager</option>
                      <option value="Cashier">Cashier</option>
                      <option value="Kitchen">Inventory Associate</option>
                      <option value="Waiter">Sales Associate</option>
                      <option value="Delivery Boy">Delivery Rider</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Mobile Phone</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="+91 9XXXX XXXXX"
                      value={empPhone}
                      onChange={(e) => setEmpPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Monthly Salary (₹)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="Salary in ₹"
                      value={empSalary}
                      onChange={(e) => setEmpSalary(parseInt(e.target.value) || 12000)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Email Address (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="email@storefront.local"
                      value={empEmail}
                      onChange={(e) => setEmpEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Account Password</label>
                    <input 
                      type="password" 
                      placeholder="Staff@12345"
                      value={empPassword}
                      onChange={(e) => setEmpPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setIsAddEmployeeOpen(false)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg text-xs font-bold cursor-pointer text-white flex items-center gap-1">
                    {isSubmitting ? 'Registering...' : 'Register Employee (POST /api/v1/users)'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* EDIT EMPLOYEE MODAL */}
          {editingEmployee && (
            <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-lg w-full animate-scale-up space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Edit className="w-4 h-4 text-blue-500" /> Edit Staff Details (PUT /users/{editingEmployee.id})
                  </h3>
                  <button onClick={() => setEditingEmployee(null)} className="text-slate-500 hover:text-white">✕</button>
                </div>
                <form onSubmit={handleEditSubmit} className="space-y-4 text-slate-900">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500">Worker Name</label>
                      <input 
                        type="text" 
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500">Worker Designation</label>
                      <select 
                        value={editRole} 
                        onChange={(e) => setEditRole(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Manager">Store Manager</option>
                        <option value="Cashier">Cashier</option>
                        <option value="Kitchen">Inventory Associate</option>
                        <option value="Waiter">Sales Associate</option>
                        <option value="Delivery Boy">Delivery Rider</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500">Mobile Phone</label>
                      <input 
                        type="tel" 
                        required
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-500">Monthly Salary (₹)</label>
                      <input 
                        type="number" 
                        required
                        value={editSalary}
                        onChange={(e) => setEditSalary(parseInt(e.target.value) || 12000)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <button type="button" onClick={() => setEditingEmployee(null)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs text-slate-700">Cancel</button>
                    <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold text-white">Save Changes</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* RESET PASSWORD MODAL */}
          {resetPwdEmployee && (
            <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-md w-full animate-scale-up space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Key className="w-4 h-4 text-blue-500" /> Reset Password (PATCH /users/{resetPwdEmployee.id}/reset-password)
                  </h3>
                  <button onClick={() => setResetPwdEmployee(null)} className="text-slate-500 hover:text-white">✕</button>
                </div>
                <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-slate-900">
                  <p className="text-xs text-slate-500">
                    Resetting password for <span className="font-bold text-slate-900">{resetPwdEmployee.name}</span> ({resetPwdEmployee.email})
                  </p>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500">New Password</label>
                    <input 
                      type="password" 
                      required
                      placeholder="Enter new password (e.g. Bhojan@2026!)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <button type="button" onClick={() => setResetPwdEmployee(null)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs text-slate-700">Cancel</button>
                    <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold text-white">Confirm Reset</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Staff Member</th>
                    <th className="p-4">Designation</th>
                    <th className="p-4">Contact coordinates</th>
                    <th className="p-4">Wage level</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 text-right">API Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {employees.map((emp, idx) => (
                    <tr key={emp.id} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4">
                        <p className="font-bold text-slate-900">{emp.name}</p>
                        <p className="text-[10px] text-slate-500">ID: {emp.id} {emp.username ? `• @${emp.username}` : ''}</p>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-mono rounded font-bold uppercase">
                          {emp.role}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-slate-500">
                        <p>{emp.phone}</p>
                        <p className="text-[10px] text-slate-500">{emp.email}</p>
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-900">₹{emp.salary.toLocaleString()} / mo</td>
                      <td className="p-4 text-center space-y-1">
                        <div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${emp.isActive !== false ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30' : 'bg-red-500/15 text-red-600 border border-red-500/30'}`}>
                            {emp.isActive !== false ? '● ACTIVE ACCOUNT' : '○ DEACTIVATED'}
                          </span>
                        </div>
                        <div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono ${emp.attendance === 'Present' ? 'text-slate-500' : 'text-slate-500'}`}>
                            Duty: {emp.attendance === 'Present' ? 'On Duty' : 'Off Duty'}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEditOpen(emp)}
                            title="Edit User Details (PUT /users/{id})"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5 text-blue-600" />
                          </button>

                          <button
                            onClick={() => handleToggleActive(emp)}
                            title={emp.isActive !== false ? "Deactivate User (PATCH /users/{id}/deactivate)" : "Activate User (PATCH /users/{id}/activate)"}
                            className={`p-1.5 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer ${emp.isActive !== false ? 'bg-slate-100 hover:bg-amber-600/50 text-amber-700' : 'bg-slate-100 hover:bg-emerald-600/50 text-emerald-600'}`}
                          >
                            {emp.isActive !== false ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            onClick={() => setResetPwdEmployee(emp)}
                            title="Reset Password (PATCH /users/{id}/reset-password)"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Key className="w-3.5 h-3.5 text-amber-700" />
                          </button>

                          <button
                            onClick={() => handleDelete(emp)}
                            title="Delete User (DELETE /users/{id})"
                            className="p-1.5 bg-slate-100 hover:bg-red-600/50 text-red-600 rounded-lg text-xs transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          2. SHIFT ATTENDANCE CHECKER (/admin/staff/attendance)
         ---------------------------------------------------- */}
      {isAttendanceView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <CalendarCheck className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Shift Attendance &amp; Payroll Register</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Live attendance register with real-time check-in, check-out and shift tracking</p>
              </div>
            </div>
            <button 
              onClick={() => {
                setSelectedStaffId('');
                setStaffSearchQuery('');
                setIsSearchDropdownOpen(false);
                setIsCheckInModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <LogIn className="w-4 h-4" /> Check-In Staff
            </button>
          </div>
           {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">Total Staff On Roster</span>
              <p className="text-xl font-bold font-mono text-slate-900">{employees.length} Members</p>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1">
              <span className="text-[10px] font-mono text-emerald-500 uppercase font-bold">Checked-In / On Duty</span>
              <p className="text-xl font-bold font-mono text-emerald-600">
                {attendanceRecords.filter(r => r.status === 'Present' || !r.checkOutTime).length} Staff
              </p>
                </div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1">
              <span className="text-[10px] font-mono text-blue-500 uppercase font-bold">Completed Shifts</span>
              <p className="text-xl font-bold font-mono text-blue-600">
                {attendanceRecords.filter(r => r.status === 'Completed' || (r.checkInTime && r.checkOutTime)).length} Shifts
              </p>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-2xl space-y-1">
              <span className="text-[10px] font-mono text-blue-500 uppercase font-bold">Shift Wage Outflow</span>
              <p className="text-xl font-bold font-mono text-blue-600">
                ₹{attendanceRecords.reduce((s, r) => s + (r.wageCost || 800), 0).toLocaleString()}
              </p>
            </div>
          </div>
               {/* CHECK IN MODAL */}
          {isCheckInModalOpen && (
            <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-md w-full animate-scale-up space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <LogIn className="w-4 h-4 text-blue-500" /> Staff Shift Check-In
                  </h3>
                  <button onClick={() => setIsCheckInModalOpen(false)} className="text-slate-500 hover:text-white text-sm">✕</button>
                </div>
                  <form onSubmit={handleCheckInSubmit} className="space-y-4">
                  <div className="space-y-1 text-slate-900 relative">
                    <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Select Staff Member</label>
                   <div className="relative">
                      <input 
                        type="text"
                        placeholder="Type staff name to search..."
                        value={staffSearchQuery}
                        onFocus={() => setIsSearchDropdownOpen(true)}
                        onChange={(e) => {
                          const query = e.target.value;
                          setStaffSearchQuery(query);
                          setIsSearchDropdownOpen(true);
                          const match = employees.find(emp => emp.name.toLowerCase() === query.trim().toLowerCase());
                          if (match) {
                            setSelectedStaffId(match.id);
                          } else {
                            setSelectedStaffId('');
                          }
                        }}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900 placeholder-slate-500"
                         />
 {selectedStaffId && (
                        <span className="absolute right-3 top-2.5 text-[10px] font-mono font-bold text-emerald-600">
                          ✓ Selected
                        </span>
                      )}
                    </div>
                     
                    {isSearchDropdownOpen && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-slate-50 border border-slate-200 rounded-xl shadow-2xl z-30 max-h-48 overflow-y-auto divide-y divide-slate-200">
                        {employees.filter(emp => emp.name.toLowerCase().includes(staffSearchQuery.toLowerCase())).length > 0 ? (
                          employees
                            .filter(emp => emp.name.toLowerCase().includes(staffSearchQuery.toLowerCase()))
                            .map(emp => (
                              <button
                                key={emp.id}
                                type="button"
                                onClick={() => {
                                  setSelectedStaffId(emp.id);
                                  setStaffSearchQuery(emp.name);
                                  setIsSearchDropdownOpen(false);
                                }}
                      className="w-full text-left px-3 py-2.5 text-xs text-slate-800 hover:bg-blue-600/20 hover:text-white transition-all cursor-pointer font-medium"
                              >
                                {emp.name}
                              </button>
                            ))
                        ) : (
                          <div className="px-3 py-2 text-xs text-slate-500 italic">No staff found with that name</div>
                        )}
                      </div>
                    )}

                  </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Shift Timing</label>
                      <select 
                        value={checkInShift}
                        onChange={(e) => setCheckInShift(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer"
                      >
                        <option value="Morning">Morning Shift</option>
                        <option value="Evening">Evening Shift</option>
                        <option value="Night">Night Shift</option>
                        <option value="Full Day">Full Day Shift</option>
                      </select>
                   
                  </div>
 <div className="space-y-1 text-slate-900">
                    <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Notes / Task Assignment</label>
                    <textarea 
                      placeholder="e.g. Assigned to POS terminal 1 or kitchen station..."
                      value={checkInNotes}
                      onChange={(e) => setCheckInNotes(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                    <div className="flex gap-3 justify-end pt-2">
                    <button type="button" onClick={() => setIsCheckInModalOpen(false)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs cursor-pointer flex items-center gap-1">
                      {isSubmitting ? 'Checking in...' : 'Record Check-In'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
            {/* EDIT ATTENDANCE MODAL */}
          {editingAtt && (
            <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-md w-full animate-scale-up space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Edit className="w-4 h-4 text-blue-600" /> Update Attendance Record #{editingAtt.id}
                  </h3>
                  <button onClick={() => setEditingAtt(null)} className="text-slate-500 hover:text-white text-sm">✕</button>
                </div>
                <form onSubmit={handleEditAttSubmit} className="space-y-4">
                  <div className="space-y-1 text-slate-900">
                    <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Staff Name</label>
                    <input 
                      type="text" 
                      disabled 
                      value={editingAtt.userName || 'Staff'} 
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-700 rounded-xl"
                    />
                  </div>
                    <div className="grid grid-cols-2 gap-3 text-slate-900">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Status</label>
                      <select 
                        value={attEditStatus}
                        onChange={(e) => setAttEditStatus(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer"
                      >
                        <option value="Present">Present</option>
                        <option value="Completed">Completed</option>
                        <option value="Late">Late</option>
                        <option value="Leave">Leave</option>
                        <option value="Absent">Absent</option>
                      </select>
                    </div>
                     <div className="space-y-1">
                      <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Shift</label>
                      <select 
                        value={attEditShift}
                        onChange={(e) => setAttEditShift(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer"
                      >
                        <option value="Morning">Morning</option>
                        <option value="Evening">Evening</option>
                        <option value="Night">Night</option>
                        <option value="Full Day">Full Day</option>
                      </select>
                    </div>
                  </div>
                   <div className="space-y-1 text-slate-900">
                    <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Shift Notes</label>
                    <textarea 
                      value={attEditNotes}
                      onChange={(e) => setAttEditNotes(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-3 justify-end pt-2">
                    <button type="button" onClick={() => setEditingAtt(null)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs cursor-pointer flex items-center gap-1">
                      {isSubmitting ? 'Updating...' : 'Update Record (PUT /api/v1/attendance/{id})'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

                 
        {/* ATTENDANCE TABLE */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Staff Member</th>
                    <th className="p-4">Shift &amp; Date</th>
                    <th className="p-4 font-mono">Check-In Time</th>
                    <th className="p-4 font-mono">Check-Out Time</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right font-mono">Wage Outflow</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {attendanceRecords.map((rec, idx) => {
                    const isCheckedIn = rec.checkInTime && (!rec.checkOutTime || rec.checkOutTime === '');
                    const isCompleted = rec.status === 'Completed' || rec.checkOutTime;

                    return (
                      <tr key={rec.id} className="hover:bg-slate-100 transition-all font-mono text-slate-700">
                        <td className="text-center font-semibold text-slate-500 font-sans">{idx + 1}</td>
                        <td className="p-4 font-sans font-bold text-slate-900">
                          <div>
                            <p>{rec.userName || 'Staff Member'}</p>
                            <p className="text-[10px] text-slate-500 font-mono font-normal">
                              Role: {rec.role || 'Staff'} | ID: #{rec.id}
                            </p>
                          </div>
                        </td>
                        <td className="p-4 font-sans">
                          <div>
                            <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-[10px] text-blue-600 font-bold">
                              {rec.shift || 'Morning'}
                            </span>
                            <p className="text-[10px] text-slate-500 mt-1">{rec.date}</p>
                          </div>
                        </td>
                        <td className="p-4 text-emerald-600 font-bold">
                          {rec.checkInTime ? (
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {rec.checkInTime}</span>
                          ) : (
                            <span className="text-slate-600">--:--</span>
                          )}
                        </td>
                        <td className="p-4 text-blue-600 font-bold">
                          {rec.checkOutTime ? (
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {rec.checkOutTime}</span>
                          ) : (
                            <span className="text-slate-600">--:--</span>
                          )}
                        </td>
                        <td className="p-4 font-sans">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            rec.status === 'Present' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                            rec.status === 'Completed' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' :
                            rec.status === 'Leave' ? 'bg-amber-500/10 text-amber-700 border border-amber-500/20' :
                            'bg-red-500/10 text-red-600 border border-red-500/20'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-slate-900">
                          ₹{rec.wageCost || 800}
                        </td>
                        <td className="p-4 text-right font-sans">
                          <div className="flex items-center justify-end gap-1.5">
                            {isCheckedIn && (
                              <button
                                onClick={() => handleCheckOut(rec)}
                                title="Record Check-Out (POST /api/v1/attendance/check-out)"
                                className="px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600 text-blue-600 hover:text-white rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer border border-blue-500/30"
                              >
                                <LogOut className="w-3 h-3" /> Check Out
                              </button>
                            )}

                            <button
                              onClick={() => handleLogShiftExpense(rec)}
                              title="Post shift wage expense into Finance Ledger"
                              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-700 text-emerald-600 hover:text-white rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer border border-emerald-800"
                            >
                              <Wallet className="w-3 h-3" /> Ledger
                            </button>

                            <button
                              onClick={() => handleEditAttOpen(rec)}
                              title="Edit Record (PUT /api/v1/attendance/{id})"
                              className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5 text-blue-600" />
                            </button>

                            <button
                              onClick={() => handleDeleteAtt(rec)}
                              title="Delete Record (DELETE /api/v1/attendance/{id})"
                              className="p-1 bg-slate-100 hover:bg-red-600/50 text-red-600 rounded-lg text-xs cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {attendanceRecords.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                        No shift attendance records logged yet. Click &quot;Check-In Staff&quot; above to begin.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}


      {/* ----------------------------------------------------
          3. JOB ROLE DESIGNATIONS (/admin/staff/roles)
         ---------------------------------------------------- */}
      {isRolesView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Job Role Classifications</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">System permissions, access authorization layers, and salary ranges per role</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: 'Admin Command', role: 'Admin', permission: 'Unrestricted System Access', icon: Shield, cardClass: 'dms-kpi-blue', desc: 'Root controls, system configurations, audits and core payout logs.' },
              { title: 'Store Manager', role: 'Manager', permission: 'Full operational access', icon: Users, cardClass: 'dms-kpi-violet', desc: 'Handles fulfillment orders, stock alerts, suppliers, and staff rosters.' },
              { title: 'Cashier POS Operator', role: 'Cashier', permission: 'Billing terminal controls', icon: Award, cardClass: 'dms-kpi-emerald', desc: 'Processes counter POS checkouts, barcode scans, and customer returns.' },
              { title: 'Inventory & Fulfillment', role: 'Kitchen', permission: 'Stock & Dispatch updates', icon: CalendarCheck, cardClass: 'dms-kpi-amber', desc: 'Manages SKU restocks, purchase orders, packing, and dispatch queues.' }
            ].map((obj, i) => {
              const matchedWorkers = employees.filter(e => e.role === obj.role);
              const IconComp = obj.icon;

              return (
                <div key={i} className={`dms-kpi-card ${obj.cardClass} p-5 space-y-4 text-white`}>
                  <div className="flex justify-between items-start gap-2">
                    <span className="w-10 h-10 rounded-[12px] bg-white/18 border border-white/28 grid place-items-center text-white shrink-0">
                      <IconComp className="w-5 h-5" />
                    </span>
                    <span className="text-[10px] uppercase bg-white/18 border border-white/30 text-white font-bold px-2.5 py-0.5 rounded-full">
                      {matchedWorkers.length} Workers
                    </span>
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-base leading-snug">{obj.title}</h3>
                    <p className="text-[10px] text-white/85 mt-1 uppercase tracking-wider font-bold">{obj.permission}</p>
                    <p className="text-xs text-white/90 leading-relaxed mt-2">{obj.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          4. CUSTOMERS DIRECTORY (/admin/customers/list)
         ---------------------------------------------------- */}
      {isCustomersView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">CRM Customer Directory</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Review registered retail shoppers, lifetime spending patterns and order logs</p>
              </div>
            </div>
          </div>

          <div className="wms-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Phone Number</th>
                    <th className="p-4 font-mono">Email Address</th>
                    <th className="p-4">Orders Placed</th>
                    <th className="p-4">Lifetime Spent</th>
                    <th className="p-4 text-center">Loyalty Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {uniqueCustomers.map((cust, idx) => (
                    <tr key={idx} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4 font-bold text-slate-900">{cust.name}</td>
                      <td className="p-4 font-mono text-slate-700">{cust.phone}</td>
                      <td className="p-4 font-mono text-slate-500">{cust.email}</td>
                      <td className="p-4 font-mono text-slate-700">{cust.totalOrders} bills</td>
                      <td className="p-4 font-mono font-bold text-blue-500">₹{cust.totalSpent.toLocaleString()}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold ${cust.totalSpent > 2000 ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          {cust.totalSpent > 2000 ? 'VIP PLATINUM' : 'REGULAR SILVER'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {uniqueCustomers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-mono">
                        No registered customers detected. Complete checkouts to generate logs!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          5. COUPONS, PROMOTIONS & LOYALTY (/admin/customers/loyalty)
         ---------------------------------------------------- */}
      {isLoyaltyView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Coupons, Promotions &amp; Loyalty</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Create promotional discount codes for checkout and audit customer loyalty points</p>
              </div>
            </div>
          </div>

          {/* Retail Coupons & Promotions Manager */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 bg-white border border-slate-200 p-6 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-blue-500">
                <Tag className="w-4 h-4" />
                <p className="text-xs font-mono uppercase font-bold">Create Promo Coupon</p>
              </div>
              <form onSubmit={handleAddCouponSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Coupon Code</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SAVE20"
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono uppercase focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Discount Type</label>
                    <select
                      value={newCouponType}
                      onChange={(e) => setNewCouponType(e.target.value as 'percentage' | 'flat')}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat Amount (₹)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Discount Value</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newCouponValue}
                      onChange={(e) => setNewCouponValue(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Min Order (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={newCouponMinOrder}
                      onChange={(e) => setNewCouponMinOrder(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Promo Description</label>
                  <input
                    type="text"
                    placeholder="e.g. Weekend electronics clearance offer"
                    value={newCouponDesc}
                    onChange={(e) => setNewCouponDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  Activate Promo Code
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <p className="text-xs font-mono uppercase text-slate-500 font-bold">Active Storefront Promo Codes ({coupons.length})</p>
              </div>
              <div className="divide-y divide-slate-200">
                {coupons.map((c) => (
                  <div key={c.code} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-100 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-blue-500/15 text-blue-600 border border-blue-500/30 rounded font-mono font-bold">
                          {c.code}
                        </span>
                        <span className="text-emerald-600 font-mono font-bold">
                          {c.discountType === 'percentage' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">Min ₹{c.minOrderValue}</span>
                      </div>
                      <p className="text-slate-500 text-[11px]">{c.description}</p>
                    </div>
                    <button
                      onClick={() => {
                        deleteCoupon(c.code);
                        showAlert(`Removed coupon ${c.code}`);
                      }}
                      className="px-2.5 py-1 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-lg text-[10px] font-mono font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200">
                <p className="text-xs font-mono uppercase text-slate-500 font-bold">Active loyalty wallets list</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                      <th className="w-16 text-center">Sr. No</th>
                      <th className="p-4">Customer Name</th>
                      <th className="p-4">Contact Phone</th>
                      <th className="p-4">Accumulated Points</th>
                      <th className="p-4 text-right">Cashback value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {uniqueCustomers.map((cust, idx) => (
                      <tr key={idx} className="hover:bg-slate-100 transition-all">
                        <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                        <td className="p-4 font-bold text-slate-900">{cust.name}</td>
                        <td className="p-4 font-mono text-slate-500">{cust.phone}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 font-mono text-emerald-500 font-black">
                            <Award className="w-3.5 h-3.5 text-emerald-500" />
                            {cust.loyaltyPoints} points
                          </div>
                        </td>
                        <td className="p-4 text-right font-mono font-bold text-slate-900">
                          ₹{Math.round(cust.loyaltyPoints * 0.5)} cashback
                        </td>
                      </tr>
                    ))}
                    {uniqueCustomers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500 font-mono">
                          No active loyalty points generated yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 p-6 rounded-2xl space-y-4">
              <div className="p-3 bg-blue-600/10 text-blue-500 rounded-xl w-fit">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Point Conversion Matrix</h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">Each rupee spent in the checkout basket converts to point balances immediately:</p>
              </div>
              <div className="space-y-2 border-t border-slate-200 pt-4 text-xs font-mono">
                <div className="flex justify-between"><span>Spend Ratio:</span> <span className="text-slate-900">₹10 = 1 loyalty point</span></div>
                <div className="flex justify-between"><span>Redeem Ratio:</span> <span className="text-slate-900">1 point = ₹0.50 cash discount</span></div>
                <div className="flex justify-between text-blue-500"><span>VIP Eligibility:</span> <span>&gt; 200 points (₹2000 spent)</span></div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          6. CUSTOMER REVIEWS & FEEDBACK (/admin/customers/reviews)
         ---------------------------------------------------- */}
      {isReviewsView && (
        <>
          <div>
            <h2 className="font-display text-2xl font-black text-slate-900">Customer Reviews &amp; Feedback Logs</h2>
            <p className="text-slate-500 text-xs">Verify product-specific feedback, customer ratings, and store satisfaction metrics</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockReviews.map((rev, idx) => (
              <div key={idx} className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{rev.customer}</h4>
                    <p className="text-[10px] text-slate-500 font-mono">Reviewed item: {rev.dish}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-blue-500">
                    {Array.from({ length: rev.rating }).map((_, r) => (
                      <Star key={r} className="w-3.5 h-3.5 fill-blue-500 stroke-none" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-700 italic leading-relaxed">&ldquo;{rev.text}&rdquo;</p>
                <p className="text-[9px] text-slate-500 font-mono text-right">{rev.date}</p>
              </div>
            ))}
          </div>
        </>
      )}

    </div>
  );
}
