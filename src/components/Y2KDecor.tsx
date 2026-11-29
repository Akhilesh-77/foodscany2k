import React from 'react';
import { Info } from 'lucide-react';
import { SAMPLE_DATA_NOTICE } from '../data/products';

export const FoodScanLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-purple-500 to-sky-400 shadow-sm ring-1 ring-white/40">
      <svg viewBox="0 0 36 36" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M5 11V7C5 5.9 5.9 5 7 5H11" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M25 5H29C30.1 5 31 5.9 31 7V11" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M5 25V29C5 30.1 5.9 31 7 31H11" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M25 31H29C30.1 31 31 30.1 31 29V25" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="11" y="11" width="2.5" height="14" rx="1" fill="#FFFFFF" />
        <rect x="16" y="11" width="4" height="14" rx="1" fill="#FFFFFF" />
        <rect x="22.5" y="11" width="2.5" height="14" rx="1" fill="#FFFFFF" />
        <rect x="7" y="17" width="22" height="2.4" rx="1.2" fill="#F472B6" />
      </svg>
    </span>
    {!compact && (
      <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
        FOODSCAN <span className="y2k-chrome-heading">Y2K</span>
      </span>
    )}
  </span>
);

export const PixelStar: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <rect x="10" y="2" width="4" height="4" />
    <rect x="10" y="18" width="4" height="4" />
    <rect x="2" y="10" width="4" height="4" />
    <rect x="18" y="10" width="4" height="4" />
    <rect x="10" y="6" width="4" height="12" />
    <rect x="6" y="10" width="12" height="4" />
  </svg>
);

export const FoodSticker: React.FC<{
  variant: 'citrus' | 'berry' | 'matcha' | 'pretzel';
  className?: string;
}> = ({ variant, className = 'w-11 h-11' }) => {
  if (variant === 'citrus') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="16" fill="#38BDF8" />
        <circle cx="24" cy="24" r="13" fill="#E0F2FE" />
        <path d="M24 11V37M11 24H37M14.8 14.8L33.2 33.2M33.2 14.8L14.8 33.2" stroke="#38BDF8" strokeWidth="2.2" />
        <circle cx="24" cy="24" r="3" fill="#FFFFFF" />
      </svg>
    );
  }
  if (variant === 'berry') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M24 12C17 12 13 18 14 25C15 31 20 36 24 36C28 36 33 31 34 25C35 18 31 12 24 12Z" fill="#EC4899" />
        <path d="M19 13C21 9 27 9 29 13" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20" cy="21" r="1.4" fill="#FCE7F3" />
        <circle cx="27" cy="20" r="1.4" fill="#FCE7F3" />
        <circle cx="24" cy="26" r="1.4" fill="#FCE7F3" />
        <circle cx="20" cy="29" r="1.4" fill="#FCE7F3" />
        <circle cx="28" cy="29" r="1.4" fill="#FCE7F3" />
      </svg>
    );
  }
  if (variant === 'matcha') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d="M14 32C14 20 22 13 34 13C34 25 27 34 14 32Z" fill="#A78BFA" />
        <path d="M15 31L29 18" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="13" y="16" width="22" height="16" rx="6" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2" />
      <path d="M17 24H31" stroke="#EC4899" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="19" cy="20" r="1.3" fill="#7C3AED" />
      <circle cx="29" cy="20" r="1.3" fill="#7C3AED" />
    </svg>
  );
};

export const SampleDataNote: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/90 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 ${
      compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
    }`}
  >
    <Info className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400 mt-0.5" />
    <p className="leading-relaxed">{SAMPLE_DATA_NOTICE}</p>
  </div>
);
