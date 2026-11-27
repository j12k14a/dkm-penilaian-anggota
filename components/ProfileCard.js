'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Star, 
  Award, 
  CheckCircle, 
  Clock, 
  FileText, 
  ExternalLink,
  Users,
  Crown,
  UserCheck
} from 'lucide-react';

export default function ProfileCard({ member, onOpenEvaluate }) {
  const [imgError, setImgError] = useState(false);
  const stats = member.stats || {};
  const isEvaluated = stats.evaluated;

  const initials = member.name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="group bg-white rounded-3xl p-5 border border-blue-100/80 shadow-[0_4px_20px_-4px_rgba(0,102,255,0.06)] hover:shadow-[0_16px_32px_-8px_rgba(0,102,255,0.14)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between">
      
      {/* Top Header: Division Tag & Evaluation Score */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-bold text-blue-700 bg-blue-50/90 border border-blue-200/80 px-3 py-1 rounded-full truncate max-w-[180px]">
            {member.division}
          </span>

          {isEvaluated ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black shadow-sm">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>{stats.overallScore}</span>
              <span className="text-[10px] font-semibold text-emerald-600">({stats.predicate?.grade})</span>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-slate-400 bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full">
              Belum dinilai
            </span>
          )}
        </div>

        {/* Member Name & Role (matching DKM header layout) */}
        <div className="mb-3 text-left">
          <h3 className="text-blue-600 font-bold text-base leading-snug tracking-tight line-clamp-1 group-hover:text-blue-700 transition">
            {member.name}
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5 line-clamp-1">
            {member.role}
          </p>
        </div>

        {/* Member Photo Frame (Square Aspect matching DKM design) */}
        <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm mb-3.5 flex items-center justify-center">
          {!imgError && member.avatar ? (
            <img
              src={member.avatar}
              alt={member.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-3xl tracking-wider">
              {initials}
            </div>
          )}

          {member.is_leader && (
            <div 
              title="Pimpinan / BPH / Kadiv" 
              className="absolute top-2.5 right-2.5 bg-amber-400 text-amber-950 p-1.5 rounded-xl shadow-md border-2 border-white"
            >
              <Crown className="w-4 h-4 fill-current" />
            </div>
          )}
        </div>

        {/* Social Media Links (Instagram, TikTok, LinkedIn) */}
        <div className="flex items-center justify-center gap-3 py-1 mb-2">
          {member.instagram ? (
            <a
              href={`https://www.instagram.com/${member.instagram.trim()}`}
              target="_blank"
              rel="noreferrer"
              title={`Instagram @${member.instagram.trim()}`}
              className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center transition shadow-sm border border-blue-100"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-50 text-slate-300 flex items-center justify-center border border-slate-100">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z"/>
              </svg>
            </div>
          )}

          <div 
            title="TikTok DKM Paramadina"
            className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100"
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.1 15.68a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.24a8.16 8.16 0 0 0 3.81 1V6.69z"/>
            </svg>
          </div>

          <div 
            title="LinkedIn DKM Paramadina"
            className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100"
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9h2.76v8.37H6.46v-8.37M7.84 6.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z"/>
            </svg>
          </div>
        </div>

        {/* 360 Review Count Pill */}
        {isEvaluated && (
          <div className="my-2.5 py-1.5 px-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-around text-[10px] text-slate-600 font-medium">
            <span title="Review Pimpinan/Kadiv" className="flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-500" />
              <span>{stats.leaderCount || 0} Leader</span>
            </span>
            <span className="text-slate-300">•</span>
            <span title="Review Rekan Sejawat" className="flex items-center gap-1">
              <Users className="w-3 h-3 text-blue-500" />
              <span>{stats.peerCount || 0} Peer</span>
            </span>
            <span className="text-slate-300">•</span>
            <span title="Self-Review" className="flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-teal-500" />
              <span>{stats.selfCount || 0} Self</span>
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={() => onOpenEvaluate(member)}
          className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow-sm shadow-blue-500/20 active:scale-95 transition"
        >
          <Star className="w-3.5 h-3.5" />
          <span>Beri Nilai 360°</span>
        </button>

        <Link
          href={`/member/${member.id}`}
          className="flex items-center justify-center p-2.5 rounded-xl border border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 text-xs font-semibold transition"
          title="Lihat Rapor Lengkap"
        >
          <FileText className="w-4 h-4" />
        </Link>
      </div>

    </div>
  );
}
