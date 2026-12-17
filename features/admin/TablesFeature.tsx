'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant, Table } from '@/context/RestaurantContext';
import { QrCode, Plus, Edit, Trash2, Users, Layers, Check, X, SlidersHorizontal } from 'lucide-react';

export default function TablesFeature() {
  const {
    tables,
    reservations,
    addTable,
    updateTable,
    deleteTable,
    updateTableStatus,
    addReservation,
    updateReservationStatus
  } = useRestaurant();

  const pathname = usePathname() || '';

  // Alert message
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  // Filters for Live Floor Grid
  const [selectedFloor, setSelectedFloor] = useState<string>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');

  // Add Table Modal State
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState(4);
  const [newTableFloor, setNewTableFloor] = useState('Ground Floor');
  const [newTableCustomFloor, setNewTableCustomFloor] = useState('');
  const [newTableStatus, setNewTableStatus] = useState<Table['status']>('Available');
  const [newTableReservedByName, setNewTableReservedByName] = useState('');

  // Edit Table Modal State
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [editTableNumber, setEditTableNumber] = useState('');
  const [editTableCapacity, setEditTableCapacity] = useState(4);
  const [editTableFloor, setEditTableFloor] = useState('Ground Floor');
  const [editTableCustomFloor, setEditTableCustomFloor] = useState('');
  const [editTableStatus, setEditTableStatus] = useState<Table['status']>('Available');
  const [editTableReservedByName, setEditTableReservedByName] = useState('');

  // Delete Confirmation State
  const [deletingTableId, setDeletingTableId] = useState<string | null>(null);

  // QR Modal State
  const [selectedQRTable, setSelectedQRTable] = useState<Table | null>(null);

  // New Reservation Form State
  const [isAddResOpen, setIsAddResOpen] = useState(false);
  const [resName, setResName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resEmail, setResEmail] = useState('');
  const [resGuests, setResGuests] = useState(4);
  const [resTime, setResTime] = useState('20:00');
  const [resTable, setResTable] = useState('101');

  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3000);
  };

  // Derive unique floor list from existing tables or default preset
  const presetFloors = ['Ground Floor', 'First Floor', 'Terrace', 'Family Section', 'VIP Lounge'];
  const existingFloors = Array.from(new Set([...tables.map(t => t.floor), ...presetFloors])).filter(Boolean);

  const handleCreateTableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNumber.trim()) {
      showAlert('Please enter a table number/label!');
      return;
    }

    const finalFloor = newTableFloor === 'Custom' ? (newTableCustomFloor.trim() || 'Main Floor') : newTableFloor;

    addTable({
      number: newTableNumber.trim(),
      capacity: Number(newTableCapacity) || 4,
      floor: finalFloor,
      status: newTableStatus,
      reservedByName: newTableReservedByName.trim() || undefined
    });

    showAlert(`New Table T-${newTableNumber.trim()} added to ${finalFloor}!`);
    setIsAddTableOpen(false);
    setNewTableNumber('');
    setNewTableCapacity(4);
    setNewTableFloor('Ground Floor');
    setNewTableCustomFloor('');
    setNewTableStatus('Available');
    setNewTableReservedByName('');
  };

  const handleStartEditTable = (table: Table) => {
    setEditingTable(table);
    setEditTableNumber(table.number);
    setEditTableCapacity(table.capacity);
    const isStandardFloor = presetFloors.includes(table.floor);
    if (isStandardFloor) {
      setEditTableFloor(table.floor);
      setEditTableCustomFloor('');
    } else {
      setEditTableFloor('Custom');
      setEditTableCustomFloor(table.floor);
    }
    setEditTableStatus(table.status);
    setEditTableReservedByName(table.reservedByName || '');
  };

  const handleUpdateTableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTable) return;
    if (!editTableNumber.trim()) {
      showAlert('Please enter a valid table number!');
      return;
    }

    const finalFloor = editTableFloor === 'Custom' ? (editTableCustomFloor.trim() || 'Main Floor') : editTableFloor;

    updateTable({
      ...editingTable,
      number: editTableNumber.trim(),
      capacity: Number(editTableCapacity) || 4,
      floor: finalFloor,
      status: editTableStatus,
      reservedByName: editTableReservedByName.trim() || undefined
    });

    showAlert(`Table T-${editTableNumber.trim()} updated successfully!`);
    setEditingTable(null);
  };

  const handleDeleteTableConfirm = () => {
    if (!deletingTableId) return;
    const t = tables.find(item => item.id === deletingTableId);
    deleteTable(deletingTableId);
    showAlert(`Table ${t ? `T-${t.number}` : ''} removed from floor grid.`);
    setDeletingTableId(null);
  };

  const handleAddResSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addReservation({
      customerName: resName,
      customerPhone: resPhone,
      customerEmail: resEmail,
      guests: resGuests,
      time: resTime,
      date: new Date().toISOString().split('T')[0],
      tableNumber: resTable
    });
    setResName('');
    setResPhone('');
    setResEmail('');
    setIsAddResOpen(false);
    showAlert(`Reservation for ${resName} at Table ${resTable} recorded!`);
  };

  // Determine active view from pathname
  const isQrTablesView = pathname.includes('/admin/dining/qr-tables');
  const isReservationsView = pathname.includes('/admin/dining/reservations');

  // Filtered tables for Live Floor Grid
  const filteredTables = tables.filter(t => {
    const matchesFloor = selectedFloor === 'All' || t.floor === selectedFloor;
    const matchesStatus = selectedStatusFilter === 'All' || t.status === selectedStatusFilter;
    return matchesFloor && matchesStatus;
  });

  // Summary counts
  const totalTables = tables.length;
  const availableCount = tables.filter(t => t.status === 'Available').length;
  const occupiedCount = tables.filter(t => t.status === 'Occupied').length;
  const reservedCount = tables.filter(t => t.status === 'Reserved').length;
  const totalCapacity = tables.reduce((sum, t) => sum + (t.capacity || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-orange-600 text-white px-6 py-3 rounded-full shadow-2xl border border-orange-500 font-semibold text-sm">
          {alertMsg}
        </div>
      )}

      {/* ----------------------------------------------------
          1. LIVE FLOOR GRID MAP (DEFAULT)
         ---------------------------------------------------- */}
      {!isQrTablesView && !isReservationsView && (
        <>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-orange-500" />
                <h2 className="font-display text-2xl font-black text-white">Live Dining Floor Grid</h2>
              </div>
              <p className="text-slate-400 text-xs mt-1">Real-time occupancy tracker, table management, seating capacity &amp; floor layout control</p>
            </div>
            
            <button 
              onClick={() => setIsAddTableOpen(true)}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add New Table
            </button>
          </div>

          {/* Floor Summary Stats Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-center space-y-0.5">
              <p className="text-[10px] font-mono uppercase text-slate-500 font-bold">Total Tables</p>
              <p className="font-display font-black text-xl text-white">{totalTables}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-center space-y-0.5">
              <p className="text-[10px] font-mono uppercase text-emerald-500 font-bold">Available (Free)</p>
              <p className="font-display font-black text-xl text-emerald-400">{availableCount}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-center space-y-0.5">
              <p className="text-[10px] font-mono uppercase text-orange-500 font-bold">Occupied</p>
              <p className="font-display font-black text-xl text-orange-400">{occupiedCount}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-center space-y-0.5">
              <p className="text-[10px] font-mono uppercase text-yellow-500 font-bold">Reserved</p>
              <p className="font-display font-black text-xl text-yellow-400">{reservedCount}</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl text-center space-y-0.5 col-span-2 sm:col-span-1">
              <p className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Seating</p>
              <p className="font-display font-black text-xl text-slate-200">{totalCapacity} Pax</p>
            </div>
          </div>

          {/* Floor & Status Filter Controls */}
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            {/* Floor filter */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1 mr-1">
                <SlidersHorizontal className="w-3 h-3" /> Floor:
              </span>
              <button
                onClick={() => setSelectedFloor('All')}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${selectedFloor === 'All' ? 'bg-orange-600 text-white shadow-sm' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'}`}
              >
                All Floors
              </button>
              {existingFloors.map(fl => (
                <button
                  key={fl}
                  onClick={() => setSelectedFloor(fl)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${selectedFloor === fl ? 'bg-orange-600 text-white shadow-sm' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'}`}
                >
                  {fl}
                </button>
              ))}
            </div>

            {/* Status filter */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 border border-slate-800 rounded-lg">
              {['All', 'Available', 'Occupied', 'Reserved'].map(st => (
                <button
                  key={st}
                  onClick={() => setSelectedStatusFilter(st)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-bold transition-all cursor-pointer ${selectedStatusFilter === st ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Tables Grid Display */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredTables.map((table) => {
              const statusColors = {
                Available: 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-slate-700',
                Occupied: 'border-orange-900/80 bg-orange-950/30 text-orange-400',
                Reserved: 'border-yellow-900/80 bg-yellow-950/30 text-yellow-500'
              };
              return (
                <div 
                  key={table.id}
                  className={`border p-4 rounded-2xl flex flex-col justify-between min-h-[170px] transition-all relative group ${statusColors[table.status]}`}
                >
                  {/* Top Header */}
                  <div>
                    <div className="flex justify-between items-start">
                      <p className="text-[10px] font-mono uppercase text-slate-500 font-bold truncate max-w-[110px]">
                        {table.floor}
                      </p>
                      
                      {/* Action icons: Edit & Delete */}
                      <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleStartEditTable(table)}
                          title="Edit Table"
                          className="p-1 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-md cursor-pointer transition-colors"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setDeletingTableId(table.id)}
                          title="Delete Table"
                          className="p-1 bg-slate-800/80 hover:bg-red-900 text-slate-400 hover:text-red-300 rounded-md cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <h4 className="font-display font-black text-2xl text-white mt-1">Table {table.number}</h4>
                    <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                      <Users className="w-3 h-3 text-slate-500" /> {table.capacity} Seats
                    </p>
                  </div>

                  {/* Status & Quick Cycle */}
                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <div className="flex justify-between items-center text-[10px] font-mono font-bold uppercase truncate">
                      <span className={table.status === 'Available' ? 'text-emerald-400' : table.status === 'Occupied' ? 'text-orange-400' : 'text-yellow-400'}>
                        ● {table.status}
                      </span>
                      {table.reservedByName && (
                        <span className="text-slate-400 truncate max-w-[80px]" title={table.reservedByName}>
                          {table.reservedByName}
                        </span>
                      )}
                    </div>

                    <button 
                      onClick={() => {
                        const nextStatus = table.status === 'Available' ? 'Occupied' : table.status === 'Occupied' ? 'Reserved' : 'Available';
                        updateTableStatus(table.id, nextStatus, nextStatus !== 'Available' ? 'Walk-in' : undefined);
                        showAlert(`Table ${table.number} changed status to ${nextStatus}`);
                      }}
                      className="w-full py-1.5 bg-slate-950 hover:bg-slate-800 rounded-lg text-[9px] font-mono font-bold tracking-wider uppercase border border-slate-800 cursor-pointer text-slate-400 hover:text-white transition-all text-center"
                    >
                      Cycle Status
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredTables.length === 0 && (
              <div className="col-span-full bg-slate-900 border border-slate-800 p-12 rounded-2xl text-center space-y-3">
                <Layers className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-slate-300 font-bold text-sm">No tables match your selected filter.</p>
                <p className="text-slate-500 text-xs">Try selecting &quot;All Floors&quot; or add a new table using the button above.</p>
                <button 
                  onClick={() => setIsAddTableOpen(true)}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs cursor-pointer inline-flex items-center gap-1.5 mt-2"
                >
                  <Plus className="w-4 h-4" /> Add New Table
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          2. QR PLACEMENT & TABLES VIEW
         ---------------------------------------------------- */}
      {isQrTablesView && (
        <>
          <div>
            <h2 className="font-display text-2xl font-black text-white">QR Placement &amp; Table codes</h2>
            <p className="text-slate-400 text-xs">Simulate client-side QR menu integrations, download tags, or inspect tabletop codes</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tables.map((table) => (
              <div key={table.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between min-h-[180px] space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display font-black text-lg text-white">Table {table.number}</h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{table.floor}</p>
                  </div>
                  <span className="p-2 bg-orange-600/10 text-orange-500 rounded-xl">
                    <QrCode className="w-5 h-5" />
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-slate-400 font-sans leading-relaxed">Guests scan the tabletop placard to order without server assistance.</p>
                  <button 
                    onClick={() => setSelectedQRTable(table)}
                    className="w-full py-2 bg-slate-950 hover:bg-orange-600 text-white rounded-xl text-xs font-bold border border-slate-800 transition-all cursor-pointer"
                  >
                    Launch QR Simulator
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          3. RESERVATIONS TRACKER VIEW
         ---------------------------------------------------- */}
      {isReservationsView && (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="font-display text-2xl font-black text-white">Fine-Dine Booking Calendar</h2>
              <p className="text-slate-400 text-xs">Book tables for VIP clients, review reservation timelines, or cancel pre-bookings</p>
            </div>
            <button 
              onClick={() => setIsAddResOpen(true)}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Book a Table
            </button>
          </div>

          {isAddResOpen && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-lg animate-scale-up">
              <form onSubmit={handleAddResSubmit} className="space-y-4">
                <p className="text-xs font-mono text-orange-500 uppercase font-bold">New Table Booking Specs</p>
                <div className="grid grid-cols-2 gap-4 text-white">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">Customer Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Rahul Kapoor"
                      value={resName}
                      onChange={(e) => setResName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">Phone Number</label>
                    <input 
                      type="tel" 
                      required
                      placeholder="+91 9XXXX XXXXX"
                      value={resPhone}
                      onChange={(e) => setResPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-white">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">Guests</label>
                    <input 
                      type="number" 
                      required
                      placeholder="Count"
                      value={resGuests}
                      onChange={(e) => setResGuests(parseInt(e.target.value) || 2)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">Target Time</label>
                    <input 
                      type="text" 
                      required
                      placeholder="20:00"
                      value={resTime}
                      onChange={(e) => setResTime(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">Assign Table</label>
                    <select 
                      value={resTable} 
                      onChange={(e) => setResTable(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl cursor-pointer"
                    >
                      {tables.map(t => (
                        <option key={t.id} value={t.number}>Table {t.number}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1 text-white">
                  <label className="text-[10px] font-mono text-slate-400 uppercase">Email Address</label>
                  <input 
                    type="email" 
                    required
                    placeholder="email@example.com"
                    value={resEmail}
                    onChange={(e) => setResEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none"
                  />
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setIsAddResOpen(false)} className="px-3 py-1.5 bg-slate-800 rounded-lg text-xs cursor-pointer text-slate-300">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-orange-600 rounded-lg text-xs font-bold cursor-pointer text-white">Save Booking</button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] font-mono uppercase text-slate-500">
                    <th className="p-4">Customer</th>
                    <th className="p-4 font-mono">Assigned Table</th>
                    <th className="p-4">Guests Count</th>
                    <th className="p-4">Booking Time</th>
                    <th className="p-4">State</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-xs">
                  {reservations.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-800/30 transition-all">
                      <td className="p-4">
                        <p className="font-bold text-white">{res.customerName}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{res.customerPhone}</p>
                      </td>
                      <td className="p-4 font-mono text-slate-300">Table {res.tableNumber}</td>
                      <td className="p-4 font-mono text-slate-400">{res.guests} pax</td>
                      <td className="p-4 font-mono text-orange-500 font-bold">{res.time}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase ${res.status === 'Confirmed' ? 'bg-emerald-500/10 text-emerald-500' : res.status === 'Cancelled' ? 'bg-red-500/10 text-red-500' : 'bg-orange-500/10 text-orange-500'}`}>
                          {res.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {res.status === 'Confirmed' && (
                          <div className="flex gap-2 justify-end">
                            <button 
                              onClick={() => {
                                updateReservationStatus(res.id, 'Completed');
                                showAlert(`Completed reservation for ${res.customerName}`);
                              }}
                              className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-400 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Complete
                            </button>
                            <button 
                              onClick={() => {
                                updateReservationStatus(res.id, 'Cancelled');
                                showAlert(`Cancelled reservation for ${res.customerName}`);
                              }}
                              className="px-2.5 py-1 bg-red-950 hover:bg-red-900 text-red-400 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        {res.status !== 'Confirmed' && (
                          <span className="text-[10px] font-mono text-slate-500 italic">No further actions</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500 font-mono">
                        No table reservations booked yet.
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
          4. ADD NEW TABLE MODAL OVERLAY
         ---------------------------------------------------- */}
      {isAddTableOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-5 border border-slate-800 animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-display font-bold text-lg text-white">Add New Table to Floor</h3>
                <p className="text-xs text-slate-400 font-mono">Configure table number, seating capacity &amp; floor section</p>
              </div>
              <button 
                onClick={() => setIsAddTableOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTableSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Table Number / Label *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. 104, T-7, VIP-1"
                    value={newTableNumber}
                    onChange={(e) => setNewTableNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Capacity (Seats) *</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    max={50}
                    value={newTableCapacity}
                    onChange={(e) => setNewTableCapacity(parseInt(e.target.value) || 2)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Floor / Section</label>
                <select 
                  value={newTableFloor}
                  onChange={(e) => setNewTableFloor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl cursor-pointer text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="Ground Floor">Ground Floor</option>
                  <option value="First Floor">First Floor</option>
                  <option value="Terrace">Terrace / Rooftop</option>
                  <option value="Family Section">Family Section</option>
                  <option value="VIP Lounge">VIP Lounge</option>
                  <option value="Custom">+ Custom Floor Name...</option>
                </select>
              </div>

              {newTableFloor === 'Custom' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-orange-400 uppercase font-bold">Custom Floor Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Garden Court, Bar Section"
                    value={newTableCustomFloor}
                    onChange={(e) => setNewTableCustomFloor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Initial Status</label>
                  <select 
                    value={newTableStatus}
                    onChange={(e) => setNewTableStatus(e.target.value as Table['status'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl cursor-pointer text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Available">Available (Free)</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Reserved">Reserved</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Guest / Remarks</label>
                  <input 
                    type="text" 
                    placeholder="Optional (e.g. Walk-in)"
                    value={newTableReservedByName}
                    onChange={(e) => setNewTableReservedByName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setIsAddTableOpen(false)} 
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md flex items-center gap-1"
                >
                  <Check className="w-4 h-4" /> Save &amp; Add Table
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          5. EDIT TABLE MODAL OVERLAY
         ---------------------------------------------------- */}
      {editingTable && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-5 border border-slate-800 animate-fade-in">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-display font-bold text-lg text-white">Edit Table {editingTable.number}</h3>
                <p className="text-xs text-slate-400 font-mono">Modify capacity, floor section or status</p>
              </div>
              <button 
                onClick={() => setEditingTable(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateTableSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Table Number / Label</label>
                  <input 
                    type="text" 
                    required
                    value={editTableNumber}
                    onChange={(e) => setEditTableNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Capacity (Seats)</label>
                  <input 
                    type="number" 
                    required
                    min={1}
                    max={50}
                    value={editTableCapacity}
                    onChange={(e) => setEditTableCapacity(parseInt(e.target.value) || 2)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Floor / Section</label>
                <select 
                  value={editTableFloor}
                  onChange={(e) => setEditTableFloor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl cursor-pointer text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="Ground Floor">Ground Floor</option>
                  <option value="First Floor">First Floor</option>
                  <option value="Terrace">Terrace / Rooftop</option>
                  <option value="Family Section">Family Section</option>
                  <option value="VIP Lounge">VIP Lounge</option>
                  <option value="Custom">+ Custom Floor Name...</option>
                </select>
              </div>

              {editTableFloor === 'Custom' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-orange-400 uppercase font-bold">Custom Floor Name *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Garden Court"
                    value={editTableCustomFloor}
                    onChange={(e) => setEditTableCustomFloor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Status</label>
                  <select 
                    value={editTableStatus}
                    onChange={(e) => setEditTableStatus(e.target.value as Table['status'])}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl cursor-pointer text-white focus:outline-none focus:border-orange-500"
                  >
                    <option value="Available">Available (Free)</option>
                    <option value="Occupied">Occupied</option>
                    <option value="Reserved">Reserved</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Guest / Remarks</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Reserved by Name"
                    value={editTableReservedByName}
                    onChange={(e) => setEditTableReservedByName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-xs rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-3 border-t border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setEditingTable(null)} 
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md flex items-center gap-1"
                >
                  <Check className="w-4 h-4" /> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          6. DELETE CONFIRMATION DIALOG
         ---------------------------------------------------- */}
      {deletingTableId && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white p-6 rounded-2xl max-w-sm w-full shadow-2xl space-y-4 border border-slate-800 text-center animate-fade-in">
            <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-white">Delete Table?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Are you sure you want to remove this table from the floor grid?</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setDeletingTableId(null)}
                className="w-1/2 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteTableConfirm}
                className="w-1/2 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md"
              >
                Delete Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          7. QR SIMULATOR MODAL OVERLAY
         ---------------------------------------------------- */}
      {selectedQRTable && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 p-6 rounded-3xl max-w-sm w-full text-center space-y-6 shadow-2xl">
            <div className="space-y-1">
              <h4 className="font-display font-black text-xl">Table QR Code Simulator</h4>
              <p className="text-stone-500 text-xs">Table T-{selectedQRTable.number} ({selectedQRTable.floor})</p>
            </div>

            <div className="bg-stone-50 p-6 rounded-2xl w-44 h-44 mx-auto border border-stone-200 flex items-center justify-center relative">
              <svg className="w-full h-full text-stone-900" fill="currentColor" viewBox="0 0 100 100">
                <rect x="10" y="10" width="20" height="20" />
                <rect x="15" y="15" width="10" height="10" fill="white" />
                <rect x="70" y="10" width="20" height="20" />
                <rect x="75" y="15" width="10" height="10" fill="white" />
                <rect x="10" y="70" width="20" height="20" />
                <rect x="15" y="75" width="10" height="10" fill="white" />
                <rect x="40" y="40" width="20" height="20" />
                <rect x="45" y="45" width="10" height="10" fill="white" />
                <rect x="10" y="40" width="5" height="15" />
                <rect x="25" y="50" width="10" height="5" />
                <rect x="55" y="10" width="10" height="5" />
                <rect x="50" y="20" width="5" height="10" />
                <rect x="70" y="45" width="15" height="5" />
                <rect x="70" y="70" width="10" height="10" />
              </svg>
            </div>

            <p className="text-stone-500 text-xs font-mono leading-relaxed px-4">
              When guests scan this QR Code at Table {selectedQRTable.number}, it launches their Customer Menu pre-linked to Table {selectedQRTable.number}!
            </p>

            <button 
              onClick={() => setSelectedQRTable(null)}
              className="w-full py-2.5 bg-stone-950 hover:bg-orange-600 text-white font-bold rounded-xl text-xs transition-all cursor-pointer"
            >
              Dismiss QR Simulator
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

