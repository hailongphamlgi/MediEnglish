import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Search,
  Star,
  X,
} from 'lucide-react';
import { READING_PASSAGES } from '../data/readings';
import { SPECIALTIES, SPECIALTY_MAP } from '../data/specialties';
import { useLearningProgress } from '../context/LearningContext';
import { SpeakButton } from '../components/SpeechControls';
import { VocabIllustration } from '../components/VocabIllustration';
import { resolveVocabImageUrl } from '../utils/vocabVisuals';
import type {
  ReadingHighlightedTerm,
  ReadingType,
  SpecialtyId,
} from '../types/medical';

interface ReadingViewProps {
  initialSpecialty?: SpecialtyId | 'all';
}

const READING_TYPE_LABELS: Record<ReadingType, string> = {
  case_description: 'Mô tả ca lâm sàng',
  medical_report: 'Báo cáo y khoa',
  lab_terminology: 'Thuật ngữ xét nghiệm',
};

export function ReadingView({ initialSpecialty = 'all' }: ReadingViewProps) {
  const { progress, toggleFavoriteVocab, markReadingCompleted } = useLearningProgress();

  const [selectedType, setSelectedType] = useState<ReadingType | 'all'>('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId | 'all'>(
    initialSpecialty
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activePassageId, setActivePassageId] = useState<string>(READING_PASSAGES[0].id);
  const [selectedTerm, setSelectedTerm] = useState<ReadingHighlightedTerm | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setSelectedSpecialty(initialSpecialty);
  }, [initialSpecialty]);

  const filteredPassages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return READING_PASSAGES.filter((p) => {
      if (selectedType !== 'all' && p.type !== selectedType) return false;
      if (selectedSpecialty !== 'all' && p.specialty !== selectedSpecialty) return false;
      if (!q) return true;
      return (
        p.titleEn.toLowerCase().includes(q) ||
        p.titleVi.toLowerCase().includes(q) ||
        p.summaryVi.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedSpecialty, selectedType]);

  const activePassage =
    filteredPassages.find((p) => p.id === activePassageId) ?? filteredPassages[0];

  const renderParagraph = (paragraph: string, terms: Record<string, ReadingHighlightedTerm>) => {
    const parts = paragraph.split(/(\[\[[^\]]+\]\])/g);
    return parts.map((part, idx) => {
      const match = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
      if (!match) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }
      const [, termKey, displayText] = match;
      const termData = terms[termKey];
      if (!termData) return <React.Fragment key={idx}>{displayText}</React.Fragment>;

      const isActive = selectedTerm?.key === termKey;
      return (
        <button
          key={`${termKey}-${idx}`}
          type="button"
          onClick={() => setSelectedTerm(termData)}
          className={`inline font-semibold underline decoration-2 underline-offset-4 rounded px-1 transition-colors ${
            isActive
              ? 'bg-teal-600 text-white decoration-teal-600'
              : 'bg-teal-50 text-teal-800 decoration-teal-500 hover:bg-teal-100'
          }`}
        >
          {displayText}
        </button>
      );
    });
  };

  const isCompleted = activePassage
    ? progress.completedReadingIds.includes(activePassage.id)
    : false;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Đọc hiểu Y khoa (Medical Reading)</h1>
        <p className="text-sm text-slate-600 mt-1">
          Luyện đọc ca lâm sàng, báo cáo chẩn đoán hình ảnh và bảng kết quả xét nghiệm. Nhấp vào các thuật ngữ nổi bật để tra nghĩa và lưu từ vựng.
        </p>
      </div>

      {/* Filters */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedType === 'all'
                ? 'bg-navy-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả tài liệu
          </button>
          {(Object.keys(READING_TYPE_LABELS) as ReadingType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedType === type
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {READING_TYPE_LABELS[type]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài đọc theo tiêu đề hoặc nội dung..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
          <div className="sm:col-span-5">
            <select
              aria-label="Lọc bài đọc theo chuyên khoa"
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value as SpecialtyId | 'all')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="all">Tất cả chuyên khoa</option>
              {SPECIALTIES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameVi} ({s.nameEn})
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {filteredPassages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">Không có bài đọc phù hợp bộ lọc.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedType('all');
              setSelectedSpecialty('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium"
          >
            Xem toàn bộ bài đọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Passage List (4 cols) */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {filteredPassages.map((passage) => {
                const selected = activePassage?.id === passage.id;
                const done = progress.completedReadingIds.includes(passage.id);

                return (
                  <button
                    key={passage.id}
                    type="button"
                    onClick={() => {
                      setActivePassageId(passage.id);
                      setSelectedTerm(null);
                    }}
                    className={`w-full text-left p-4 transition-colors ${
                      selected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-teal-700">
                        {READING_TYPE_LABELS[passage.type]}
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Đã đọc</span>
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-navy-900">
                      {passage.titleVi}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {SPECIALTY_MAP[passage.specialty]?.nameVi}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Glossary Inspector */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-teal-600" />
                  <span>Giải nghĩa thuật ngữ nổi bật</span>
                </h3>
                {selectedTerm && (
                  <button
                    type="button"
                    onClick={() => setSelectedTerm(null)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                    aria-label="Đóng giải nghĩa"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {selectedTerm ? (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-start gap-3">
                    <VocabIllustration
                      term={selectedTerm.term}
                      specialty={activePassage?.specialty ?? 'internal-medicine'}
                      imageUrl={selectedTerm.vocabId ? resolveVocabImageUrl(selectedTerm.vocabId) : undefined}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0 space-y-2">
                      <div>
                        <div className="text-base font-bold text-navy-900">
                          {selectedTerm.term}
                        </div>
                        <div className="font-mono text-xs text-slate-500">
                          {selectedTerm.ipa}
                        </div>
                      </div>
                      <SpeakButton
                        text={selectedTerm.term}
                        itemId={`read-term-${selectedTerm.key}`}
                        compact
                      />
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-teal-700">
                    {selectedTerm.vietnameseMeaning}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedTerm.explanationVi}
                  </p>
                  {selectedTerm.vocabId && (
                    <button
                      type="button"
                      onClick={() => toggleFavoriteVocab(selectedTerm.vocabId!)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-navy-900 hover:border-amber-500"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          progress.favoriteVocabIds.includes(selectedTerm.vocabId)
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-slate-400'
                        }`}
                      />
                      <span>
                        {progress.favoriteVocabIds.includes(selectedTerm.vocabId)
                          ? 'Đã lưu trong Yêu thích'
                          : 'Lưu vào Từ vựng yêu thích'}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Nhấn vào bất kỳ thuật ngữ được gạch chân màu xanh ngọc trong bài đọc bên cạnh để xem phiên âm IPA, nghĩa tiếng Việt và lưu vào danh sách ôn tập.
                </p>
              )}
            </div>
          </aside>

          {/* Main Passage & Comprehension (8 cols) */}
          {activePassage && (
            <div className="lg:col-span-8 space-y-6">
              <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      <span className="font-medium text-teal-700">
                        {READING_TYPE_LABELS[activePassage.type]}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{SPECIALTY_MAP[activePassage.specialty]?.nameVi}</span>
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">
                      {activePassage.titleEn}
                    </h2>
                    <p className="text-sm font-medium text-slate-700">
                      {activePassage.titleVi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      markReadingCompleted(
                        activePassage.id,
                        activePassage.titleVi,
                        SPECIALTY_MAP[activePassage.specialty]?.nameVi ?? 'Đọc hiểu'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isCompleted ? 'Đã hoàn thành' : 'Đánh dấu đã đọc'}</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                  {activePassage.summaryVi}
                </p>

                <div className="space-y-4 text-[15px] sm:text-base text-slate-800 leading-[1.75]">
                  {activePassage.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>{renderParagraph(para, activePassage.highlightedTerms)}</p>
                  ))}
                </div>

                {/* Optional Lab Values Table */}
                {activePassage.labValues && activePassage.labValues.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <h3 className="text-sm font-bold text-navy-900">
                      Bảng chỉ số xét nghiệm mẫu (Laboratory Values)
                    </h3>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3 font-semibold">Chỉ số (Parameter)</th>
                            <th className="py-2.5 px-3 font-semibold text-right">Kết quả</th>
                            <th className="py-2.5 px-3 font-semibold text-right">Khoảng tham chiếu</th>
                            <th className="py-2.5 px-3 font-semibold">Nhận định</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {activePassage.labValues.map((row) => (
                            <tr key={row.parameter} className="hover:bg-slate-50/70">
                              <td className="py-2.5 px-3">
                                <div className="font-medium text-slate-900">{row.parameter}</div>
                                <div className="text-xs text-slate-500">{row.parameterVi}</div>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-navy-900 whitespace-nowrap">
                                {row.result}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                                {row.referenceRange}
                              </td>
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                <span
                                  className={`text-xs font-medium ${
                                    row.interpretation === 'Elevated'
                                      ? 'text-rose-700'
                                      : row.interpretation === 'Decreased'
                                      ? 'text-amber-700'
                                      : 'text-emerald-700'
                                  }`}
                                >
                                  {row.interpretation === 'Elevated' ? '▲ ' : ''}
                                  {row.interpretationVi}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-400">
                  Nguồn học liệu: {activePassage.source}
                </div>
              </article>

              {/* Comprehension Questions */}
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div>
                  <h3 className="text-base font-bold text-navy-900">
                    Câu hỏi đọc hiểu (Comprehension Check)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kiểm tra mức độ nắm bắt chi tiết lâm sàng trong bài đọc
                  </p>
                </div>

                <div className="space-y-5">
                  {activePassage.questions.map((q, qIdx) => {
                    const chosen = answers[q.id];
                    const hasAnswered = chosen !== undefined;
                    const isCorrect = chosen === q.correctIndex;

                    return (
                      <div
                        key={q.id}
                        className="pt-4 first:pt-0 border-t first:border-t-0 border-slate-100 space-y-3"
                      >
                        <div>
                          <div className="text-sm font-semibold text-navy-900">
                            {qIdx + 1}. {q.questionEn}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{q.questionVi}</div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            const correctOpt = optIdx === q.correctIndex;
                            let btnClass =
                              'border-slate-200 bg-white text-slate-800 hover:border-teal-600';
                            if (hasAnswered) {
                              if (correctOpt) {
                                btnClass =
                                  'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
                              } else if (selected && !correctOpt) {
                                btnClass =
                                  'border-rose-400 bg-rose-50 text-rose-900';
                              } else {
                                btnClass = 'border-slate-200 bg-slate-50 text-slate-400';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors ${btnClass}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {hasAnswered && (
                          <div
                            className={`rounded-lg border p-3 text-xs leading-relaxed ${
                              isCorrect
                                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                                : 'border-amber-200 bg-amber-50/70 text-amber-950'
                            }`}
                          >
                            <span className="font-semibold">
                              {isCorrect ? 'Chính xác: ' : 'Cần lưu ý: '}
                            </span>
                            {q.explanationVi}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
