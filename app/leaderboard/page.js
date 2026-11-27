'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getClientDashboardStats } from '@/lib/clientData';
import { 
  Trophy, 
  Crown, 
  Award, 
  Medal, 
  Star, 
  ArrowLeft, 
  Building2, 
  Users, 
  FileText,
  BarChart3,
  TrendingUp,
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function LeaderboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await fetch(`/api/stats?t=${Date.now()}`, {
          cache: 'no-store',
          headers: { 'Pragma': 'no-cache', 'Cache-Control': 'no-cache' }
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setStats(json.data);
            return;
          }
        }
      } catch (apiErr) {
        // Fallback silently to clientData
      }

      const clientStats = getClientDashboardStats();
      setStats(clientStats);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();

    const handleUpdate = () => {
      loadStats();
    };

    window.addEventListener('dkm_evaluation_updated', handleUpdate);
    return () => {
      window.removeEventListener('dkm_evaluation_updated', handleUpdate);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen py-24 text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-semibold text-slate-500">Memuat data peringkat & statistik DKM...</p>
      </div>
    );
  }

  const topMembers = stats?.topMembers || [];
  const divisionStats = stats?.divisionStats || [];

  return (
    <div className="min-h-screen pb-24">
      
      {/* Top Banner */}
      <section className="bg-gradient-to-b from-blue-100/70 via-blue-50/40 to-transparent pt-10 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex items-center justify-between mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-white/90 px-4 py-2 rounded-full border border-blue-200/80 shadow-sm transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Direktori Anggota</span>
            </Link>

            <button
              onClick={() => loadStats(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-blue-600 bg-white/90 px-4 py-2 rounded-full border border-slate-200 shadow-sm hover:border-blue-300 transition active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
              <span>{refreshing ? 'Memperbarui...' : 'Sinkronkan Data'}</span>
            </button>
          </div>

          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-amber-100/80 border border-amber-200 px-4 py-1.5 rounded-full text-amber-800 text-xs font-bold mb-3 shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-amber-600 fill-amber-400" />
              <span>LEADERBOARD & REKAPITULASI RAPOR</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Peringkat Kinerja <span className="text-blue-600">Bintang DKM</span>
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Apresiasi bagi pengurus dengan integritas, kepemimpinan, dan dedikasi tertinggi berdasarkan evaluasi komprehensif 360 derajat.
            </p>
          </div>

        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 space-y-12">
        
        {/* Top 3 Podium (If available) */}
        {topMembers.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto items-end pt-8">
            
            {/* Rank 2 (Silver) */}
            <div className="order-2 md:order-1 bg-white p-6 rounded-3xl border border-slate-200 shadow-md flex flex-col items-center text-center relative hover:shadow-xl transition">
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center text-xs absolute -top-3 shadow border border-slate-200">
                #2
              </div>
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-slate-200 mb-3 bg-slate-50 flex items-center justify-center">
                <img
                  src={topMembers[1].avatar}
                  alt={topMembers[1].name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(topMembers[1].name)}&backgroundColor=0066ff`;
                  }}
                />
              </div>
              <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{topMembers[1].name}</h3>
              <p className="text-[11px] text-slate-500 line-clamp-1 mb-2">{topMembers[1].role}</p>
              <div className="text-xl font-black text-slate-700">{topMembers[1].stats.overallScore}</div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 mt-1">
                {topMembers[1].stats.predicate.grade} • {topMembers[1].stats.predicate.label.split(' ')[0]}
              </span>
              <Link
                href={`/member/${topMembers[1].id}`}
                className="mt-4 text-xs font-bold text-blue-600 hover:underline"
              >
                Lihat Rapor
              </Link>
            </div>

            {/* Rank 1 (Gold) */}
            <div className="order-1 md:order-2 bg-gradient-to-b from-amber-50 to-white p-7 rounded-3xl border-2 border-amber-300 shadow-xl flex flex-col items-center text-center relative scale-105 hover:shadow-2xl transition">
              <div className="w-10 h-10 rounded-full bg-amber-400 text-amber-950 font-black flex items-center justify-center text-sm absolute -top-4 shadow-md border-2 border-white">
                <Crown className="w-5 h-5 fill-current" />
              </div>
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-amber-300 mb-3 bg-white shadow-md flex items-center justify-center">
                <img
                  src={topMembers[0].avatar}
                  alt={topMembers[0].name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(topMembers[0].name)}&backgroundColor=0066ff`;
                  }}
                />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full mb-1">
                Bintang DKM Tertinggi
              </span>
              <h3 className="font-black text-slate-900 text-base line-clamp-1">{topMembers[0].name}</h3>
              <p className="text-xs text-slate-500 line-clamp-1 mb-2">{topMembers[0].role}</p>
              <div className="text-3xl font-black text-amber-600 leading-none">{topMembers[0].stats.overallScore}</div>
              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-800 mt-2 border border-amber-200">
                {topMembers[0].stats.predicate.grade} • {topMembers[0].stats.predicate.label}
              </span>
              <Link
                href={`/member/${topMembers[0].id}`}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold shadow hover:bg-blue-700 transition"
              >
                Buka Rapor Lengkap
              </Link>
            </div>

            {/* Rank 3 (Bronze) */}
            <div className="order-3 bg-white p-6 rounded-3xl border border-slate-200 shadow-md flex flex-col items-center text-center relative hover:shadow-xl transition">
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 font-extrabold flex items-center justify-center text-xs absolute -top-3 shadow border border-amber-200">
                #3
              </div>
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-100 mb-3 bg-slate-50 flex items-center justify-center">
                <img
                  src={topMembers[2].avatar}
                  alt={topMembers[2].name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(topMembers[2].name)}&backgroundColor=0066ff`;
                  }}
                />
              </div>
              <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{topMembers[2].name}</h3>
              <p className="text-[11px] text-slate-500 line-clamp-1 mb-2">{topMembers[2].role}</p>
              <div className="text-xl font-black text-amber-700">{topMembers[2].stats.overallScore}</div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 mt-1">
                {topMembers[2].stats.predicate.grade} • {topMembers[2].stats.predicate.label.split(' ')[0]}
              </span>
              <Link
                href={`/member/${topMembers[2].id}`}
                className="mt-4 text-xs font-bold text-blue-600 hover:underline"
              >
                Lihat Rapor
              </Link>
            </div>

          </div>
        )}

        {/* Division Performance Analysis */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Rata-rata Kinerja per Divisi Organisasi
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Performa agregat 11 divisi dan unit kerja DKM Paramadina (terupdate otomatis dari MySQL)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {divisionStats.map((div, idx) => (
              <div
                key={div.name}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:border-blue-200 hover:shadow-sm transition"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-400 w-5">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-sm text-slate-800">
                      {div.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-blue-600">
                      {div.averageScore > 0 ? div.averageScore : '-'}
                    </span>
                    <span className="text-[10px] text-slate-400">/ 100</span>
                  </div>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mb-2">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, Math.max(0, div.averageScore))}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <span>{div.total} Pengurus</span>
                  <span className={div.evaluated > 0 ? "text-emerald-700 font-bold" : "text-slate-400"}>
                    Dinilai: {div.evaluated} ({div.completionPercentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Table of Top Members */}
        <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">
              Daftar Lengkap Peringkat Pengurus Ter-Evaluasi
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Data akumulasi dari review pimpinan, rekan sejawat (peer), dan self-review
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Peringkat</th>
                  <th className="py-3 px-4">Pengurus</th>
                  <th className="py-3 px-4">Divisi</th>
                  <th className="py-3 px-4 text-center">Leader</th>
                  <th className="py-3 px-4 text-center">Peer</th>
                  <th className="py-3 px-4 text-center">Self</th>
                  <th className="py-3 px-4 text-center">Skor 360°</th>
                  <th className="py-3 px-4 text-center">Predikat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {topMembers.map((member, idx) => (
                  <tr key={member.id} className="hover:bg-blue-50/40 transition">
                    <td className="py-3.5 px-4 font-black text-slate-400">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}&backgroundColor=0066ff`;
                            }}
                          />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{member.name}</div>
                          <div className="text-[10px] text-slate-500">{member.role}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-semibold">
                      {member.division}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-700">
                      {member.stats.leaderScore !== null ? member.stats.leaderScore : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-700">
                      {member.stats.peerScore !== null ? member.stats.peerScore : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-700">
                      {member.stats.selfScore !== null ? member.stats.selfScore : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-black text-blue-600 text-sm">
                        {member.stats.overallScore}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${member.stats.predicate.color}`}>
                        {member.stats.predicate.grade}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/member/${member.id}`}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 transition"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Rapor</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
