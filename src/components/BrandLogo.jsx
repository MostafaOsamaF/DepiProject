"use client";
import React from 'react';
import { Sparkles, GraduationCap } from 'lucide-react';

/**
 * Clean geometric brand mark for the general AI Student Assistant platform.
 * Uses an Indigo-to-Cyan palette without faculty-union or club-specific emblems.
 */
export default function BrandLogo({ size = 'md', className = '' }) {
  const sizes = {
    xs: { box: 'w-7 h-7 rounded-lg', icon: 'w-3.5 h-3.5', badge: 'w-2.5 h-2.5' },
    sm: { box: 'w-8 h-8 rounded-xl', icon: 'w-4 h-4', badge: 'w-2.5 h-2.5' },
    md: { box: 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl', icon: 'w-5 h-5', badge: 'w-3 h-3' },
    lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6', badge: 'w-3.5 h-3.5' },
    xl: { box: 'w-14 h-14 rounded-2xl', icon: 'w-7 h-7', badge: 'w-4 h-4' }
  };

  const s = sizes[size] || sizes.md;

  return (
    <div
      className={`relative ${s.box} bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 p-[1.5px] shadow-md shadow-indigo-500/20 shrink-0 ${className}`}
    >
      <div className="w-full h-full bg-slate-950 dark:bg-[#0b1220] rounded-[inherit] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 via-transparent to-cyan-400/20 pointer-events-none" />
        <GraduationCap className={`${s.icon} text-cyan-300 relative z-10`} />
        <Sparkles className={`${s.badge} text-indigo-300 absolute top-1 right-1 z-10`} />
      </div>
    </div>
  );
}
