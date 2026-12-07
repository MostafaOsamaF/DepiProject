"use client";
import React from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function VoiceButton({ isListening, onStart, onStop, disabled }) {
  return (
    <button
      type="button"
      onClick={isListening ? onStop : onStart}
      disabled={disabled}
      title={isListening ? 'إيقاف الاستماع (أو اضغط إرسال)' : 'تحدث بصوتك'}
      className={`relative inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl transition-all duration-300 ${
        isListening
          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/40 ring-2 ring-red-400/50 scale-102'
          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-indigo-600 dark:text-cyan-400 border border-slate-200 dark:border-indigo-500/20'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      {isListening ? (
        <>
          <MicOff className="w-4 h-4 text-white animate-pulse" />
          {/* Animated sound bars */}
          <div className="flex items-center gap-0.5 h-4">
            <span className="w-1 bg-white rounded-full animate-[pulse_0.6s_ease-in-out_infinite] h-3"></span>
            <span className="w-1 bg-white rounded-full animate-[pulse_0.4s_ease-in-out_infinite] h-4"></span>
            <span className="w-1 bg-white rounded-full animate-[pulse_0.7s_ease-in-out_infinite] h-2"></span>
          </div>
        </>
      ) : (
        <Mic className="w-4 h-4" />
      )}

      {isListening && (
        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
        </span>
      )}
    </button>
  );
}
