// 5 Dimensi Penilaian & Bobot Standar
export const CRITERIA_DEFINITIONS = [
  {
    key: 'discipline',
    name: 'Kedisiplinan & Presensi',
    weight: 0.20,
    desc: 'Kehadiran tepat waktu dalam rapat, piket masjid, kajian, dan kegiatan rutin.',
    icon: 'Clock'
  },
  {
    key: 'execution',
    name: 'Eksekusi Amanah & Proker',
    weight: 0.25,
    desc: 'Kualitas hasil kerja, pemenuhan target program kerja, dan tanggung jawab amanah.',
    icon: 'CheckCircle2'
  },
  {
    key: 'teamwork',
    name: 'Kerjasama Tim & Komunikasi',
    weight: 0.20,
    desc: 'Ukhuwah, sinergi lintas divisi, keterbukaan komunikasi, dan saling mendukung.',
    icon: 'Users'
  },
  {
    key: 'initiative',
    name: 'Inisiatif & Problem Solving',
    weight: 0.15,
    desc: 'Kemampuan memberi ide solutif, proaktif bergerak tanpa menunggu komando.',
    icon: 'Lightbulb'
  },
  {
    key: 'ethics',
    name: 'Adab & Etos Dakwah Islami',
    weight: 0.20,
    desc: 'Akhlaqul karimah, keteladanan ibadah, dan komitmen menjaga marwah DKM.',
    icon: 'HeartHandshake'
  }
];

// Helper to convert 1-5 score to 0-100
export function calculateWeightedScore(scores) {
  let total = 0;
  for (const c of CRITERIA_DEFINITIONS) {
    const raw = scores[c.key] || 3;
    // Skala 1=20, 2=40, 3=60, 4=80, 5=100
    const academicScaled = raw * 20;
    total += academicScaled * c.weight;
  }
  return Math.round(total * 10) / 10;
}

export function getPredicate(score) {
  if (score >= 90) return { grade: 'A+', label: 'Mumtaz (Sangat Unggul)', color: 'text-emerald-700 bg-emerald-50 border-emerald-300' };
  if (score >= 80) return { grade: 'A', label: 'Jayyid Jiddan (Unggul)', color: 'text-blue-700 bg-blue-50 border-blue-300' };
  if (score >= 70) return { grade: 'B', label: 'Jayyid (Baik)', color: 'text-teal-700 bg-teal-50 border-teal-300' };
  if (score >= 60) return { grade: 'C', label: 'Maqbul (Cukup)', color: 'text-amber-700 bg-amber-50 border-amber-300' };
  return { grade: 'D', label: 'Perlu Bimbingan', color: 'text-rose-700 bg-rose-50 border-rose-300' };
}
