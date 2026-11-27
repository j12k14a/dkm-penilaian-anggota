'use client';

import React, { useState } from 'react';
import { 
  X, 
  Crown, 
  Users, 
  UserCheck, 
  Star, 
  CheckCircle, 
  AlertCircle, 
  Sparkles,
  Info
} from 'lucide-react';
import { CRITERIA_DEFINITIONS, calculateWeightedScore, getPredicate } from '@/lib/criteria';
import { saveClientEvaluation } from '@/lib/clientData';

const SCORE_LABELS = {
  1: { text: 'Perlu Pembinaan', desc: 'Sering absen / amanah terbengkalai' },
  2: { text: 'Cukup', desc: 'Menjalankan amanah standar dengan pengawasan' },
  3: { text: 'Baik', desc: 'Konsisten, bertanggung jawab, dan komunikatif' },
  4: { text: 'Sangat Baik', desc: 'Melampaui ekspektasi & inisiatif tinggi' },
  5: { text: 'Istimewa / Mumtaz', desc: 'Keteladanan luar biasa bagi seluruh jamaah' },
};

export default function EvaluationModal({ member, isOpen, onClose, onSuccess }) {
  const [evaluatorType, setEvaluatorType] = useState('LEADER'); // 'LEADER' | 'PEER' | 'SELF'
  const [evaluatorName, setEvaluatorName] = useState('');
  const [evaluatorRole, setEvaluatorRole] = useState('');
  const [period, setPeriod] = useState('Tengah Periode 2026/2027');
  
  const [scores, setScores] = useState({
    discipline: 4,
    execution: 4,
    teamwork: 4,
    initiative: 4,
    ethics: 5
  });

  const [strengths, setStrengths] = useState('');
  const [improvements, setImprovements] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !member) return null;

  // Realtime calculated preview score
  const liveScore = calculateWeightedScore(scores);
  const livePredicate = getPredicate(liveScore);

  const handleScoreChange = (key, val) => {
    setScores(prev => ({ ...prev, [key]: Number(val) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      let savedData = null;
      try {
        const res = await fetch('/api/evaluations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            memberId: member.id,
            evaluatorName,
            evaluatorRole,
            evaluatorType,
            period,
            scores,
            qualitative: {
              strengths,
              improvements
            }
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            savedData = data.data;
          }
        }
      } catch (apiErr) {
        // Fallback silently to client storage on static host
      }

      // Ensure client-side storage always stores the evaluation
      if (!savedData) {
        savedData = saveClientEvaluation({
          memberId: member.id,
          evaluatorName,
          evaluatorRole,
          evaluatorType,
          period,
          scores,
          qualitative: {
            strengths,
            improvements
          }
        });
      }

      onSuccess(savedData);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan penilaian');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/20 border-2 border-white/40 shadow-inner shrink-0">
              <img
                src={member.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`}
                alt={member.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`;
                }}
              />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full border border-white/20">
                Form Penilaian 360°
              </span>
              <h2 className="text-xl font-extrabold tracking-tight mt-1">
                {member.name}
              </h2>
              <p className="text-xs text-blue-100 font-medium">
                {member.role} • {member.division}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Perspective Selector (360 Degree Role) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              1. Pilih Perspektif Penilai (360° Review)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEvaluatorType('LEADER');
                  if (!evaluatorRole) setEvaluatorRole('Pimpinan / BPH');
                }}
                className={`flex flex-col items-center text-center p-3 rounded-2xl border-2 transition ${
                  evaluatorType === 'LEADER'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                }`}
              >
                <Crown className={`w-5 h-5 mb-1 ${evaluatorType === 'LEADER' ? 'text-amber-500' : 'text-slate-400'}`} />
                <span className="text-xs font-bold">Pimpinan / Kadiv</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Bobot 50%</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEvaluatorType('PEER');
                  if (!evaluatorRole) setEvaluatorRole('Rekan Satu Divisi');
                }}
                className={`flex flex-col items-center text-center p-3 rounded-2xl border-2 transition ${
                  evaluatorType === 'PEER'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                }`}
              >
                <Users className={`w-5 h-5 mb-1 ${evaluatorType === 'PEER' ? 'text-blue-500' : 'text-slate-400'}`} />
                <span className="text-xs font-bold">Rekan Tim (Peer)</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Bobot 35%</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEvaluatorType('SELF');
                  setEvaluatorName(member.name);
                  setEvaluatorRole('Evaluasi Diri');
                }}
                className={`flex flex-col items-center text-center p-3 rounded-2xl border-2 transition ${
                  evaluatorType === 'SELF'
                    ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                }`}
              >
                <UserCheck className={`w-5 h-5 mb-1 ${evaluatorType === 'SELF' ? 'text-emerald-500' : 'text-slate-400'}`} />
                <span className="text-xs font-bold">Self-Review</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Bobot 15%</span>
              </button>
            </div>
          </div>

          {/* Evaluator Identity & Period */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Nama Penilai {evaluatorType !== 'SELF' && <span className="text-slate-400 font-normal">(Opsional)</span>}
              </label>
              <input
                type="text"
                placeholder={evaluatorType === 'SELF' ? member.name : 'Contoh: Ahmad / Anonim'}
                value={evaluatorName}
                onChange={(e) => setEvaluatorName(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Jabatan Penilai
              </label>
              <input
                type="text"
                placeholder="Contoh: Ketua Umum / Kadiv IDD"
                value={evaluatorRole}
                onChange={(e) => setEvaluatorRole(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Periode Penilaian
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Tengah Periode 2026/2027">Tengah Periode 2026/2027</option>
                <option value="Akhir Periode 2026/2027">Akhir Periode 2026/2027</option>
                <option value="Evaluasi Triwulan 1">Evaluasi Triwulan 1</option>
                <option value="Evaluasi Bulanan">Evaluasi Bulanan</option>
              </select>
            </div>
          </div>

          {/* 5 Core Assessment Criteria */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. Rubrik Penilaian 5 Pilar (Skala 1 - 5)
              </label>
              <span className="text-[11px] font-semibold text-blue-600">
                1=Perlu Pembinaan • 5=Mumtaz
              </span>
            </div>

            <div className="space-y-4">
              {CRITERIA_DEFINITIONS.map((crit) => {
                const currentVal = scores[crit.key] || 3;
                const info = SCORE_LABELS[currentVal];

                return (
                  <div key={crit.key} className="bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-blue-200 shadow-sm transition">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-800">
                          {crit.name}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                          Bobot {crit.weight * 100}%
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 font-bold text-blue-600 text-sm">
                        <span className="px-2 py-0.5 rounded-lg bg-blue-100 text-blue-800">
                          {currentVal} / 5
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          ({info.text})
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mb-3">
                      {crit.desc}
                    </p>

                    {/* Star or Slider Picker */}
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleScoreChange(crit.key, num)}
                          className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold border transition flex flex-col items-center gap-1 ${
                            currentVal === num
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/30'
                              : currentVal > num
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${currentVal >= num ? 'fill-current' : 'text-slate-300'}`} />
                          <span>{num}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Realtime Live Score Calculation Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 border border-blue-200 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-blue-900">
                  Estimasi Nilai Akhir Penilai Ini
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Dihitung dari bobot 5 pilar (skala 100)
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-black text-blue-700 leading-none">
                  {liveScore}
                </div>
                <div className="text-[10px] font-bold text-slate-600 mt-0.5">
                  dari 100
                </div>
              </div>
              <div className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold ${livePredicate.color}`}>
                {livePredicate.grade} • {livePredicate.label.split(' ')[0]}
              </div>
            </div>
          </div>

          {/* Qualitative Feedback Fields */}
          <div className="space-y-4 pt-2">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              3. Catatan Evaluasi & Umpan Balik Kualitatif
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kelebihan & Kontribusi Terbaik
              </label>
              <textarea
                rows={2}
                placeholder="Tuliskan apresiasi, kelebihan, atau amanah yang diselesaikan dengan istimewa..."
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Area Perbaikan & Harapan Pengembangan
              </label>
              <textarea
                rows={2}
                placeholder="Tuliskan saran konstruktif agar kinerja dan ukhuwah semakin meningkat..."
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 active:scale-95 transition flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Simpan Penilaian 360°</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
