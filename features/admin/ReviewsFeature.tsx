'use client';

import React, { useState, useEffect } from 'react';
import { useRestaurant, Review } from '@/context/RestaurantContext';
import { apiClient } from '@/lib/apiClient';
import { Star, Plus, Edit2, Trash2, RefreshCw, MessageSquare, ThumbsUp, Filter, Search, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ReviewsFeature() {
  const { reviews, addReview, updateReview, deleteReview, fetchReviewsList } = useRestaurant();

  // Local UI states
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formRating, setFormRating] = useState<number>(5);
  const [formComment, setFormComment] = useState('');
  const [formStatus, setFormStatus] = useState<string>('Approved');

  const showAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => setAlertMsg(null), 3500);
  };

  useEffect(() => {
    fetchReviewsList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchReviewsList();
    setIsRefreshing(false);
    showAlert('Reviews synchronized successfully');
  };

  // Open Add Modal
  const openAddModal = () => {
    setFormName('');
    setFormRating(5);
    setFormComment('');
    setFormStatus('Approved');
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = async (rev: Review) => {
    setSelectedReview(rev);
    setFormName(rev.name || '');
    setFormRating(rev.rating || 5);
    setFormComment(rev.comment || '');
    setFormStatus(rev.status || 'Approved');
    setIsEditModalOpen(true);

    try {
      const fetched = await apiClient.fetchReviewById(rev.id);
      if (fetched && fetched.name) {
        setFormName(fetched.name);
        setFormRating(fetched.rating || rev.rating);
        setFormComment(fetched.comment || rev.comment);
      }
    } catch (e) {
      console.warn('Fetch review by id error:', e);
    }
  };

  // Submit Add Review
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formComment.trim()) {
      showAlert('Please enter customer name and review comment');
      return;
    }

    await addReview({
      name: formName.trim(),
      rating: formRating,
      comment: formComment.trim(),
      status: formStatus
    });

    setIsAddModalOpen(false);
    showAlert('Review created successfully');
  };

  // Submit Edit Review
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReview) return;

    await updateReview(selectedReview.id, {
      name: formName.trim(),
      rating: formRating,
      comment: formComment.trim(),
      status: formStatus
    });

    setIsEditModalOpen(false);
    setSelectedReview(null);
    showAlert(`Review #${selectedReview.id} updated successfully`);
  };

  // Delete Review
  const handleDelete = async (id: string | number) => {
    if (confirm(`Are you sure you want to delete review #${id}?`)) {
      await deleteReview(id);
      showAlert(`Review #${id} deleted successfully`);
    }
  };

  // Filtered reviews
  const filteredReviews = reviews.filter(rev => {
    const matchesSearch = rev.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          rev.comment.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRating = ratingFilter === 'all' || rev.rating === ratingFilter;
    return matchesSearch && matchesRating;
  });

  // Calculate Metrics
  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1) : '5.0';
  const fiveStarCount = reviews.filter(r => r.rating === 5).length;

  return (
    <div className="space-y-6 animate-fade-in relative pb-12">
      {/* Toast Alert */}
      {alertMsg && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white text-slate-900 px-6 py-3 rounded-full shadow-2xl border border-blue-500 font-medium text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-blue-600" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* WMS Hero Banner */}
      <div className="pa-hero px-6 py-5 flex items-center justify-between gap-4 flex-wrap text-white">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-[46px] h-[46px] rounded-[14px] bg-white/16 border border-white/28 backdrop-blur-sm grid place-items-center shrink-0">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[1.4rem] font-extrabold text-white leading-tight m-0">
              Reviews &amp; Feedback Studio
            </h2>
            <p className="text-[0.87rem] text-white/85 font-medium mt-0.5 m-0">
              Manage customer feedback, ratings, and testimonials
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0D235C] hover:bg-[#EFF6FF] text-[0.83rem] font-bold shadow-[0_6px_16px_-6px_rgba(15,23,42,0.35)] cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Review</span>
          </button>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 hover:bg-white/25 border border-white/36 text-white text-[0.83rem] font-semibold cursor-pointer transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Sync Reviews</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="dms-kpi-card dms-kpi-blue p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <MessageSquare className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Total Reviews</div>
          <div className="text-white text-2xl font-extrabold mt-1.5">{totalReviews}</div>
          <div className="text-white/90 text-xs mt-1 font-medium">Customer feedback entries</div>
        </div>

        <div className="dms-kpi-card dms-kpi-amber p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <Star className="w-4 h-4 fill-white" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">Average Score</div>
          <div className="text-white text-2xl font-extrabold mt-1.5 flex items-center gap-1.5">
            {avgRating} <Star className="w-5 h-5 fill-white text-white" />
          </div>
          <div className="text-white/90 text-xs mt-1 font-medium">Overall store rating</div>
        </div>

        <div className="dms-kpi-card dms-kpi-emerald p-4.5">
          <span className="absolute top-3.5 right-3.5 w-[34px] h-[34px] rounded-[11px] bg-white/18 border border-white/28 grid place-items-center text-white">
            <ThumbsUp className="w-4 h-4" />
          </span>
          <div className="pr-10 text-white/88 text-[0.7rem] font-bold uppercase tracking-[0.04em]">5-Star Ratings</div>
          <div className="text-white text-2xl font-extrabold mt-1.5">{fiveStarCount}</div>
          <div className="text-white/90 text-xs mt-1 font-medium">Top-rated experiences</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="wms-card p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name or text..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:outline-none focus:border-blue-500 placeholder-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <span className="text-[10px] uppercase text-slate-500 font-bold flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          <button
            onClick={() => setRatingFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${ratingFilter === 'all' ? 'bg-gradient-to-br from-[#102B6B] to-[#2563EB] border-[#1D4ED8] text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-[#2563EB] hover:text-[#1D4ED8]'}`}
          >
            All Ratings
          </button>
          {[5, 4, 3, 2, 1].map(star => (
            <button
              key={star}
              onClick={() => setRatingFilter(star)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${ratingFilter === star ? 'bg-gradient-to-br from-[#102B6B] to-[#2563EB] border-[#1D4ED8] text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-[#2563EB] hover:text-[#1D4ED8]'}`}
            >
              <span>{star}</span>
              <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
            </button>
          ))}
        </div>
      </div>

      {/* Review List Table */}
      <div className="wms-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="w-16 text-center">Sr. No</th>
                <th className="p-4">ID</th>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Review Comment</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredReviews.length > 0 ? (
                filteredReviews.map((rev, idx) => (
                  <tr key={rev.id} className="hover:bg-slate-100 transition-all">
                    <td className="text-center font-semibold text-slate-500">{idx + 1}</td>
                    <td className="p-4 font-mono text-slate-500">#{rev.id}</td>
                    <td className="p-4 font-bold text-slate-900">{rev.name}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-700' : 'text-slate-700'}`}
                          />
                        ))}
                        <span className="font-mono text-xs font-bold text-amber-700 ml-1">({rev.rating})</span>
                      </div>
                    </td>
                    <td className="p-4 max-w-xs truncate text-slate-700 italic">&ldquo;{rev.comment}&rdquo;</td>
                    <td className="p-4 font-mono text-slate-500">{rev.date}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold font-mono bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        {rev.status || 'Approved'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(rev)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-all cursor-pointer border border-slate-200"
                          title="Edit Review"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(rev.id)}
                          className="p-1.5 bg-slate-100 hover:bg-red-50 text-red-600 rounded-lg transition-all cursor-pointer border border-slate-200 hover:border-red-800"
                          title="Delete Review"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 italic">
                    No reviews found matching search/filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- ADD REVIEW MODAL --- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Create New Review</h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Customer Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Sharma"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>

              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Rating Score</label>
                <div className="flex gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormRating(star)}
                      className="p-1 cursor-pointer hover:scale-110 transition-all"
                    >
                      <Star className={`w-6 h-6 ${star <= formRating ? 'fill-amber-400 text-amber-700' : 'text-slate-700'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Review Comment</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Write the customer review comment..."
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-600/20"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT REVIEW MODAL --- */}
      {isEditModalOpen && selectedReview && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Edit Review #{selectedReview.id}</h3>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Customer Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>

              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Rating Score</label>
                <div className="flex gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormRating(star)}
                      className="p-1 cursor-pointer hover:scale-110 transition-all"
                    >
                      <Star className={`w-6 h-6 ${star <= formRating ? 'fill-amber-400 text-amber-700' : 'text-slate-700'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Review Comment</label>
                <textarea
                  required
                  rows={3}
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                />
              </div>

              <div className="space-y-1 text-slate-900">
                <label className="text-[10px] font-mono uppercase text-slate-500 font-bold">Status</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-none focus:border-blue-500 text-slate-900 cursor-pointer"
                >
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending Audit</option>
                  <option value="Hidden">Hidden</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-blue-600/20"
                >
                  Update Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
