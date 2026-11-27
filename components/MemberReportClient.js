'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import RadarChart from '@/components/RadarChart';
import EvaluationModal from '@/components/EvaluationModal';
import { getClientMemberById } from '@/lib/clientData';
import { 
  ArrowLeft, 
  Printer, 
  Star, 
  Crown, 
  Users, 
  UserCheck, 
  CheckCircle2, 
  Calendar, 
  MessageSquareQuote
} from 'lucide-react';

export default function MemberReportClient({ memberId }) {
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const fetchMember = async () => {
    try {
      setLoading(true);
      // Try API first
      try {
        const res = await fetch(`/api/members/${memberId}`);
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            setMember(json.data);
            return;
          }
        }
      } catch (e) {
        // Fallback to client data
      }

      // Client data fallback
      const data = getClientMemberById(memberId);
      setMember(data);
    } catch (err) {
      console.error('Error fetching member:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (memberId) {
      fetchMember();
    }

    const handleUpdate = () => {
      fetchMember();
    };

    window.addEventListener('dkm_evaluation_updated', handleUpdate);
    return () => {
      window.removeEventListener('dkm_evaluation_updated', handleUpdate);
    };
  }, [memberId]);

  if (loading) {
    return (
      <div className="min-h-screen py-24 text-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-semibold text-slate-500">Memuat rapor kinerja anggota...</p>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen py-24 text-center max-w-md mx-auto">
        <h2 className="text-lg font-bold text-slate-800">Anggota tidak ditemukan</h2>
        <Link href="/" className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold">
          Kembali ke Direktori
        </Link>
      </div>
    );
  }

  const stats = member.stats || {};
  const isEvaluated = stats.evaluated;
  const reviews = stats.reviews || [];

  const handleSuccess = () => {
    setToastMessage('Alhamdulillah! Penilaian 360° berhasil ditambahkan.');
    fetchMember();
    setTimeout(() => setToastMessage(''), 4500);
  };

  return (
    <div className="min-h-screen pb-24">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 no-print">
          <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Action Nav (Hidden in Print) */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 flex items-center justify-between no-print">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800 bg-white px-4 py-2 rounded-xl border border-blue-100 shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Direktori</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm shadow-blue-500/20 active:scale-95 transition"
          >
            <Star className="w-4 h-4" />
            <span>Tambah Penilaian 360°</span>
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 shadow-sm transition"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Cetak Rapor PDF</span>
          </button>
        </div>
      </div>

      {/* Main Report Card Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <div className="bg-white rounded-3xl border border-blue-100 shadow-xl overflow-hidden print-page">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 text-white p-6 sm:p-8 relative">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              
              <div className="w-28 h-28 rounded-2xl overflow-hidden bg-white/20 border-4 border-white/40 shadow-xl shrink-0">
                <img
                  src={member.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`}
                  alt={member.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`;
                  }}
                />
              </div>

              <div className="text-center sm:text-left flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-3 py-0.5 rounded-full border border-white/20">
                    {member.division}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-400/30 text-emerald-100 px-3 py-0.5 rounded-full border border-emerald-300/30">
                    Kabinet Naeema 2026/2027
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {member.name}
                </h1>
                <p className="text-sm text-blue-100 font-medium mt-1">
                  {member.role}
                </p>

                {member.instagram && (
                  <p className="text-xs text-blue-200 mt-2">
                    Instagram: @{member.instagram.trim()}
                  </p>
                )}
              </div>

              {/* 360 Final Score Gauge */}
              <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-5 text-center min-w-[160px] shadow-lg">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-100 block">
                  Skor Akhir 360°
                </span>
                <div className="text-4xl font-black text-white mt-1 leading-none">
                  {isEvaluated ? stats.overallScore : '-'}
                </div>
                <span className="text-[11px] font-bold text-blue-100 block mt-1">
                  dari 100
                </span>
                <div className="mt-2 inline-block px-3 py-1 rounded-full text-xs font-black bg-white text-blue-800 shadow-sm">
                  {stats.predicate?.grade || '-'} • {(stats.predicate?.label || '').split(' ')[0]}
                </div>
              </div>

            </div>
          </div>

          {/* Sub Header 360 Breakdown Indicators */}
          <div className="bg-slate-50 border-b border-slate-100 px-6 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-6">
              <span className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <span>Pimpinan (50%): <strong>{stats.leaderScore !== null ? `${stats.leaderScore} / 100` : 'Belum diisi'}</strong></span>
              </span>
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span>Peer-Review (35%): <strong>{stats.peerScore !== null ? `${stats.peerScore} / 100` : 'Belum diisi'}</strong></span>
              </span>
              <span className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-500" />
                <span>Self-Review (15%): <strong>{stats.selfScore !== null ? `${stats.selfScore} / 100` : 'Belum diisi'}</strong></span>
              </span>
            </div>

            <div className="text-slate-400">
              Total <strong>{stats.count || 0}</strong> Ulasan Masuk
            </div>
          </div>

          {/* Report Body */}
          <div className="p-6 sm:p-8 space-y-10">
            
            {/* Section 1: Radar Analysis */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Analisis 5 Pilar Kompetensi & Kinerja
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pemetaan performa berdasarkan rubrik penilaian DKM Paramadina
                  </p>
                </div>
              </div>

              {isEvaluated ? (
                <div className="bg-slate-50/70 p-6 rounded-3xl border border-slate-200/80">
                  <RadarChart criteria={stats.criteriaBreakdown} size={320} />
                </div>
              ) : (
                <div className="bg-slate-50 p-8 rounded-3xl border border-dashed border-slate-200 text-center">
                  <p className="text-sm text-slate-500 font-medium">
                    Belum ada ulasan untuk anggota ini.
                  </p>
                  <button
                    onClick={() => setModalOpen(true)}
                    className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
                  >
                    Beri Ulasan Pertama
                  </button>
                </div>
              )}
            </div>

            {/* Section 2: Qualitative Feedback & Remarks */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquareQuote className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Riwayat Evaluasi Kualitatif & Masukan 360°
                </h2>
              </div>

              {reviews.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-50 text-slate-400 text-center text-xs">
                  Belum ada catatan evaluasi kualitatif.
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-blue-200 shadow-sm transition space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-2">
                          {rev.evaluatorType === 'LEADER' && (
                            <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              <Crown className="w-3 h-3 text-amber-500" />
                              Pimpinan
                            </span>
                          )}
                          {rev.evaluatorType === 'PEER' && (
                            <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                              <Users className="w-3 h-3 text-blue-500" />
                              Rekan Sejawat (Peer)
                            </span>
                          )}
                          {rev.evaluatorType === 'SELF' && (
                            <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <UserCheck className="w-3 h-3 text-emerald-500" />
                              Self-Review
                            </span>
                          )}

                          <span className="text-xs font-bold text-slate-800">
                            {rev.evaluatorName}
                          </span>
                          <span className="text-xs text-slate-400">
                            ({rev.evaluatorRole})
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">
                            Skor: {rev.weightedScore} / 100
                          </span>
                          <span className="text-[11px] text-slate-400 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(rev.createdAt).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>

                      {rev.qualitative?.strengths && (
                        <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 text-xs">
                          <span className="font-bold text-emerald-800 block mb-1">
                            ✨ Kelebihan & Kontribusi Terbaik:
                          </span>
                          <p className="text-slate-700 italic">
                            &quot;{rev.qualitative.strengths}&quot;
                          </p>
                        </div>
                      )}

                      {rev.qualitative?.improvements && (
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100 text-xs">
                          <span className="font-bold text-amber-800 block mb-1">
                            🌱 Area Rekomendasi Pengembangan:
                          </span>
                          <p className="text-slate-700 italic">
                            &quot;{rev.qualitative.improvements}&quot;
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Official Sign-off for Print / Export */}
            <div className="pt-8 border-t border-slate-200 hidden print-only">
              <div className="grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <p className="text-slate-500 mb-16">Mengetahui,<br /><strong>Ketua Umum DKM Paramadina</strong></p>
                  <p className="font-bold text-slate-900 underline">Azmi Fairuz Habibi</p>
                  <p className="text-[10px] text-slate-400">Kabinet Naeema 2026/2027</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-16">Jakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br /><strong>Badan Pengawas Organisasi (BPO)</strong></p>
                  <p className="font-bold text-slate-900 underline">Muhammad Syalky</p>
                  <p className="text-[10px] text-slate-400">DKM Universitas Paramadina</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Evaluation Modal */}
      {modalOpen && (
        <EvaluationModal
          member={member}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSuccess={handleSuccess}
        />
      )}

    </div>
  );
}
