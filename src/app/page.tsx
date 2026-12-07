"use client";

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import OnboardingChat from '@/components/OnboardingChat';
import Dashboard from '@/components/Dashboard';
import BrandLogo from '@/components/BrandLogo';
import { api } from '@/services/api';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'CHAT' | 'DASHBOARD'>('CHAT');
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [initialChatQuery, setInitialChatQuery] = useState<string | null>(null);

  useEffect(() => {
    async function initSession() {
      const savedStudentId = localStorage.getItem('sfe_student_id');
      if (savedStudentId) {
        try {
          const res = await api.getStudentById(savedStudentId);
          if (res && res.success && res.student) {
            setStudent(res.student);
            // Default directly to CHAT as requested by the user
            setActiveTab('CHAT');
            setLoading(false);
            return;
          }
        } catch (err: any) {
          console.warn('[Restore Session Warning]:', err.message);
          localStorage.removeItem('sfe_student_id');
        }
      }

      // Initialize a new student and enter chat directly
      try {
        const res = await api.createOrGetStudent();
        if (res && res.success && res.student) {
          setStudent(res.student);
          localStorage.setItem('sfe_student_id', res.student._id);
          setActiveTab('CHAT');
        }
      } catch (err) {
        console.error('[Auto Init Student Error]:', err);
      } finally {
        setLoading(false);
      }
    }

    initSession();
  }, []);

  const handleStudentUpdate = (updatedStudent: any) => {
    setStudent(updatedStudent);
  };

  const handleResetSession = async () => {
    localStorage.removeItem('sfe_student_id');
    setLoading(true);
    try {
      const res = await api.createOrGetStudent();
      if (res && res.success && res.student) {
        setStudent(res.student);
        localStorage.setItem('sfe_student_id', res.student._id);
        setActiveTab('CHAT');
      }
    } catch (e) {
      console.error('[Reset Session Error]:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToChatWithQuery = (queryText: string) => {
    setInitialChatQuery(queryText);
    setActiveTab('CHAT');
  };

  if (loading) {
    return (
      <div className="h-[100dvh] flex items-center justify-center bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-white transition-colors">
        <div className="text-center space-y-3">
          <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-2xl bg-indigo-500/25 blur-md animate-pulse"></div>
            <BrandLogo size="xl" className="relative z-10" />
          </div>
          <div className="font-extrabold text-sm text-indigo-600 dark:text-cyan-300 tracking-wide">AI Assistant — المساعد الذكي للطلاب</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">جاري تجهيز المنصة (النطاق التجريبي: كلية العلوم — جامعة عين شمس)...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors overflow-hidden">
      <Navbar 
        student={student} 
        activeTab={activeTab}
        onTabChange={(tab: 'CHAT' | 'DASHBOARD') => setActiveTab(tab)}
        onResetSession={handleResetSession} 
        onStudentUpdate={handleStudentUpdate} 
      />

      <main className="flex-1 overflow-hidden flex flex-col min-h-0 relative">
        {student && (
          <>
            <div className={`flex-1 min-h-0 overflow-hidden flex flex-col ${activeTab === 'CHAT' ? 'flex' : 'hidden'}`}>
              <OnboardingChat
                student={student}
                onStudentUpdate={handleStudentUpdate}
                initialQuery={initialChatQuery}
                onClearInitialQuery={() => setInitialChatQuery(null)}
                onOpenDashboard={() => setActiveTab('DASHBOARD')}
              />
            </div>

            <div className={`flex-1 overflow-y-auto ${activeTab === 'DASHBOARD' ? 'block' : 'hidden'}`}>
              <Dashboard
                student={student}
                onStudentUpdate={handleStudentUpdate}
                onSwitchToChat={handleNavigateToChatWithQuery}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
