'use client';

import React, { useState, useEffect } from 'react';
import ProfileCard from '@/components/ProfileCard';
import EvaluationModal from '@/components/EvaluationModal';
import Link from 'next/link';
import { getClientMembersWithStats, getClientDashboardStats } from '@/lib/clientData';
import { 
  Users, 
  Search, 
  Sparkles, 
  Trophy, 
  CheckCircle2, 
  Clock, 
  Filter, 
  ArrowUpDown,
  BookOpen,
  Award
} from 'lucide-react';

const DIVISIONS = [
  'Semua',
  'Badan Pengawas Organisasi DKM',
  'Ketum & Waketum',
  'Secretary',
  'Finance',
  'Islamic Development & Da\'wah',
  'Public Relations',
  'Human Resource',
  'Creative',
  'Digital Technology',
  'Social Media Development',
  'Koordinator Cikarang'
];

export default function HomePage() {
  const [members, setMembers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [selectedDivision, setSelectedDivision] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'EVALUATED' | 'PENDING'
  const [sortBy, setSortBy] = useState('DEFAULT'); // 'DEFAULT' | 'SCORE_DESC' | 'SCORE_ASC' | 'NAME'

  // Modal State
  const [evaluatingMember, setEvaluatingMember] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      // Try API first
      try {
        const [membersRes, statsRes] = await Promise.all([
          fetch('/api/members'),
          fetch('/api/stats')
        ]);

        if (membersRes.ok && statsRes.ok) {
          const membersJson = await membersRes.json();
          const statsJson = await statsRes.json();

          if (membersJson.success && statsJson.success) {
            setMembers(membersJson.data);
            setStats(statsJson.data);
            return;
          }
        }
      } catch (apiErr) {
        // Fallback silently to clientData
      }

      const clientMembers = getClientMembersWithStats();
      const clientStats = getClientDashboardStats();
      setMembers(clientMembers);
      setStats(clientStats);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleUpdate = () => {
      fetchData();
    };

    window.addEventListener('dkm_evaluation_updated', handleUpdate);
    return () => {
      window.removeEventListener('dkm_evaluation_updated', handleUpdate);
    };
  }, []);

  // Filter and sort members
  const filteredMembers = members.filter(m => {
    // Division filter
    if (selectedDivision !== 'Semua' && m.division.toLowerCase() !== selectedDivision.toLowerCase()) {
      return false;
    }

    // Status filter
    if (statusFilter === 'EVALUATED' && !m.stats?.evaluated) return false;
    if (statusFilter === 'PENDING' && m.stats?.evaluated) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = m.name.toLowerCase().includes(q);
      const matchRole = m.role.toLowerCase().includes(q);
      const matchDiv = m.division.toLowerCase().includes(q);
      if (!matchName && !matchRole && !matchDiv) return false;
    }

    return true;
  }).sort((a, b) => {
    if (sortBy === 'SCORE_DESC') {
      return (b.stats?.overallScore || 0) - (a.stats?.overallScore || 0);
    }
    if (sortBy === 'SCORE_ASC') {
      return (a.stats?.overallScore || 0) - (b.stats?.overallScore || 0);
    }
    if (sortBy === 'NAME') {
      return a.name.localeCompare(b.name);
    }
    return a.id - b.id;
  });

  const handleEvaluationSuccess = () => {
    setToastMessage('Alhamdulillah! Penilaian 360° berhasil disimpan.');
    fetchData();
    setTimeout(() => setToastMessage(''), 4500);
  };

  return (
    <div className="min-h-screen pb-24">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in slide-in-from-bottom duration-200">
          <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 bg-gradient-to-b from-blue-100/60 via-blue-50/40 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          
          <div className="inline-flex items-center gap-2 bg-blue-100/80 border border-blue-200/80 px-4 py-1.5 rounded-full text-blue-700 text-xs font-bold mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>KABINET NAEEMA • DKM UNIVERSITAS PARAMADINA</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Penilaian Kinerja Anggota <span className="text-blue-600">360 Derajat</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Di balik setiap program dan syiar masjid, ada amanah yang terus dievaluasi demi meningkatkan kualitas dakwah dan ukhuwah organisasi.
          </p>

          {/* KPI Summary Banner */}
          {stats && (
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-blue-100 shadow-sm text-left">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Total Anggota
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-slate-900">{stats.totalMembers}</span>
                  <span className="text-xs font-semibold text-blue-600">56 Pengurus</span>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-blue-100 shadow-sm text-left">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Sudah Dinilai
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-emerald-600">{stats.evaluatedCount}</span>
                  <span className="text-xs font-semibold text-slate-500">/ {stats.totalMembers} ({stats.completionPercentage}%)</span>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-blue-100 shadow-sm text-left">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Rata-rata Skor DKM
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-blue-600">{stats.averageScore}</span>
                  <span className="text-xs font-bold text-blue-800">/ 100</span>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-blue-100 shadow-sm text-left">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Total Ulasan 360°
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-indigo-600">{stats.totalEvaluations}</span>
                  <span className="text-xs font-semibold text-slate-500">Evaluasi</span>
                </div>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Division Filter Tabs */}
        <div className="bg-white/90 backdrop-blur-md p-3 rounded-3xl border border-blue-100 shadow-sm mb-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {DIVISIONS.map((div) => {
              const active = selectedDivision === div;
              return (
                <button
                  key={div}
                  onClick={() => setSelectedDivision(div)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 scale-[1.02]'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-blue-50/60'
                  }`}
                >
                  {div}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama anggota atau divisi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 rounded-2xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-[10px] text-slate-400 hover:text-slate-600 absolute right-3.5 top-1/2 -translate-y-1/2 bg-slate-200 px-1.5 py-0.5 rounded-full"
              >
                Reset
              </button>
            )}
          </div>

          {/* Right Status Filter & Sorter */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            
            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-2xl border border-slate-200">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  statusFilter === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Semua ({members.length})
              </button>
              <button
                onClick={() => setStatusFilter('EVALUATED')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  statusFilter === 'EVALUATED' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sudah ({stats?.evaluatedCount || 0})
              </button>
              <button
                onClick={() => setStatusFilter('PENDING')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  statusFilter === 'PENDING' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Belum ({stats?.pendingCount || 0})
              </button>
            </div>

            {/* Sorter */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="DEFAULT">Urutan Default</option>
                <option value="SCORE_DESC">Skor Tertinggi</option>
                <option value="SCORE_ASC">Skor Terendah</option>
                <option value="NAME">Nama (A - Z)</option>
              </select>
            </div>

          </div>

        </div>

        {/* Member Directory Grid */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm font-semibold text-slate-500">Memuat data 56 anggota DKM Paramadina...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-md mx-auto my-12">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-base">Tidak ada anggota yang cocok</h3>
            <p className="text-xs text-slate-500 mt-1">
              Coba sesuaikan kata kunci pencarian atau ubah filter divisi.
            </p>
            <button
              onClick={() => {
                setSelectedDivision('Semua');
                setSearchQuery('');
                setStatusFilter('ALL');
              }}
              className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition"
            >
              Reset Semua Filter
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4 px-1">
              <span className="text-xs font-bold text-slate-500">
                Menampilkan <span className="text-slate-900 font-extrabold">{filteredMembers.length}</span> pengurus DKM
              </span>
              <span className="text-xs text-slate-400">
                Klik &quot;Beri Nilai 360°&quot; untuk input penilaian pimpinan / rekan
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredMembers.map((member) => (
                <ProfileCard
                  key={member.id}
                  member={member}
                  onOpenEvaluate={(m) => setEvaluatingMember(m)}
                />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Evaluation Modal */}
      {evaluatingMember && (
        <EvaluationModal
          member={evaluatingMember}
          isOpen={Boolean(evaluatingMember)}
          onClose={() => setEvaluatingMember(null)}
          onSuccess={handleEvaluationSuccess}
        />
      )}

    </div>
  );
}
