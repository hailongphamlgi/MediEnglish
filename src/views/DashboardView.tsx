import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  CheckSquare,
  Clock,
  Flame,
  MessageSquare,
  Target,
  TrendingUp,
} from 'lucide-react';
import { CLINICAL_DIALOGUES } from '../data/dialogues';
import { READING_PASSAGES } from '../data/readings';
import { SPECIALTIES, SPECIALTY_MAP } from '../data/specialties';
import { VOCABULARY_ITEMS } from '../data/vocabulary';
import { getModuleLabelVi, useLearningProgress } from '../context/LearningContext';
import type { ActiveSection, SpecialtyId } from '../types/medical';

interface DashboardViewProps {
  onNavigate: (section: ActiveSection, specialtyFilter?: SpecialtyId) => void;
}

function formatRelativeTimeVi(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffMin = Math.floor(diffMs / (1000 * 60));
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} ngày trước`;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const {
    progress,
    learnedVocabCount,
    masteredVocabCount,
    dueFlashcardsCount,
    averageQuizScore,
    updateDailyGoal,
  } = useLearningProgress();

  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(progress.dailyGoalTarget));

  const dailyPct = Math.min(
    100,
    Math.round((progress.todayItemsCompleted / Math.max(1, progress.dailyGoalTarget)) * 100)
  );

  const handleSaveGoal = () => {
    const parsed = Number(goalDraft);
    if (!Number.isNaN(parsed) && parsed >= 5 && parsed <= 50) {
      updateDailyGoal(parsed);
    }
    setEditingGoal(false);
  };

  // Pick smart recommended lessons based on uncompleted items
  const nextDialogue =
    CLINICAL_DIALOGUES.find((d) => !progress.completedDialogueIds.includes(d.id)) ??
    CLINICAL_DIALOGUES[0];
  const nextReading =
    READING_PASSAGES.find((r) => !progress.completedReadingIds.includes(r.id)) ??
    READING_PASSAGES[0];

  const recommendedLessons: Array<{
    id: string;
    module: ActiveSection;
    specialtyId?: SpecialtyId;
    categoryVi: string;
    titleVi: string;
    subtitleEn: string;
    metaVi: string;
    ctaVi: string;
  }> = [
    {
      id: 'rec-srs',
      module: 'vocabulary',
      categoryVi: 'Từ vựng & Lặp lại ngắt quãng',
      titleVi: `Ôn tập ${dueFlashcardsCount} thẻ SRS đến hạn & học thêm từ mới`,
      subtitleEn: 'Spaced Repetition Medical Flashcards',
      metaVi: `Kho ${VOCABULARY_ITEMS.length.toLocaleString('vi-VN')} thuật ngữ · ${progress.favoriteVocabIds.length} từ yêu thích`,
      ctaVi: 'Mở Flashcards',
    },
    {
      id: 'rec-comm',
      module: 'communication',
      specialtyId: nextDialogue.specialty,
      categoryVi: 'Giao tiếp Lâm sàng',
      titleVi: nextDialogue.titleVi,
      subtitleEn: nextDialogue.titleEn,
      metaVi: `${SPECIALTY_MAP[nextDialogue.specialty]?.nameVi ?? ''} · ${nextDialogue.turns.length} lượt thoại`,
      ctaVi: 'Luyện hội thoại',
    },
    {
      id: 'rec-read',
      module: 'reading',
      specialtyId: nextReading.specialty,
      categoryVi: 'Đọc hiểu Y khoa',
      titleVi: nextReading.titleVi,
      subtitleEn: nextReading.titleEn,
      metaVi: `${SPECIALTY_MAP[nextReading.specialty]?.nameVi ?? ''} · ${nextReading.questions.length} câu hỏi`,
      ctaVi: 'Đọc ca bệnh',
    },
    {
      id: 'rec-tutor',
      module: 'tutor',
      categoryVi: 'Gia sư AI Đóng vai',
      titleVi: 'Thực hành hỏi bệnh sử với bệnh nhân mô phỏng',
      subtitleEn: 'Simulated Patient Consultation & Language Coaching',
      metaVi: 'Sửa ngữ pháp · Gợi ý diễn đạt tự nhiên · Chấm điểm',
      ctaVi: 'Vào phòng khám',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome & Daily Goal Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-teal-700">
              Không gian học tập tiếng Anh Y khoa chuẩn quốc tế
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy-900">
              Welcome {progress.doctorName}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Duy trì thói quen luyện thuật ngữ chuyên khoa, hội thoại bác sĩ – bệnh nhân và đọc hiểu báo cáo lâm sàng mỗi ngày.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('vocabulary')}
              className="px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <BookOpen className="h-4 w-4" />
              <span>Học từ vựng ngay</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-navy-900 text-sm font-medium hover:border-teal-600 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2"
            >
              <CheckSquare className="h-4 w-4" />
              <span>Làm bài kiểm tra</span>
            </button>
          </div>
        </div>

        {/* Daily Learning Goal Strip */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <Target className="h-4 w-4 text-teal-600" />
              <span>Mục tiêu học tập hôm nay</span>
              <span className="text-slate-400 font-normal" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-teal-700">
                {progress.todayItemsCompleted} / {progress.dailyGoalTarget} đơn vị học
              </span>
            </div>

            {editingGoal ? (
              <div className="flex items-center gap-2">
                <label htmlFor="daily-goal-input" className="text-xs text-slate-500">
                  Mục tiêu (5–50):
                </label>
                <input
                  id="daily-goal-input"
                  type="number"
                  min={5}
                  max={50}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-16 px-2 py-1 text-xs font-mono tabular-nums border border-slate-300 rounded-md focus:outline-none focus:border-teal-600"
                />
                <button
                  type="button"
                  onClick={handleSaveGoal}
                  className="px-2.5 py-1 text-xs font-medium bg-teal-600 text-white rounded-md hover:bg-teal-700"
                >
                  Lưu
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGoal(false)}
                  className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(progress.dailyGoalTarget));
                  setEditingGoal(true);
                }}
                className="text-xs font-medium text-slate-600 hover:text-navy-900 underline underline-offset-4 self-start sm:self-auto"
              >
                Điều chỉnh mục tiêu ngày
              </button>
            )}
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 rounded-full transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>
              {dailyPct >= 100
                ? 'Đã hoàn thành mục tiêu hôm nay — rất tốt!'
                : `Còn ${Math.max(0, progress.dailyGoalTarget - progress.todayItemsCompleted)} đơn vị nữa để đạt mục tiêu ngày.`}
            </span>
            <span className="font-mono tabular-nums font-medium text-slate-700">{dailyPct}%</span>
          </div>
        </div>
      </section>

      {/* 4 Key KPI Metrics */}
      <section aria-label="Chỉ số học tập" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Chuỗi ngày học liên tục</span>
            <Flame className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-navy-900">
              {progress.streakDays}
            </span>
            <span className="text-sm text-slate-600">ngày</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Duy trì đều đặn mỗi ngày để giữ chuỗi
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tổng từ vựng đã học</span>
            <BookOpen className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-navy-900">
              {learnedVocabCount}
            </span>
            <span className="text-sm text-slate-500 font-mono tabular-nums">
              / {VOCABULARY_ITEMS.length.toLocaleString('vi-VN')} từ
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums font-medium text-teal-700">
              {masteredVocabCount}
            </span>{' '}
            từ đạt mức ghi nhớ vững (SRS)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Hiệu suất bài kiểm tra</span>
            <TrendingUp className="h-4 w-4 text-navy-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-navy-900">
              {averageQuizScore}%
            </span>
            <span className="text-xs text-slate-500">trung bình</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Dựa trên{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700">
              {progress.quizAttempts.length}
            </span>{' '}
            lần làm bài gần nhất
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Hội thoại & Đọc hiểu</span>
            <CheckCircle2 className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-navy-900">
              {progress.completedDialogueIds.length + progress.completedReadingIds.length}
            </span>
            <span className="text-sm text-slate-500 font-mono tabular-nums">
              / {CLINICAL_DIALOGUES.length + READING_PASSAGES.length} bài
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Bao phủ {SPECIALTIES.length} chuyên khoa y học
          </p>
        </div>
      </section>

      {/* Main 2-Column Workspace: Recommended Lessons + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recommended Lessons (7 cols) */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Bài học đề xuất cho bạn</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tối ưu theo tiến độ ôn tập SRS và các chuyên khoa còn bỏ ngỏ
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('specialties')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              Xem 9 chuyên khoa
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recommendedLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="py-4 first:pt-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-medium text-teal-700">
                    {lesson.categoryVi}
                  </div>
                  <h3 className="text-sm font-semibold text-navy-900">
                    {lesson.titleVi}
                  </h3>
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{lesson.subtitleEn}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.metaVi}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(lesson.module, lesson.specialtyId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-navy-900 hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>{lesson.ctaVi}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Learning Activities (5 cols) */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-navy-900">Hoạt động học gần đây</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tự động ghi nhận khi bạn học từ vựng, làm quiz hoặc thực hành hội thoại
              </p>
            </div>
            <Clock className="h-4 w-4 text-slate-400 shrink-0" />
          </div>

          {progress.recentActivities.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-slate-600">Chưa có hoạt động nào được ghi nhận.</p>
              <button
                type="button"
                onClick={() => onNavigate('vocabulary')}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                Bắt đầu học từ vựng đầu tiên
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {progress.recentActivities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3.5 first:pt-4 last:pb-0 flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-navy-900">
                    {act.module === 'communication' ? (
                      <MessageSquare className="h-3.5 w-3.5" />
                    ) : act.module === 'tutor' ? (
                      <Bot className="h-3.5 w-3.5" />
                    ) : act.module === 'quiz' ? (
                      <CheckSquare className="h-3.5 w-3.5" />
                    ) : (
                      <BookOpen className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 leading-snug">
                      {act.titleVi}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{getModuleLabelVi(act.module)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{act.detailVi}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatRelativeTimeVi(act.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
