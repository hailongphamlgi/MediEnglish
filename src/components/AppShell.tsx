import React, { useState } from 'react';
import {
  BookOpen,
  Bot,
  CheckSquare,
  FileText,
  LayoutDashboard,
  Menu,
  MessageSquare,
  ShieldAlert,
  Stethoscope,
  X,
} from 'lucide-react';
import { getModuleLabelVi, useLearningProgress } from '../context/LearningContext';
import type { ActiveSection } from '../types/medical';
import { SpeechToolbar } from './SpeechControls';

interface AppShellProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: ActiveSection;
  labelVi: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', labelVi: 'Tổng quan', icon: LayoutDashboard },
  { id: 'vocabulary', labelVi: 'Từ vựng Y khoa', icon: BookOpen },
  { id: 'communication', labelVi: 'Giao tiếp Lâm sàng', icon: MessageSquare },
  { id: 'reading', labelVi: 'Đọc hiểu Y khoa', icon: FileText },
  { id: 'quiz', labelVi: 'Kiểm tra Y khoa', icon: CheckSquare },
  { id: 'tutor', labelVi: 'Gia sư AI Lâm sàng', icon: Bot },
  { id: 'specialties', labelVi: '9 Chuyên khoa', icon: Stethoscope },
];

export function AppShell({ activeSection, onNavigate, children }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { progress } = useLearningProgress();

  const dailyPct = Math.min(
    100,
    Math.round((progress.todayItemsCompleted / Math.max(1, progress.dailyGoalTarget)) * 100)
  );

  const handleSelect = (section: ActiveSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        {/* Brand Block */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-teal-600 rounded-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-bold tracking-tight text-navy-900 whitespace-nowrap">
                MediEnglish
              </div>
              <div className="text-xs text-slate-500 whitespace-nowrap">
                Tiếng Anh Y khoa
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Đóng menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Điều hướng chính" className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap text-left ${
                  isActive
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-teal-300' : 'text-slate-500'
                  }`}
                />
                <span className="truncate">{item.labelVi}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Educational Safety Summary */}
      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 shrink-0 text-teal-700 mt-0.5" />
          <div className="text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-navy-900 block mb-0.5">
              Mục đích giáo dục ngôn ngữ
            </span>
            Nền tảng luyện tiếng Anh y khoa, không dùng để chẩn đoán hay chỉ định điều trị lâm sàng.
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full bg-white shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Bar (Clean 3-Zone Contract) */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 min-h-[40px] min-w-[40px]"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                MediEnglish
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-navy-900 truncate">
                {getModuleLabelVi(activeSection)}
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center">
            <SpeechToolbar />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('vocabulary')}
              className="text-xs font-medium text-navy-900 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
            >
              <span className="hidden sm:inline text-slate-500">Mục tiêu ngày:</span>
              <span className="font-mono tabular-nums font-semibold">
                {progress.todayItemsCompleted}/{progress.dailyGoalTarget}
              </span>
              <span className="text-teal-700 font-mono tabular-nums font-semibold">
                ({dailyPct}%)
              </span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        {/* Quiet Safety & Academic Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              <strong className="font-medium text-slate-700">Lưu ý an toàn y khoa:</strong>{' '}
              MediEnglish chỉ phục vụ đào tạo tiếng Anh y khoa cho nhân viên y tế. Không sử dụng để ra quyết định chẩn đoán hoặc điều trị bệnh nhân thực tế.
            </p>
            <p className="whitespace-nowrap shrink-0">
              Dữ liệu học tập lưu cục bộ · Sẵn sàng đồng bộ đám mây
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
