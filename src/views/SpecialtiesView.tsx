import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  FileText,
  MessageSquare,
  Search,
  Stethoscope,
} from 'lucide-react';
import { CLINICAL_DIALOGUES } from '../data/dialogues';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { READING_PASSAGES } from '../data/readings';
import { SPECIALTIES } from '../data/specialties';
import { VOCABULARY_ITEMS } from '../data/vocabulary';
import { useLearningProgress } from '../context/LearningContext';
import type { ActiveSection, SpecialtyId } from '../types/medical';

interface SpecialtiesViewProps {
  onOpenModuleForSpecialty: (section: ActiveSection, specialty: SpecialtyId) => void;
}

export function SpecialtiesView({ onOpenModuleForSpecialty }: SpecialtiesViewProps) {
  const { progress } = useLearningProgress();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<SpecialtyId>('internal-medicine');

  const filteredSpecialties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SPECIALTIES;
    return SPECIALTIES.filter(
      (s) =>
        s.nameVi.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.shortDescVi.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeSpecialty =
    filteredSpecialties.find((s) => s.id === selectedId) ??
    filteredSpecialties[0] ??
    SPECIALTIES[0];

  const getCounts = (id: SpecialtyId) => {
    const vocab = VOCABULARY_ITEMS.filter((v) => v.specialty === id);
    const learnedVocab = vocab.filter((v) => Boolean(progress.srsProgress[v.id])).length;
    const dialogues = CLINICAL_DIALOGUES.filter((d) => d.specialty === id);
    const readings = READING_PASSAGES.filter((r) => r.specialty === id);
    const quizzes = QUIZ_QUESTIONS.filter((q) => q.specialty === id);
    return { vocab, learnedVocab, dialogues, readings, quizzes };
  };

  const activeCounts = getCounts(activeSpecialty.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            9 Chuyên khoa Y học (Medical Specialties)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Khám phá học liệu tiếng Anh y khoa được phân loại hệ thống theo từng chuyên khoa lâm sàng và cận lâm sàng.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm chuyên khoa..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {/* 9 Specialty Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSpecialties.map((spec) => {
          const counts = getCounts(spec.id);
          const isSelected = spec.id === activeSpecialty.id;

          return (
            <button
              key={spec.id}
              type="button"
              onClick={() => setSelectedId(spec.id)}
              className={`text-left rounded-xl border p-5 transition-colors flex flex-col justify-between gap-4 ${
                isSelected
                  ? 'border-teal-600 bg-teal-50/40'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-teal-700">{spec.nameEn}</span>
                  <span className="font-mono tabular-nums">
                    {counts.learnedVocab}/{counts.vocab.length} từ
                  </span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold text-navy-900">{spec.nameVi}</h2>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {spec.shortDescVi}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-mono tabular-nums">
                <span>{counts.vocab.length} từ vựng</span>
                <span aria-hidden="true">·</span>
                <span>{counts.dialogues.length} hội thoại</span>
                <span aria-hidden="true">·</span>
                <span>{counts.readings.length} bài đọc</span>
                <span aria-hidden="true">·</span>
                <span>{counts.quizzes.length} quiz</span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Selected Specialty Workspace */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-teal-700">
              <Stethoscope className="h-4 w-4" />
              <span>Chi tiết chuyên khoa · {activeSpecialty.nameEn}</span>
            </div>
            <h2 className="text-xl font-bold text-navy-900">{activeSpecialty.nameVi}</h2>
            <p className="text-xs text-slate-500">
              Tài liệu chuẩn: {activeSpecialty.referenceSource}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenModuleForSpecialty('vocabulary', activeSpecialty.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium hover:bg-navy-800 whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Học {activeCounts.vocab.length} từ vựng</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModuleForSpecialty('quiz', activeSpecialty.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-navy-900 text-xs font-medium hover:border-teal-600 whitespace-nowrap"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Làm Quiz chuyên khoa</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Key Focus Areas */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy-900">Trọng tâm giao tiếp & thuật ngữ</h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc pl-4">
              {activeSpecialty.keyFocusVi.map((focus, idx) => (
                <li key={idx}>{focus}</li>
              ))}
            </ul>
          </div>

          {/* Highlighted Terms Preview */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy-900">Thuật ngữ tiêu biểu</h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {activeCounts.vocab.map((v) => (
                <div key={v.id} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-navy-900">{v.term}</span>
                  <span className="text-slate-600 truncate">{v.vietnameseMeaning}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Module Links */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-navy-900">Học liệu liên quan</h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onOpenModuleForSpecialty('communication', activeSpecialty.id)}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:border-teal-600 hover:text-teal-700 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-teal-600" />
                  <span>Hội thoại lâm sàng ({activeCounts.dialogues.length})</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onOpenModuleForSpecialty('reading', activeSpecialty.id)}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:border-teal-600 hover:text-teal-700 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4 text-teal-600" />
                  <span>Bài đọc ca bệnh & xét nghiệm ({activeCounts.readings.length})</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
