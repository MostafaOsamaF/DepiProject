"use client";
import React, { useState } from 'react';
import { Image, ThumbsUp, Sparkles, X, Award, CheckCircle2 } from 'lucide-react';

export default function AIMemeModal({ student, onClose, onStudentUpdate }) {
  const [selectedCaption, setSelectedCaption] = useState('لما أدخل الجامعة وألاقي AI Assistant بيجاوبني في ثانية! 😂');
  const [votes, setVotes] = useState(12);
  const [hasVoted, setHasVoted] = useState(false);

  const memeCaptions = [
    'لما أدخل الجامعة وألاقي AI Assistant بيجاوبني في ثانية! 😂',
    'أنا وزملائي في التجربة الأولى للـ AI Assistant بعلوم عين شمس 🚀',
    'لما المساعد الذكي يجاوب على كل تفاصيل اللائحة في ثانية! 😎',
    'أول يوم جامعة vs بعد ما عرفت الأنشطة والتحديات! 🔥'
  ];

  const handleVote = () => {
    if (!hasVoted) {
      setVotes(prev => prev + 1);
      setHasVoted(true);
      if (onStudentUpdate && student) {
        onStudentUpdate({ ...student, points: (student.points || 0) + 10 });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in text-right">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#0c1322] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-hidden space-y-5 transition-colors max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-xs">
              <Image className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">فعالية AI Meme 📸</h3>
              <p className="text-xs text-purple-600 dark:text-purple-400">حول صورتك لـ Meme وتنافس على شاشة العرض!</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Meme Display Card */}
        <div className="p-4 rounded-2xl border border-purple-200 dark:border-purple-800/60 bg-purple-50/50 dark:bg-purple-950/30 text-center space-y-3">
          <div className="relative aspect-video rounded-xl bg-slate-900 flex items-center justify-center border border-slate-800 overflow-hidden shadow-inner p-4">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />
            
            {/* Meme Content Mockup */}
            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-cyan-200 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Student Assistant Meme #42</span>
              </div>
              <p className="text-sm font-black text-cyan-300 drop-shadow-md leading-relaxed px-4">
                "{selectedCaption}"
              </p>
              <div className="text-[11px] text-gray-300">
                {student?.name || 'طالب جامعي'} • {student?.faculty || 'كلية العلوم - جامعة عين شمس'}
              </div>
            </div>
          </div>

          {/* Voting Action */}
          <div className="flex items-center justify-between px-2 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={handleVote}
                disabled={hasVoted}
                className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  hasVoted
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{hasVoted ? 'تم التصويت 👍' : 'تصويت للـ Meme'}</span>
              </button>
              <span className="text-slate-500 dark:text-slate-400 font-extrabold">{votes} أصوات</span>
            </div>

            {hasVoted && (
              <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> +10 نقاط
              </span>
            )}
          </div>
        </div>

        {/* Caption Selector */}
        <div className="space-y-2 text-xs">
          <h4 className="font-extrabold text-slate-900 dark:text-white">اختر الجملة الكوميدية للتصميم:</h4>
          <div className="space-y-1.5">
            {memeCaptions.map((cap, i) => (
              <button
                key={i}
                onClick={() => setSelectedCaption(cap)}
                className={`w-full text-right p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                  selectedCaption === cap
                    ? 'bg-purple-50 dark:bg-purple-950/60 border-purple-500 text-purple-700 dark:text-purple-300 font-bold'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                {cap}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
