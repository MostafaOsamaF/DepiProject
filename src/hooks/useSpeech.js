"use client";
import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Enhanced Web Speech Hook for SFE AI
 * - Truly continuous listening (auto-restarts on Chrome silence disconnects unless stopped by user)
 * - Real-time live transcript streaming (streams interim + final results as words are spoken)
 * - Zero lost words: preserves interim text
 * - Natural Arabic voice selection for TTS
 */
// Helper function to prepare coherent, natural speech chunks without bare punctuation or numbers
function prepareSpeechChunks(rawText) {
  if (!rawText) return [];

  // 1. Remove URLs, emojis, decorative symbols
  let text = rawText
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '')
    .replace(/[*#_~`>•📌🔬🧪🎓📍🏆💡⚠️⏱️🎯]/g, ' ')
    // Replace numbered lists like '1.' or '2.' so period doesn't falsely break sentence
    .replace(/(?:^|\n|\s)(\d+)\.\s+/g, ' البند $1: ')
    .replace(/[-]{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // 2. Split on major sentence delimiters (. ؟ ! \n ؛)
  const parts = text.split(/([.؟?!؛\n]+)/).filter(Boolean);
  const rawChunks = [];
  let buffer = '';

  for (let i = 0; i < parts.length; i++) {
    const s = parts[i]?.trim();
    if (!s) continue;

    if (/^[.؟?!؛\n]+$/.test(s)) {
      buffer += ' ' + s;
      if (buffer.length >= 35) {
        rawChunks.push(buffer.trim());
        buffer = '';
      }
    } else {
      if (buffer.trim()) {
        rawChunks.push(buffer.trim());
        buffer = '';
      }
      buffer = s;
    }
  }
  if (buffer.trim()) {
    rawChunks.push(buffer.trim());
  }

  // 3. Sub-split long chunks on commas if needed (< 160 chars)
  const splitChunks = [];
  for (const chunk of rawChunks) {
    if (chunk.length <= 160) {
      splitChunks.push(chunk);
    } else {
      const subParts = chunk.split(/([،,])/);
      let sub = '';
      for (const p of subParts) {
        if (!p) continue;
        if (p === '،' || p === ',') {
          sub += p;
          if (sub.length >= 40) {
            splitChunks.push(sub.trim());
            sub = '';
          }
        } else {
          if (sub.length >= 80) {
            splitChunks.push(sub.trim());
            sub = '';
          }
          sub += (sub ? ' ' : '') + p.trim();
        }
      }
      if (sub.trim()) splitChunks.push(sub.trim());
    }
  }

  // 4. Merge micro-fragments (< 25 characters) and ensure valid Arabic/alphanumeric content
  const sanitized = [];
  for (let i = 0; i < splitChunks.length; i++) {
    const c = splitChunks[i]?.trim();
    if (!c || !/[a-zA-Z\u0600-\u06FF0-9]/.test(c)) continue;

    if (c.length < 25 && sanitized.length > 0) {
      sanitized[sanitized.length - 1] += ' ' + c;
    } else {
      sanitized.push(c);
    }
  }

  return sanitized;
}

export function useSpeech({ onResult, onLiveTranscript, onError } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState(null);

  const recognitionRef = useRef(null);
  const synthRef = useRef(null);
  const isListeningRef = useRef(false);
  const userRequestedStopRef = useRef(false);
  const accumulatedTextRef = useRef('');
  const voicesRef = useRef([]);
  const speechQueueRef = useRef([]);
  const keepAliveTimerRef = useRef(null);
  const activeUtteranceRef = useRef(null);
  const watchdogTimerRef = useRef(null);

  // Load voices securely
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
      const loadVoices = () => {
        voicesRef.current = synthRef.current.getVoices();
      };
      loadVoices();
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices;
      }
    }

    return () => {
      if (watchdogTimerRef.current) clearTimeout(watchdogTimerRef.current);
      if (keepAliveTimerRef.current) clearInterval(keepAliveTimerRef.current);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Update callback refs
  const onResultRef = useRef(onResult);
  const onLiveTranscriptRef = useRef(onLiveTranscript);
  const onErrorRef = useRef(onError);

  useEffect(() => { onResultRef.current = onResult; }, [onResult]);
  useEffect(() => { onLiveTranscriptRef.current = onLiveTranscript; }, [onLiveTranscript]);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);

  // ── Initialize SpeechRecognition ──────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('متصفحك لا يدعم التعرف الصوتي المباشر. يرجى استخدام Google Chrome.');
      return;
    }

    const isMobile = typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    const recognition = new SpeechRecognition();
    recognition.continuous = !isMobile; // Mobile browsers (especially iOS WebKit) disconnect on continuous: true
    recognition.interimResults = true;
    recognition.lang = 'ar-EG';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      isListeningRef.current = true;
      setSpeechError(null);
      console.log('[Speech]: Mic active (Mobile =', isMobile, ')');
    };

    recognition.onresult = (event) => {
      let finalStr = '';
      let interimStr = '';

      for (let i = 0; i < event.results.length; i++) {
        const item = event.results[i];
        if (item.isFinal) {
          finalStr += item[0].transcript + ' ';
        } else {
          interimStr += item[0].transcript;
        }
      }

      const combinedText = (finalStr + interimStr).trim();
      accumulatedTextRef.current = combinedText;

      // Stream live text to caller in real time
      if (combinedText && onLiveTranscriptRef.current) {
        onLiveTranscriptRef.current(combinedText);
      }
    };

    recognition.onerror = (event) => {
      console.warn('[Speech]: Error event:', event.error);

      // Non-critical events that happen during speech pauses or aborts
      if (event.error === 'no-speech' || event.error === 'aborted') {
        return;
      }

      let errorMsg = 'تعذر التقاط الصوت، جرب مرة أخرى أو اكتب رسالتك';
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        errorMsg = 'يرجى السماح بالوصول إلى الميكروفون من إعدادات المتصفح.';
      } else if (event.error === 'network') {
        errorMsg = 'خطأ في اتصال الميكروفون، يرجى التأكد من اتصال الإنترنت.';
      }

      setSpeechError(errorMsg);
      if (onErrorRef.current) onErrorRef.current(errorMsg);
    };

    recognition.onend = () => {
      console.log('[Speech]: Recognition ended. userRequestedStop =', userRequestedStopRef.current);

      // Only auto-restart on Desktop Chrome if not explicitly stopped
      if (!isMobile && isListeningRef.current && !userRequestedStopRef.current) {
        try {
          console.log('[Speech]: Auto-reconnecting mic on desktop...');
          recognition.start();
          return;
        } catch (e) {
          console.warn('[Speech]: Auto-restart attempt:', e.message);
        }
      }

      setIsListening(false);
      isListeningRef.current = false;

      const finalText = accumulatedTextRef.current.trim();
      if (finalText && onResultRef.current) {
        onResultRef.current(finalText);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.abort();
      } catch (e) { /* ignore */ }
    };
  }, []);

  // ── Start Listening ────────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    setSpeechError(null);
    userRequestedStopRef.current = false;
    accumulatedTextRef.current = '';

    // Cancel any active AI speech
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }

    if (!recognitionRef.current) {
      setSpeechError('متصفحك لا يدعم التعرف الصوتي. يرجى فتح الموقع في Google Chrome.');
      return;
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('[Speech Start Warning]:', err.message);
      if (err.name === 'InvalidStateError') {
        try {
          recognitionRef.current.stop();
          setTimeout(() => {
            try { recognitionRef.current.start(); } catch (e2) { /* ignore */ }
          }, 200);
        } catch (e) { /* ignore */ }
      }
    }
  }, []);

  // ── Stop Listening Manually ────────────────────────────────────────────────
  const stopListening = useCallback(() => {
    userRequestedStopRef.current = true;
    setIsListening(false);
    isListeningRef.current = false;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) { /* ignore */ }
    }

    const finalText = accumulatedTextRef.current.trim();
    if (finalText && onResultRef.current) {
      onResultRef.current(finalText);
    }
  }, []);

  // ── Text-to-Speech (Arabic - Natural Voice Selection & Continuous Chunked Speech) ──
  const cancelSpeech = useCallback(() => {
    speechQueueRef.current = [];
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined') {
      window.__sfeActiveUtterance = null;
    }
    if (watchdogTimerRef.current) {
      clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
    if (keepAliveTimerRef.current) {
      clearInterval(keepAliveTimerRef.current);
      keepAliveTimerRef.current = null;
    }
    if (synthRef.current) {
      try {
        synthRef.current.cancel();
      } catch (e) { /* ignore */ }
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback((text) => {
    if (!synthRef.current || !text) return;

    // Reset previous speech cleanly
    cancelSpeech();

    const chunks = prepareSpeechChunks(text);
    if (chunks.length === 0) return;

    // Mobile check
    const isMobile = typeof navigator !== 'undefined' && 
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // Resume synth if paused
    try {
      if (synthRef.current.paused) {
        synthRef.current.resume();
      }
    } catch (e) { /* ignore */ }

    // Find best Arabic voice
    const voices = voicesRef.current.length > 0 ? voicesRef.current : synthRef.current.getVoices();
    const arabicVoices = voices.filter(v => v.lang.startsWith('ar') || v.lang.includes('ar'));

    const bestVoice = arabicVoices.find(v => 
      v.name.includes('Natural') || 
      v.name.includes('Online') || 
      v.name.includes('Google') || 
      v.name.includes('Maged') ||
      v.name.includes('Tarik') ||
      v.name.includes('Laila') ||
      v.name.includes('Salma') || 
      v.name.includes('Shakir') || 
      v.name.includes('Naayf') ||
      v.name.includes('Tarek')
    ) || arabicVoices.find(v => !v.name.includes('Desktop')) || arabicVoices[0];

    // On iOS Safari / Apple devices, 'ar-SA' is universally supported with Siri/Maged
    const voiceLang = bestVoice ? bestVoice.lang : (isMobile ? 'ar-SA' : 'ar-EG');

    speechQueueRef.current = [...chunks];
    setIsSpeaking(true);

    const playNextChunk = () => {
      // Clear any previous watchdog
      if (watchdogTimerRef.current) {
        clearTimeout(watchdogTimerRef.current);
        watchdogTimerRef.current = null;
      }

      if (!synthRef.current || speechQueueRef.current.length === 0) {
        setIsSpeaking(false);
        activeUtteranceRef.current = null;
        if (typeof window !== 'undefined') window.__sfeActiveUtterance = null;
        return;
      }

      const chunk = speechQueueRef.current.shift();
      if (!chunk || !chunk.trim()) {
        playNextChunk();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = voiceLang;
      utterance.rate = isMobile ? 1.0 : 1.05;
      utterance.pitch = 1.0;
      if (bestVoice) {
        utterance.voice = bestVoice;
      }

      // CRITICAL FOR MOBILE: Retain hard reference to prevent garbage collection on mobile browsers!
      activeUtteranceRef.current = utterance;
      if (typeof window !== 'undefined') {
        window.__sfeActiveUtterance = utterance;
      }

      let hasEnded = false;
      const handleEnd = () => {
        if (hasEnded) return;
        hasEnded = true;
        if (watchdogTimerRef.current) {
          clearTimeout(watchdogTimerRef.current);
          watchdogTimerRef.current = null;
        }
        // Small 60ms pause gives mobile audio subsystem breathing room to cleanly flush audio buffers
        setTimeout(() => {
          playNextChunk();
        }, 60);
      };

      utterance.onend = handleEnd;
      utterance.onerror = (err) => {
        console.warn('[Speech Chunk Error]:', err?.error || err);
        handleEnd();
      };

      // Watchdog timer: acts purely as a safety net if the mobile browser freezes onend
      // Arabic TTS rate is ~12-14 chars/sec. Giving 200ms/char + 5000ms buffer provides a 3x safety margin
      const watchdogMs = Math.max(6000, chunk.length * 200 + 5000);
      watchdogTimerRef.current = setTimeout(() => {
        console.warn('[Speech Watchdog] Sentence finished but mobile browser dropped onend, advancing...');
        handleEnd();
      }, watchdogMs);

      try {
        synthRef.current.speak(utterance);
      } catch (err) {
        console.warn('[Speech Speak Error]:', err);
        handleEnd();
      }
    };

    // Start playback
    playNextChunk();
  }, [cancelSpeech]);

  return {
    isListening,
    isSpeaking,
    speechError,
    startListening,
    stopListening,
    speakText,
    cancelSpeech
  };
}
