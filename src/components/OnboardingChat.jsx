"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Volume2, VolumeX, Copy, Check, BookOpen, ChevronLeft, ChevronUp } from 'lucide-react';
import VoiceButton from './VoiceButton';
import AIStatusIndicator from './AIStatusIndicator';
import BrandLogo from './BrandLogo';
import { useSpeech } from '../hooks/useSpeech';
import { api } from '../services/api';

const THINKING_STEPS = [
  { title: "تحليل الاستفسار", detail: "جاري البحث في قاعدة المعرفة الأكاديمية واللوائح..." },
  { title: "مطابقة الجداول والمقررات", detail: "جاري مطابقة الجداول الدراسية، الفرق، وتوزيع الشعب..." },
  { title: "صياغة الإجابة", detail: "جاري إعداد الرد المنظم والموثق بالمصادر الرسمية..." }
];

export default function OnboardingChat({ 
  student, 
  onStudentUpdate, 
  initialQuery, 
  onClearInitialQuery,
  onOpenDashboard 
}) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [profileUpdatedToast, setProfileUpdatedToast] = useState(false);
  const [visibleCount, setVisibleCount] = useState(20);
  const [thinkingStep, setThinkingStep] = useState(0);
  const messagesEndRef = useRef(null);

  // Rotate thinking status during processing
  useEffect(() => {
    if (!isProcessing) {
      setThinkingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setThinkingStep(prev => (prev + 1) % THINKING_STEPS.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [isProcessing]);

  // Load conversation history with localStorage caching
  useEffect(() => {
    async function loadHistory() {
      if (!student?._id) return;
      const cacheKey = `sfe_chat_messages_${student._id}`;
      const cached = localStorage.getItem(cacheKey);

      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            return;
          }
        } catch (e) {
          console.warn('[Chat Cache Parse Warning]:', e);
        }
      }

      // If not cached, load from server
      try {
        const res = await api.getConversationHistory(student._id);
        if (res && res.success && res.messages && res.messages.length > 0) {
          setMessages(res.messages);
          try {
            localStorage.setItem(cacheKey, JSON.stringify(res.messages));
          } catch (_) {}
          return;
        }
      } catch (e) {
        console.warn('[History Load Warning]:', e);
      }

      // Default initial welcome greeting (Clean text without filler emojis)
      const defaultGreeting = [
        {
          role: 'assistant',
          content: 'أهلاً بك، أنا المساعد الذكي للطلاب (AI Assistant). أعمل حالياً في مرحلة التشغيل التجريبي لخدمة طلاب كلية العلوم — جامعة عين شمس. يمكنك سؤالي عن المقررات، اللوائح، نظام الساعات المعتمدة، أو الجداول الدراسية.'
        }
      ];
      setMessages(defaultGreeting);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(defaultGreeting));
      } catch (_) {}
    }

    loadHistory();
  }, [student?._id]);

  // Sync state changes to localStorage cache
  useEffect(() => {
    if (student?._id && messages && messages.length > 0) {
      try {
        localStorage.setItem(`sfe_chat_messages_${student._id}`, JSON.stringify(messages));
      } catch (e) {
        console.warn('[Chat Cache Save Warning]:', e);
      }
    }
  }, [messages, student?._id]);

  // Handle incoming query from other parts of the app
  useEffect(() => {
    if (initialQuery && !isProcessing) {
      handleSendMessage(initialQuery);
      if (onClearInitialQuery) onClearInitialQuery();
    }
  }, [initialQuery]);

  const handleVoiceResult = (transcript) => {
    if (transcript && transcript.trim()) {
      setInputText(transcript.trim());
    }
  };

  const { isListening, isSpeaking, speechError, startListening, stopListening, speakText, cancelSpeech } = useSpeech({
    onResult: handleVoiceResult,
    onLiveTranscript: (liveText) => {
      if (liveText) setInputText(liveText);
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing, isListening]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text || !text.trim() || isProcessing) return;

    setInputText('');
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const res = await api.sendChatMessage(student._id, text);
      if (res && res.success) {
        const aiMsg = { role: 'assistant', content: res.reply };
        setMessages(prev => [...prev, aiMsg]);

        // Speak response if sound is enabled
        if (soundEnabled) {
          speakText(res.reply);
        }

        // Update student state if details were captured or points earned
        if (res.student && onStudentUpdate) {
          onStudentUpdate(res.student);
        }

        if (res.state && res.state.justCompleted) {
          setProfileUpdatedToast(true);
          setTimeout(() => setProfileUpdatedToast(false), 5000);
        }
      }
    } catch (err) {
      console.error('[Onboarding Chat Error]:', err);
      const errorMsg = { 
        role: 'assistant', 
        content: 'عفواً، حدث انقطاع في الاتصال بالخادم. يرجى إعادة إرسال السؤال.' 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyText = (content, index) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const quickQuestions = [
    { label: 'مرتبة الشرف', query: 'ايه شروط مرتبة الشرف في الكلية؟' },
    { label: 'الساعات المعتمدة', query: 'شرح مبسط لنظام الساعات المعتمدة وتسجيل المقررات' },
    { label: 'حساب الـ GPA', query: 'ازاي بيتحسب الـ GPA ونقاط التقدير؟' },
    { label: 'نسبة الغياب', query: 'ما هي نسبة الغياب المسموح بها وعقوبة الحرمان من الامتحان؟' },
    { label: 'أقسام الكلية', query: 'ما هي أقسام وشعب كلية العلوم والبرامج المميزة؟' },
    { label: 'الإنذار الأكاديمي', query: 'متى يحصل الطالب على إنذار أكاديمي وما هي آثاره؟' }
  ];

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto overflow-hidden">
      
      {/* Sleek Sub-Header */}
      <div className="shrink-0 px-3 sm:px-4 py-2 border-b border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-[#090d16]/60 backdrop-blur-xs flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              if (soundEnabled) cancelSpeech();
              setSoundEnabled(!soundEnabled);
            }}
            title={soundEnabled ? 'كتم الصوت التلقائي' : 'تشغيل القراءة الصوتية'}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-cyan-300 border-indigo-200 dark:border-indigo-800 shadow-2xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'الصوت مفعّل' : 'مكتوم'}</span>
          </button>

          <span className="hidden md:inline-flex text-[11px] text-slate-500 dark:text-slate-400 items-center gap-1">
            <BookOpen className="w-3 h-3 text-indigo-600 dark:text-cyan-400" />
            <span>النطاق التجريبي: كلية العلوم (جامعة عين شمس) — موثق من دليل الطالب</span>
          </span>
        </div>

        <AIStatusIndicator
          isListening={isListening}
          isProcessing={isProcessing}
          isSpeaking={isSpeaking}
        />
      </div>

      {/* Profile Updated Celebration Banner */}
      {profileUpdatedToast && (
        <div className="shrink-0 mx-3 mt-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center justify-between shadow-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-base">🎉</span>
            <span className="font-bold">تم حفظ بياناتك الأكاديمية بنجاح! يمكنك الآن متابعة التحديات والنقاط.</span>
          </div>
          {onOpenDashboard && (
            <button
              onClick={onOpenDashboard}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition cursor-pointer flex items-center gap-1 shrink-0"
            >
              <span>عرض البوابة</span>
              <ChevronLeft className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Messages Scroll Feed */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-3 space-y-3.5 min-h-0">
        {messages.length > visibleCount && (
          <div className="flex justify-center pb-2 pt-1">
            <button
              type="button"
              onClick={() => setVisibleCount(prev => prev + 20)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-cyan-300 border border-indigo-500/30 transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              <span>عرض الرسائل السابقة ({messages.length - visibleCount} رسالة سابقة)</span>
            </button>
          </div>
        )}

        {messages.slice(Math.max(0, messages.length - visibleCount)).map((msg, index) => {
          const isAssistant = msg.role === 'assistant';
          const hasCitation = isAssistant && (msg.content.includes('مادة') || msg.content.includes('ص ') || msg.content.includes('اللائحة') || msg.content.includes('جدول'));

          return (
            <div
              key={index}
              className={`flex items-start gap-2.5 sm:gap-3 ${
                isAssistant ? 'flex-row' : 'flex-row-reverse'
              }`}
            >
              {/* Avatar Icon */}
              {isAssistant ? (
                <BrandLogo size="sm" />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                  <User className="w-4 h-4" />
                </div>
              )}

              {/* Message Bubble Card */}
              <div className={`flex flex-col gap-1 max-w-[88%] sm:max-w-[80%]`}>
                
                {/* Assistant Label */}
                {isAssistant && (
                  <div className="flex items-center gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    <span className="font-bold text-indigo-700 dark:text-cyan-300">المساعد الذكي للطلاب — AI Assistant</span>
                    {hasCitation && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-indigo-700 dark:text-cyan-300 bg-indigo-500/10 px-1.5 py-0.2 rounded border border-indigo-500/20 font-semibold">
                        مرجع موثق
                      </span>
                    )}
                  </div>
                )}

                {/* Message Body */}
                <div
                  className={`px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl text-[13.5px] sm:text-[14.5px] leading-relaxed shadow-xs ${
                    isAssistant
                      ? 'bg-white dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-800 rounded-tr-sm'
                      : 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-tl-sm shadow-indigo-600/15'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                {/* Action Chips for Assistant responses */}
                {isAssistant && (
                  <div className="flex items-center gap-2 px-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => speakText(msg.content)}
                      className="text-[11px] text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-400 flex items-center gap-1 transition cursor-pointer font-medium"
                      title="استمع للإجابة صوتياً"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>استمع</span>
                    </button>

                    <span className="text-slate-300 dark:text-slate-700">•</span>

                    <button
                      type="button"
                      onClick={() => handleCopyText(msg.content, index)}
                      className="text-[11px] text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-400 flex items-center gap-1 transition cursor-pointer font-medium"
                      title="نسخ النص"
                    >
                      {copiedIndex === index ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          <span className="text-emerald-500">تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>نسخ</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Interactive AI Thinking Card */}
        {isProcessing && (
          <div className="mx-1 my-2 p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950/90 border border-indigo-500/35 text-white shadow-lg ai-glow max-w-md animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center shrink-0">
                <div className="absolute inset-0 rounded-xl bg-cyan-500/20 blur-xs animate-ping"></div>
                <BrandLogo size="md" className="relative z-10" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-extrabold text-cyan-300 tracking-wide">
                    {THINKING_STEPS[thinkingStep].title}
                  </span>
                  <span className="flex items-center gap-1">
                    {THINKING_STEPS.map((_, sIdx) => (
                      <span 
                        key={sIdx} 
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          sIdx === thinkingStep 
                            ? 'w-4 bg-cyan-400' 
                            : 'w-1.5 bg-slate-700'
                        }`} 
                      />
                    ))}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium leading-relaxed transition-all duration-300">
                  {THINKING_STEPS[thinkingStep].detail}
                </p>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Microphone Live Listening Indicator */}
      {isListening && (
        <div className="shrink-0 mx-3 mb-2 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between shadow-xs animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
            <span className="font-bold">الميكروفون يستمع لصوتك الآن... كلامك بيتكتب مباشرة</span>
          </div>
          <button
            type="button"
            onClick={stopListening}
            className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition text-[11px] cursor-pointer"
          >
            إنهاء
          </button>
        </div>
      )}

      {/* Speech Error Banner */}
      {speechError && (
        <div className="shrink-0 mx-3 mb-2 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between">
          <span>{speechError}</span>
          <button onClick={() => setInputText('')} className="font-bold underline text-[11px]">حسناً</button>
        </div>
      )}

      {/* Suggested Quick Questions Carousel */}
      <div className="shrink-0 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {quickQuestions.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(item.query)}
            disabled={isProcessing}
            className="px-2.5 py-1 rounded-full bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-500 dark:hover:border-cyan-400 hover:text-indigo-600 dark:hover:text-cyan-300 whitespace-nowrap transition cursor-pointer text-xs font-medium shadow-2xs shrink-0"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Docked Input Form */}
      <div className="shrink-0 p-3 pt-1.5 bg-white/90 dark:bg-[#090d16]/90 backdrop-blur-md border-t border-slate-200/70 dark:border-slate-800/70">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100/90 dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 focus-within:border-indigo-500/80 dark:focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-indigo-500/15 focus-within:bg-white dark:focus-within:bg-[#111b30] transition-all shadow-xs"
        >
          <VoiceButton
            isListening={isListening}
            onStart={startListening}
            onStop={stopListening}
            disabled={isProcessing}
          />

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? 'جاري الاستماع لصوتك الآن...' : 'اكتب استفسارك أو تحدث بالصوت...'}
            disabled={isProcessing}
            className="flex-1 bg-transparent border-0 px-2 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isProcessing}
            className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white disabled:opacity-30 disabled:hover:from-indigo-600 disabled:hover:to-blue-600 transition cursor-pointer shadow-xs shrink-0"
            title="إرسال"
          >
            <Send className="w-4 h-4 rotate-180" />
          </button>
        </form>
      </div>

    </div>
  );
}
