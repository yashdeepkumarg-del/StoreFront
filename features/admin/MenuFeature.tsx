'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useRestaurant, FoodCategory, MenuItem } from '@/context/RestaurantContext';
import { Plus, Check, Info, ShieldAlert, Sparkles, Layers, ListFilter, Edit, Trash2 } from 'lucide-react';

export default function MenuFeature() {
  const {
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateMenuItemStatus,
    can
  } = useRestaurant();
  const canManageCatalog = can('catalog.manage');

  const pathname = usePathname() || '';

  // Alert State
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3000);
  };

  // Add / Edit Category State
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [editingCatId, setEditingCatId] = useState<string | number | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');

  const handleAddCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await addCategory({ name: newCatName, description: newCatDesc });
    showAlert(`Category "${newCatName}" saved to database!`);
    setNewCatName('');
    setNewCatDesc('');
    setIsAddCategoryOpen(false);
  };

  const startEditCategory = (catObj: any) => {
    const name = typeof catObj === 'string' ? catObj : catObj.name;
    const id = typeof catObj === 'string' ? catObj : catObj.id;
    const desc = typeof catObj === 'string' ? '' : (catObj.description || '');
    setEditingCatId(id);
    setEditCatName(name);
    setEditCatDesc(desc);
  };

  const handleEditCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCatId || !editCatName.trim()) return;
    await updateCategory(editingCatId, { name: editCatName, description: editCatDesc });
    showAlert(`Category "${editCatName}" updated directly in database!`);
    setEditingCatId(null);
  };

  // ----------------------------------------------------
  // 1. PRODUCTS & SKUS VIEW STATE
  // ----------------------------------------------------
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuSku, setNewMenuSku] = useState('');
  const [newMenuPrice, setNewMenuPrice] = useState(150);
  const [newMenuCategory, setNewMenuCategory] = useState<FoodCategory>('General');
  const [newMenuDescription, setNewMenuDescription] = useState('');
  const [newMenuImage, setNewMenuImage] = useState('https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600');

  const handleAddMenuSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMenuItem({
      name: newMenuName,
      itemCode: newMenuSku || undefined,
      price: newMenuPrice,
      category: newMenuCategory,
      image: newMenuImage,
      isVeg: true,
      description: newMenuDescription,
      isBestSeller: false,
      isDailySpecial: false,
      isAvailable: true,
      addons: [],
      variants: []
    });
    setNewMenuName('');
    setNewMenuSku('');
    setNewMenuDescription('');
    setIsAddMenuOpen(false);
    showAlert(`${newMenuName} added to product catalog!`);
  };

  // Edit & Delete Product Specs
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [editMenuName, setEditMenuName] = useState('');
  const [editMenuSku, setEditMenuSku] = useState('');
  const [editMenuPrice, setEditMenuPrice] = useState(150);
  const [editMenuCategory, setEditMenuCategory] = useState<string>('General');
  const [editMenuDescription, setEditMenuDescription] = useState('');
  const [editMenuImage, setEditMenuImage] = useState('');

  const startEditMenuItem = (item: MenuItem) => {
    setEditingMenuItem(item);
    setEditMenuName(item.name);
    setEditMenuSku(item.itemCode || '');
    setEditMenuPrice(item.price);
    setEditMenuCategory(item.category);
    setEditMenuDescription(item.description || '');
    setEditMenuImage(item.image || '');
  };

  const handleEditMenuSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMenuItem || !editMenuName.trim()) return;

    const updated: MenuItem = {
      ...editingMenuItem,
      name: editMenuName,
      itemCode: editMenuSku || editingMenuItem.itemCode,
      price: Number(editMenuPrice) || 0,
      category: editMenuCategory as FoodCategory,
      isVeg: true,
      description: editMenuDescription,
      image: editMenuImage
    };

    await updateMenuItem(updated);
    setEditingMenuItem(null);
    showAlert(`Product "${editMenuName}" updated in StoreDB!`);
  };

  const handleDeleteMenuItem = async (item: MenuItem) => {
    if (confirm(`Are you sure you want to delete product "${item.name}"?`)) {
      await deleteMenuItem(item.id);
      showAlert(`Deleted "${item.name}" from StoreDB!`);
    }
  };

  // ----------------------------------------------------
  // 2. ADDONS STATE
  // ----------------------------------------------------
  const [isAddAddonOpen, setIsAddAddonOpen] = useState(false);
  const [addonTargetItemId, setAddonTargetItemId] = useState(menuItems[0]?.id || '');
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState(30);

  const handleAddAddonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item = menuItems.find(m => m.id === addonTargetItemId);
    if (!item) return;

    const updatedItem = {
      ...item,
      addons: [...item.addons, { name: addonName, price: addonPrice }]
    };

    updateMenuItem(updatedItem);
    setAddonName('');
    setIsAddAddonOpen(false);
    showAlert(`Addon "${addonName}" successfully added to ${item.name}!`);
  };

  const handleRemoveAddon = (itemId: string, addonName: string) => {
    const item = menuItems.find(m => m.id === itemId);
    if (!item) return;

    const updatedItem = {
      ...item,
      addons: item.addons.filter(a => a.name !== addonName)
    };

    updateMenuItem(updatedItem);
    showAlert(`Removed addon from ${item.name}`);
  };

  // ----------------------------------------------------
  // 3. VARIANTS STATE
  // ----------------------------------------------------
  const [isAddVariantOpen, setIsAddVariantOpen] = useState(false);
  const [variantTargetItemId, setVariantTargetItemId] = useState(menuItems[0]?.id || '');
  const [variantName, setVariantName] = useState('');
  const [variantPrice, setVariantPrice] = useState(50); // Extra charge

  const handleAddVariantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item = menuItems.find(m => m.id === variantTargetItemId);
    if (!item) return;

    const updatedItem = {
      ...item,
      variants: [...item.variants, { name: variantName, price: variantPrice }]
    };

    updateMenuItem(updatedItem);
    setVariantName('');
    setIsAddVariantOpen(false);
    showAlert(`Variant "${variantName}" added to ${item.name}!`);
  };

  const handleRemoveVariant = (itemId: string, variantName: string) => {
    const item = menuItems.find(m => m.id === itemId);
    if (!item) return;

    const updatedItem = {
      ...item,
      variants: item.variants.filter(v => v.name !== variantName)
    };

    updateMenuItem(updatedItem);
    showAlert(`Removed variant from ${item.name}`);
  };

  // ----------------------------------------------------
  // PATH ROUTING DETERMINATION
  // ----------------------------------------------------
  const isAddonsView = pathname.includes('/admin/menu/addons');
  const isCategoriesView = pathname.includes('/admin/menu/categories');
  const isVariantsView = pathname.includes('/admin/menu/variants');

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-blue-600 text-white px-6 py-3 rounded-full shadow-2xl border border-blue-500 font-semibold text-sm">
          {alertMsg}
        </div>
      )}

      {/* ----------------------------------------------------
          A. PRODUCTS & SKUS VIEW
         ---------------------------------------------------- */}
      {!isAddonsView && !isCategoriesView && !isVariantsView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Product Catalog &amp; Availability</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Manage store products, SKUs, variant pricing, and live stock availability</p>
              </div>
            </div>
            {canManageCatalog && (
              <button 
                onClick={() => setIsAddMenuOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4" /> Add Product SKU
              </button>
            )}
          </div>

          {isAddMenuOpen && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-lg animate-scale-up">
              <form onSubmit={handleAddMenuSubmit} className="space-y-4">
                <p className="text-xs font-mono text-blue-500 uppercase font-bold">New Product Specs</p>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <input 
                    type="text" 
                    required
                    placeholder="Product Name"
                    value={newMenuName}
                    onChange={(e) => setNewMenuName(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                  />
                  <input 
                    type="number" 
                    required
                    placeholder="Selling Price (₹)"
                    value={newMenuPrice}
                    onChange={(e) => setNewMenuPrice(parseInt(e.target.value) || 150)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <select 
                    value={newMenuCategory} 
                    onChange={(e) => setNewMenuCategory(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="SKU / Barcode (e.g. SKU-104)"
                    value={newMenuSku}
                    onChange={(e) => setNewMenuSku(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none font-mono"
                  />
                </div>
                <textarea 
                  placeholder="Short product description & highlights..."
                  value={newMenuDescription}
                  onChange={(e) => setNewMenuDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                />
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setIsAddMenuOpen(false)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold cursor-pointer text-white">Add Product</button>
                </div>
              </form>
            </div>
          )}

          {editingMenuItem && (
            <div className="bg-white border border-blue-500/50 p-6 rounded-2xl max-w-lg animate-scale-up my-4 shadow-2xl">
              <form onSubmit={handleEditMenuSubmit} className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <p className="text-xs font-mono text-blue-500 uppercase font-bold flex items-center gap-1.5">
                    <Edit className="w-4 h-4" /> Edit Product Specs (ID: {editingMenuItem.id})
                  </p>
                  <button 
                    type="button" 
                    onClick={() => setEditingMenuItem(null)} 
                    className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 mb-1">Product Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Product Name"
                      value={editMenuName}
                      onChange={(e) => setEditMenuName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 mb-1">Price (₹)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="Price (₹)"
                      value={editMenuPrice}
                      onChange={(e) => setEditMenuPrice(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-slate-900">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 mb-1">Category</label>
                    <select 
                      value={editMenuCategory} 
                      onChange={(e) => setEditMenuCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl cursor-pointer focus:outline-none focus:border-blue-500 text-slate-900"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-500 mb-1">SKU / Barcode</label>
                    <input
                      type="text"
                      placeholder="SKU-101"
                      value={editMenuSku}
                      onChange={(e) => setEditMenuSku(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 mb-1">Image URL</label>
                  <input 
                    type="text" 
                    placeholder="https://images.unsplash.com/..."
                    value={editMenuImage}
                    onChange={(e) => setEditMenuImage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 mb-1">Description</label>
                  <textarea 
                    placeholder="Product specifications and description..."
                    value={editMenuDescription}
                    onChange={(e) => setEditMenuDescription(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                  />
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button 
                    type="button" 
                    onClick={() => setEditingMenuItem(null)} 
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs cursor-pointer text-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-bold cursor-pointer text-white flex items-center gap-1 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" /> Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Product Details</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">SKU / Code</th>
                    <th className="p-4">Selling Price</th>
                    <th className="p-4 text-center">In Stock Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {menuItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4 flex items-center gap-3">
                        <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                        <div>
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[10px] text-slate-500">ID: {item.id}</p>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-500">{item.category}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700">
                          {item.itemCode || `SKU-${item.id}`}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-bold text-slate-900">₹{item.price}</td>
                      <td className="p-4 text-center">
                        <button 
                          disabled={!canManageCatalog}
                          onClick={() => {
                            if (!canManageCatalog) return;
                            updateMenuItemStatus(item.id, !item.isAvailable);
                            showAlert(`${item.name} stock status toggled!`);
                          }}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${canManageCatalog ? 'cursor-pointer' : 'opacity-80 cursor-default'} ${item.isAvailable ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-500/25' : 'bg-red-500/15 text-red-500 border border-red-500/30 hover:bg-red-500/25'}`}
                        >
                          {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="p-4 text-center">
                        {canManageCatalog ? (
                          <div className="flex items-center justify-center gap-2">
                            <button 
                              onClick={() => startEditMenuItem(item)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-blue-600/20 hover:text-blue-600 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-all border border-slate-200"
                              title="Edit Product Specs"
                            >
                              <Edit className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button 
                              onClick={() => handleDeleteMenuItem(item)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-red-600/20 text-red-600 hover:text-red-600 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-all border border-slate-200"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400">Read Only</span>
                        )}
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
          B. BUNDLES & ADD-ONS VIEW
         ---------------------------------------------------- */}
      {isAddonsView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Product Bundles &amp; Add-ons</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Configure optional accessories, gift wrapping, extended warranties, and bundle extras</p>
              </div>
            </div>
            <button 
              onClick={() => {
                if (menuItems.length > 0) setAddonTargetItemId(menuItems[0].id);
                setIsAddAddonOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" /> Add Product Add-on
            </button>
          </div>

          {isAddAddonOpen && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-lg animate-scale-up">
              <form onSubmit={handleAddAddonSubmit} className="space-y-4">
                <p className="text-xs font-mono text-blue-500 uppercase font-bold">New Addon Option</p>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Target Product</label>
                  <select 
                    value={addonTargetItemId} 
                    onChange={(e) => setAddonTargetItemId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900 cursor-pointer"
                  >
                    {menuItems.map(m => (
                      <option key={m.id} value={m.id}>{m.name} (₹{m.price})</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Addon Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Gift Wrap, 1-Year Warranty"
                      value={addonName}
                      onChange={(e) => setAddonName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Extra Cost (₹)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="Cost"
                      value={addonPrice}
                      onChange={(e) => setAddonPrice(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setIsAddAddonOpen(false)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold cursor-pointer text-white">Save Addon</button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase">Configured Addons Database</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Product Source</th>
                    <th className="p-4">Add-on Item</th>
                    <th className="p-4">Add-on Charge</th>
                    <th className="p-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {menuItems.flatMap(item => 
                    item.addons.map(addon => ({
                      itemId: item.id,
                      itemName: item.name,
                      addonName: addon.name,
                      addonPrice: addon.price
                    }))
                  ).map((entry, idx) => (
                    <tr key={idx} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4 font-bold text-slate-900">{entry.itemName}</td>
                      <td className="p-4 text-slate-700 font-mono">{entry.addonName}</td>
                      <td className="p-4 font-mono text-blue-500 font-bold">+₹{entry.addonPrice}</td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleRemoveAddon(entry.itemId, entry.addonName)}
                          className="px-2 py-1 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded text-[10px] transition-all font-mono font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {menuItems.every(m => m.addons.length === 0) && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 font-mono">
                        No custom add-ons configured yet. Click &ldquo;Add Custom Addon&rdquo; above to link options!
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
          C. PRODUCT CATEGORIES VIEW
         ---------------------------------------------------- */}
      {isCategoriesView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <ListFilter className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Product Categories Manager</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Manage retail product categories stored directly in StoreDB</p>
              </div>
            </div>
            <button 
              onClick={() => setIsAddCategoryOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>

          {isAddCategoryOpen && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-lg animate-scale-up">
              <form onSubmit={handleAddCategorySubmit} className="space-y-4">
                <p className="text-xs font-mono text-blue-500 uppercase font-bold">New Category Specs</p>
                <div className="space-y-2">
                  <input 
                    type="text" 
                    required
                    placeholder="Category Name (e.g., Electronics, Apparel, Groceries)"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                  />
                  <input 
                    type="text" 
                    placeholder="Short Category Description (optional)"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                  />
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setIsAddCategoryOpen(false)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold cursor-pointer text-white">Save to Database</button>
                </div>
              </form>
            </div>
          )}

          {editingCatId !== null && (
            <div className="bg-white border border-blue-500/50 p-6 rounded-2xl max-w-lg animate-scale-up shadow-xl">
              <form onSubmit={handleEditCategorySubmit} className="space-y-4">
                <p className="text-xs font-mono text-blue-600 uppercase font-bold flex items-center gap-1.5">
                  <Edit className="w-3.5 h-3.5" /> Edit Category Specs
                </p>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-500 font-mono">Category Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Category Name"
                      value={editCatName}
                      onChange={(e) => setEditCatName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-mono">Description</label>
                    <input 
                      type="text" 
                      placeholder="Category Description"
                      value={editCatDesc}
                      onChange={(e) => setEditCatDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setEditingCatId(null)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700 hover:bg-slate-200">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold cursor-pointer text-white hover:bg-blue-500">Update Database</button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categories.map((catObj, idx) => {
              const catName = typeof catObj === 'string' ? catObj : catObj.name;
              const catId = typeof catObj === 'string' ? catObj : catObj.id;
              const matchedItems = menuItems.filter(m => m.category.toLowerCase() === catName.toLowerCase());
              const inStockCount = matchedItems.filter(m => m.isAvailable).length;
              const avgPrice = matchedItems.length > 0 
                ? Math.round(matchedItems.reduce((acc, current) => acc + current.price, 0) / matchedItems.length) 
                : 0;
              const tones = [
                { top: 'border-t-[#2563EB]', sq: 'sq-blue' },
                { top: 'border-t-[#10B981]', sq: 'sq-emerald' },
                { top: 'border-t-[#F59E0B]', sq: 'sq-amber' },
                { top: 'border-t-[#6366F1]', sq: 'sq-indigo' },
                { top: 'border-t-[#06B6D4]', sq: 'sq-cyan' },
              ];
              const tone = tones[idx % tones.length];

              return (
                <div
                  key={catId}
                  className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 flex flex-col justify-between shadow-[0_8px_24px_-14px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-18px_rgba(15,23,42,0.25)] transition-all"
                >
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-start gap-2">
                      <span className={`wts-sq wts-sq-lg ${tone.sq}`}>
                        <Layers className="w-5 h-5" />
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-[#DBEAFE] border border-[#BFDBFE] text-[#1D4ED8]">
                        Database Live
                      </span>
                    </div>
                    <div>
                      <h3 className="text-[1.05rem] font-extrabold text-[#0F172A] leading-snug">{catName}</h3>
                      {typeof catObj !== 'string' && catObj.description && (
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">{catObj.description}</p>
                      )}
                      <p className="text-[11px] font-semibold text-slate-500 mt-2.5">
                        {matchedItems.length} Total SKUs &bull; <span className="text-emerald-600">{inStockCount} In Stock</span>
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                    <span>Average Rate: <strong className="text-[#0F172A] font-extrabold">₹{avgPrice}</strong></span>
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => startEditCategory(catObj)}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-[#2563EB] text-[#1D4ED8] hover:text-white border border-blue-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button 
                        onClick={async () => {
                          const ok = window.BookFlowAlert
                            ? await window.BookFlowAlert.confirm('Delete Category?', `Are you sure you want to delete "${catName}"?`, 'Yes, Delete')
                            : confirm(`Are you sure you want to delete "${catName}"?`);
                          if (ok) {
                            deleteCategory(catId);
                            showAlert(`Deleted category "${catName}"`);
                          }
                        }}
                        className="px-2.5 py-1 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ----------------------------------------------------
          D. SIZE / PACK VARIANTS VIEW
         ---------------------------------------------------- */}
      {isVariantsView && (
        <>
          <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">Product Size, Color &amp; Pack Variants</h2>
                <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">Configure size, color, or pack variants (e.g., Small, Large, Pack of 6) with incremental pricing</p>
              </div>
            </div>
            <button 
              onClick={() => {
                if (menuItems.length > 0) setVariantTargetItemId(menuItems[0].id);
                setIsAddVariantOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" /> Add Product Variant
            </button>
          </div>

          {isAddVariantOpen && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-lg animate-scale-up">
              <form onSubmit={handleAddVariantSubmit} className="space-y-4">
                <p className="text-xs font-mono text-blue-500 uppercase font-bold">New Pricing Variant</p>
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Target Product</label>
                  <select 
                    value={variantTargetItemId} 
                    onChange={(e) => setVariantTargetItemId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900 cursor-pointer"
                  >
                    {menuItems.map(m => (
                      <option key={m.id} value={m.id}>{m.name} (Base: ₹{m.price})</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Variant Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g., Medium, Pack of 3, 500g"
                      value={variantName}
                      onChange={(e) => setVariantName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-500 uppercase">Extra Surcharge (₹)</label>
                    <input 
                      type="number" 
                      required
                      placeholder="e.g., 80, 150"
                      value={variantPrice}
                      onChange={(e) => setVariantPrice(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none text-slate-900"
                    />
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button type="button" onClick={() => setIsAddVariantOpen(false)} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs cursor-pointer text-slate-700">Cancel</button>
                  <button type="submit" className="px-4 py-1.5 bg-blue-600 rounded-lg text-xs font-bold cursor-pointer text-white">Save Variant</button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <span className="text-xs font-mono font-bold text-slate-500 uppercase">Custom Pricing Variants Database</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-500">
                    <th className="w-16 text-center">Sr. No</th>
                    <th className="p-4">Product Source</th>
                    <th className="p-4">Variant Name</th>
                    <th className="p-4">Incremental Cost</th>
                    <th className="p-4">Effective Price</th>
                    <th className="p-4 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {menuItems.flatMap(item => 
                    item.variants.map(variant => ({
                      itemId: item.id,
                      itemName: item.name,
                      basePrice: item.price,
                      variantName: variant.name,
                      variantPrice: variant.price
                    }))
                  ).map((entry, idx) => (
                    <tr key={idx} className="hover:bg-slate-100 transition-all">
                      <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                      <td className="p-4 font-bold text-slate-900">{entry.itemName}</td>
                      <td className="p-4 text-slate-700 font-mono">{entry.variantName}</td>
                      <td className="p-4 font-mono text-blue-500 font-bold">+₹{entry.variantPrice}</td>
                      <td className="p-4 font-mono text-emerald-500 font-bold">₹{entry.basePrice + entry.variantPrice}</td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleRemoveVariant(entry.itemId, entry.variantName)}
                          className="px-2 py-1 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded text-[10px] transition-all font-mono font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {menuItems.every(m => m.variants.length === 0) && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500 font-mono">
                        No custom portion variants configured yet. Click &ldquo;Add Item Variant&rdquo; above to setup portion tiers!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

    </div>
  );
}
