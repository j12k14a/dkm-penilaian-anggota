import React from 'react';
import Link from 'next/link';
import { Heart, ShieldCheck, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-blue-100 text-slate-600 mt-20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Kolom 1: Profil Organisasi */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-base">
                DKM
              </div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">
                DKM PARAMADINA
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Dewan Kemakmuran Masjid (DKM) Universitas Paramadina adalah wadah pembinaan keislaman, intelektualitas, dan kepemimpinan berakhlak mulia bagi seluruh civitas akademika.
            </p>
            <div className="flex items-center gap-2 text-xs text-blue-600 font-semibold bg-blue-50 px-3 py-1.5 rounded-lg w-fit">
              <ShieldCheck className="w-4 h-4" />
              <span>Kabinet Naeema 2026/2027</span>
            </div>
          </div>

          {/* Kolom 2: Lokasi & Kampus */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-900 text-sm tracking-wide uppercase">
              Sekretariat & Kampus
            </h4>
            <div className="flex items-start gap-2.5 text-sm text-slate-500">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Universitas Paramadina Kampus Cipayung<br />
                Jl. Raya Mabes Hankam No. 9, RT.01/RW.02, Cilangkap, Kec. Cipayung, Kota Jakarta Timur, DKI Jakarta 13870
              </p>
            </div>
            <p className="text-xs text-slate-400">
              Juga beroperasi di Kampus Gatot Subroto & Kampus Cikarang.
            </p>
          </div>

          {/* Kolom 3: Tautan Cepat & Sistem */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-900 text-sm tracking-wide uppercase">
              Sistem Penilaian 360°
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-blue-600 transition">
                  Direktori Divisi & 56 Anggota
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="hover:text-blue-600 transition">
                  Peringkat Kinerja & Rekapitulasi Rapor
                </Link>
              </li>
              <li>
                <a
                  href="https://dkm.paramadina.ac.id"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-blue-600 transition"
                >
                  Portal Resmi dkm.paramadina.ac.id
                </a>
              </li>
            </ul>
            <div className="pt-2 text-xs text-slate-400">
              Rubrik: Kedisiplinan (20%), Eksekusi (25%), Kerjasama (20%), Inisiatif (15%), Adab & Etos Dakwah (20%).
            </div>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} DKM Universitas Paramadina. All Rights Reserved.
          </p>
          <p className="flex items-center gap-1.5">
            Dibuat dengan dedikasi untuk ukhuwah & kemakmuran masjid
          </p>
        </div>
      </div>
    </footer>
  );
}
