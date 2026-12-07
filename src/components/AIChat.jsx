"use client";
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, X, Volume2, VolumeX } from 'lucide-react';
import VoiceButton from './VoiceButton';
import AIStatusIndicator from './AIStatusIndicator';
import { useSpeech } from '../hooks/useSpeech';
import { api } from '../services/api';

export default function AIChat({ student, isOpen, onClose, onProfileUpdate, initialQuery }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true); // Sound enabled by default!
  const messagesEndRef = useRef(null);

  // Load chat history from backend
  useEffect(() => {
    async function loadHistory() {
      if (!student?._id) return;
      try {
        const res = await api.getConversationHistory(student._id);
        if (res && res.success && res.messages && res.messages.length > 0) {
          setMessages(res.messages);
        } else {
          setMessages([
            {
              role: 'assistant',
              content: `أهلاً بك${student?.name ? ` يا ${student.name}` : ''}! أنا المساعد الذكي للطلاب (AI Assistant)، أعمل حالياً في مرحلة تجريبية على كلية العلوم - جامعة عين شمس. يمكنك سؤالي عن نظام الساعات المعتمدة، شروط مرتبة الشرف، الـ GPA، أو أقسام الكلية.`
            }
          ]);
        }
      } catch (err) {
        console.error('[Chat History Error]:', err);
      }
    }
    loadHistory();
  }, [student?._id, student?.name]);

  // Handle auto-sending initial query when triggered from Guide Navigator
  useEffect(() => {
    if (initialQuery && isOpen && !isProcessing) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery, isOpen]);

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
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isProcessing, isOpen]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text || !text.trim() || isProcessing || !student?._id) return;

    setInputText('');
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      const res = await api.sendChatMessage(student._id, text);
      if (res && res.success) {
        const aiMsg = { role: 'assistant', content: res.reply };
        setMessages(prev => [...prev, aiMsg]);
        
        // Only speak if user explicitly enabled sound!
        if (soundEnabled) {
          speakText(res.reply);
        }
        
        // Sync profile changes to parent dashboard
        if (res.student && onProfileUpdate) {
          onProfileUpdate(res.student);
        }
      }
    } catch (err) {
      console.error('[Send Chat Error]:', err);
      const errReply = { role: 'assistant', content: 'حدث انقطاع بسيط في الاتصال، يرجى المحاولة مرة أخرى أو كتابة السؤال ✍️' };
      setMessages(prev => [...prev, errReply]);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:w-[420px] z-50 bg-white dark:bg-slate-900 rounded-3xl border border-gray-200 dark:border-sfe-blue/30 shadow-xl dark:shadow-2xl flex flex-col h-[520px] text-right overflow-hidden animate-fade-in transition-colors">
      
      {/* Header */}
      <div className="p-3.5 bg-gray-50 dark:bg-slate-900/90 border-b border-gray-200 dark:border-slate-700/80 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sfe-blue/10 dark:bg-sfe-blue/20 border border-sfe-blue/20 dark:border-sfe-blue/30 flex items-center justify-center text-sfe-blue-dark dark:text-sfe-blue">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-800 dark:text-white">المساعد الذكي للطلاب — AI Assistant</h3>
            <p className="text-[10px] text-indigo-600 dark:text-cyan-400 font-semibold">تجريبياً: كلية العلوم - جامعة عين شمس</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Sound Toggle (Mute/Unmute) */}
          <button
            onClick={() => {
              if (soundEnabled) cancelSpeech();
              setSoundEnabled(!soundEnabled);
            }}
            title={soundEnabled ? 'كتم الصوت التلقائي' : 'تشغيل الصوت التلقائي'}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              soundEnabled
                ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-600 dark:text-cyan-300'
                : 'bg-slate-200 dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-500 dark:text-gray-400'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <AIStatusIndicator
            isListening={isListening}
            isProcessing={isProcessing}
            isSpeaking={isSpeaking}
          />

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50/50 dark:bg-[#0b0f19]/70 transition-colors">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2 ${
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                msg.role === 'user'
                  ? 'bg-sfe-yellow/20 text-sfe-yellow-dark dark:text-sfe-yellow border border-sfe-yellow/30'
                  : 'bg-sfe-blue/10 dark:bg-sfe-blue/20 text-sfe-blue-dark dark:text-sfe-blue border border-sfe-blue/30'
              }`}
            >
              {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div className="space-y-1 max-w-[82%]">
              <div
                className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-sfe-blue dark:bg-sfe-blue-dark text-white rounded-tr-none'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-gray-100 border border-gray-200 dark:border-slate-700/80 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.content}
              </div>

              {/* Individual speaker button for assistant message */}
              {msg.role === 'assistant' && (
                <button
                  onClick={() => speakText(msg.content)}
                  title="استمع للرد"
                  className="inline-flex items-center gap-1 text-[10px] text-gray-400 hover:text-sfe-blue transition px-1.5 py-0.5 rounded cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>استمع</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex items-center gap-2 text-sfe-blue-dark dark:text-sfe-blue text-xs px-3 py-1.5 bg-white dark:bg-slate-800/60 rounded-xl max-w-xs border border-gray-200 dark:border-sfe-blue/20 animate-pulse shadow-sm">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>المساعد يجيبك من دليل الكلية...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts from Science Guide */}
      <div className="px-3 py-1.5 bg-gray-50 dark:bg-slate-900/60 border-t border-gray-200 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto text-[11px] transition-colors">
        {[
          'شروط مرتبة الشرف؟',
          'نسبة الغياب المسموح بيها؟',
          'ساعات التخرج كام؟',
          'أقسام الكلية المتاحة؟'
        ].map((promptText, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(promptText)}
            className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-600 dark:text-gray-300 hover:border-sfe-blue dark:hover:border-sfe-blue whitespace-nowrap transition cursor-pointer"
          >
            {promptText}
          </button>
        ))}
      </div>

      {/* Active Listening Indicator */}
      {isListening && (
        <div className="px-3 py-2 bg-gradient-to-r from-red-500/15 via-rose-500/10 to-red-500/15 border-t border-red-500/30 text-red-400 text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
            <span className="font-bold">الميكروفون يستمع... كلامك بيتكتب مباشرة في الخانة</span>
          </div>
          <button
            type="button"
            onClick={stopListening}
            className="px-2 py-0.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold transition text-[11px] cursor-pointer"
          >
            إنهاء
          </button>
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-2 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 flex items-center gap-1.5 transition-colors"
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
          placeholder="اسأل عن شروط مرتبة الشرف، الساعات، الـ GPA، أو أي قسم..."
          disabled={isProcessing}
          className="flex-1 bg-gray-100 dark:bg-slate-800/80 border border-transparent dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-sfe-blue dark:focus:border-sfe-blue transition-colors"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          className="p-2.5 rounded-xl bg-sfe-blue dark:bg-sfe-blue-dark hover:bg-blue-600 text-white disabled:opacity-40 transition cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 rotate-90" />
        </button>
      </form>

    </div>
  );
}
