import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import { SPECIALTIES, SPECIALTY_MAP } from '../data/specialties';
import { VOCAB_BY_SPECIALTY, VOCABULARY_ITEMS } from '../data/vocabulary';
import { useLearningProgress } from '../context/LearningContext';
import { SpeakButton, SpeechToolbar } from '../components/SpeechControls';
import { VocabIllustration } from '../components/VocabIllustration';
import type { SpecialtyId, SrsRating, WordType } from '../types/medical';

interface VocabularyViewProps {
  initialSpecialty?: SpecialtyId | 'all';
}

const WORD_TYPE_LABELS: Record<WordType, string> = {
  noun: 'Danh từ',
  verb: 'Động từ',
  adjective: 'Tính từ',
  abbreviation: 'Viết tắt',
  phrase: 'Cụm thuật ngữ',
};

const ITEMS_PER_PAGE = 24;
const SRS_SESSION_SIZE = 20;

export function VocabularyView({ initialSpecialty = 'all' }: VocabularyViewProps) {
  const { progress, toggleFavoriteVocab, recordSrsReview } = useLearningProgress();

  const [mode, setMode] = useState<'browse' | 'flashcards'>('browse');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId | 'all'>(
    initialSpecialty
  );
  const [selectedWordType, setSelectedWordType] = useState<WordType | 'all'>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'unlearned' | 'learning' | 'mastered'>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [dueOnlyMode, setDueOnlyMode] = useState(true);
  const [sessionBatchOffset, setSessionBatchOffset] = useState(0);

  useEffect(() => {
    setSelectedSpecialty(initialSpecialty);
    setCurrentPage(1);
    setCardIndex(0);
    setSessionBatchOffset(0);
  }, [initialSpecialty]);

  const baseSource = useMemo(() => {
    return selectedSpecialty === 'all'
      ? VOCABULARY_ITEMS
      : VOCAB_BY_SPECIALTY[selectedSpecialty];
  }, [selectedSpecialty]);

  const filteredWords = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return baseSource.filter((item) => {
      if (selectedWordType !== 'all' && item.partOfSpeech !== selectedWordType) return false;
      if (onlyFavorites && !progress.favoriteVocabIds.includes(item.id)) return false;

      if (masteryFilter !== 'all') {
        const srs = progress.srsProgress[item.id];
        if (masteryFilter === 'unlearned' && srs) return false;
        if (masteryFilter === 'learning' && srs?.masteryLevel !== 'learning') return false;
        if (masteryFilter === 'mastered' && srs?.masteryLevel !== 'mastered') return false;
      }

      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.vietnameseMeaning.toLowerCase().includes(q) ||
        item.exampleEn.toLowerCase().includes(q)
      );
    });
  }, [
    baseSource,
    deferredSearch,
    masteryFilter,
    onlyFavorites,
    progress.favoriteVocabIds,
    progress.srsProgress,
    selectedWordType,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredWords.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedWords = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredWords.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredWords, safePage]);

  const flashcardPool = useMemo(() => {
    const nowIso = new Date().toISOString();
    const base = filteredWords.length > 0 ? filteredWords : VOCABULARY_ITEMS;
    if (!dueOnlyMode) return base;
    const dueExisting = base.filter((w) => {
      const srs = progress.srsProgress[w.id];
      return srs && srs.nextReviewAt <= nowIso;
    });
    const unreviewed = base.filter((w) => !progress.srsProgress[w.id]);
    const combined = [...dueExisting, ...unreviewed];
    return combined.length > 0 ? combined : base;
  }, [dueOnlyMode, filteredWords, progress.srsProgress]);

  const flashcardDeck = useMemo(() => {
    if (flashcardPool.length <= SRS_SESSION_SIZE) return flashcardPool;
    const start = (sessionBatchOffset * SRS_SESSION_SIZE) % flashcardPool.length;
    const slice = flashcardPool.slice(start, start + SRS_SESSION_SIZE);
    if (slice.length < SRS_SESSION_SIZE) {
      return [...slice, ...flashcardPool.slice(0, SRS_SESSION_SIZE - slice.length)];
    }
    return slice;
  }, [flashcardPool, sessionBatchOffset]);

  const safeCardIndex = flashcardDeck.length > 0 ? cardIndex % flashcardDeck.length : 0;
  const currentCard = flashcardDeck[safeCardIndex];

  const handleRateCard = (rating: SrsRating) => {
    if (!currentCard) return;
    recordSrsReview(currentCard.id, rating);
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % Math.max(1, flashcardDeck.length));
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSpecialty('all');
    setSelectedWordType('all');
    setMasteryFilter('all');
    setOnlyFavorites(false);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Từ vựng Y khoa ({VOCABULARY_ITEMS.length.toLocaleString('vi-VN')} thuật ngữ)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kho {VOCABULARY_ITEMS.length.toLocaleString('vi-VN')} từ vựng phân tách riêng theo 9 chuyên khoa kèm IPA, phát âm US/UK và Flashcard lặp lại ngắt quãng (SRS).
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="md:hidden">
            <SpeechToolbar />
          </div>
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setMode('browse')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'browse'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Danh sách ({filteredWords.length.toLocaleString('vi-VN')})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('flashcards');
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'flashcards'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Flashcard & SRS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Separated Specialty Quick Tabs */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedSpecialty('all');
              setCurrentPage(1);
              setCardIndex(0);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedSpecialty === 'all'
                ? 'bg-navy-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả ({VOCABULARY_ITEMS.length.toLocaleString('vi-VN')})
          </button>
          {SPECIALTIES.map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => {
                setSelectedSpecialty(spec.id);
                setCurrentPage(1);
                setCardIndex(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedSpecialty === spec.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {spec.nameVi} ({VOCAB_BY_SPECIALTY[spec.id].length})
            </button>
          ))}
        </div>

        {/* Search & Fine Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Tìm thuật ngữ tiếng Anh, nghĩa tiếng Việt..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Lọc theo từ loại"
              value={selectedWordType}
              onChange={(e) => {
                setSelectedWordType(e.target.value as WordType | 'all');
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="all">Mọi từ loại</option>
              <option value="noun">Danh từ (Noun)</option>
              <option value="adjective">Tính từ (Adj)</option>
              <option value="phrase">Cụm thuật ngữ</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Lọc theo trạng thái học"
              value={masteryFilter}
              onChange={(e) => {
                setMasteryFilter(
                  e.target.value as 'all' | 'unlearned' | 'learning' | 'mastered'
                );
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="unlearned">Chưa học</option>
              <option value="learning">Đang ôn tập</option>
              <option value="mastered">Đã thuộc</option>
            </select>
          </div>

          <div className="lg:col-span-2 flex items-center">
            <button
              type="button"
              onClick={() => {
                setOnlyFavorites((v) => !v);
                setCurrentPage(1);
              }}
              className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                onlyFavorites
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-amber-500 text-amber-500' : ''}`}
              />
              <span>Yêu thích ({progress.favoriteVocabIds.length})</span>
            </button>
          </div>
        </div>
      </section>

      {mode === 'browse' ? (
        filteredWords.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Không tìm thấy thuật ngữ phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium hover:bg-navy-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại bộ lọc</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Pagination Info Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
              <div>
                Hiển thị{' '}
                <span className="font-mono tabular-nums font-semibold text-navy-900">
                  {((safePage - 1) * ITEMS_PER_PAGE + 1).toLocaleString('vi-VN')}–
                  {Math.min(safePage * ITEMS_PER_PAGE, filteredWords.length).toLocaleString('vi-VN')}
                </span>{' '}
                trong tổng số{' '}
                <span className="font-mono tabular-nums font-semibold text-navy-900">
                  {filteredWords.length.toLocaleString('vi-VN')}
                </span>{' '}
                thuật ngữ
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-teal-600 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Trước</span>
                  </button>
                  <span className="font-mono tabular-nums px-2">
                    Trang {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-teal-600 disabled:opacity-40"
                  >
                    <span>Sau</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedWords.map((item) => {
                const isFav = progress.favoriteVocabIds.includes(item.id);
                const srs = progress.srsProgress[item.id];
                const spec = SPECIALTY_MAP[item.specialty];

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-teal-700">{spec?.nameVi}</span>
                          <span aria-hidden="true">·</span>
                          <span>{WORD_TYPE_LABELS[item.partOfSpeech]}</span>
                          {srs && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  srs.masteryLevel === 'mastered'
                                    ? 'text-emerald-700 font-medium'
                                    : 'text-amber-700 font-medium'
                                }
                              >
                                {srs.masteryLevel === 'mastered' ? 'Đã thuộc' : 'Đang ôn tập'}
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavoriteVocab(item.id)}
                          aria-label={isFav ? `Bỏ lưu ${item.term}` : `Lưu ${item.term} vào yêu thích`}
                          className="p-1.5 rounded-md hover:bg-slate-100 transition-colors shrink-0"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              isFav ? 'fill-amber-500 text-amber-500' : 'text-slate-400'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="mt-3 flex items-start gap-3.5">
                        <VocabIllustration
                          term={item.term}
                          specialty={item.specialty}
                          imageUrl={item.imageUrl}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0 space-y-2">
                          <div>
                            <h2 className="text-lg font-bold text-navy-900 leading-snug">
                              {item.term}
                            </h2>
                            <div className="font-mono text-xs text-slate-500 mt-0.5">
                              {item.ipa}
                            </div>
                          </div>
                          <SpeakButton text={item.term} itemId={`voc-${item.id}`} compact />
                        </div>
                      </div>

                      <p className="mt-3 text-sm font-semibold text-slate-900">
                        {item.vietnameseMeaning}
                      </p>

                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-slate-800 leading-relaxed">
                            “{item.exampleEn}”
                          </p>
                          <SpeakButton
                            text={item.exampleEn}
                            itemId={`voc-ex-${item.id}`}
                            label="Nghe câu"
                            compact
                          />
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {item.exampleVi}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 space-y-1 text-xs">
                      <p className="text-slate-700">
                        <span className="font-semibold text-navy-900">Ghi chú lâm sàng: </span>
                        {item.clinicalNoteVi}
                      </p>
                      <p className="text-slate-400">Nguồn: {item.source}</p>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Bottom Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-teal-600 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Trang trước</span>
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  Trang {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-teal-600 disabled:opacity-40"
                >
                  <span>Trang sau</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )
      ) : (
        /* Flashcards & Spaced Repetition (SRS) Studio — 20-card focused decks */
        <section className="max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums font-semibold text-navy-900">
                Thẻ {safeCardIndex + 1} / {flashcardDeck.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Phiên ôn tập #{sessionBatchOffset + 1} ({flashcardPool.length.toLocaleString('vi-VN')} thẻ khả dụng)
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSessionBatchOffset((b) => b + 1);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className="text-xs font-medium text-navy-900 hover:underline"
              >
                Đổi bộ 20 thẻ khác
              </button>
              <button
                type="button"
                onClick={() => {
                  setDueOnlyMode((v) => !v);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className="text-xs font-medium text-teal-700 hover:underline"
              >
                {dueOnlyMode ? 'Học toàn bộ' : 'Ưu tiên thẻ cần ôn'}
              </button>
            </div>
          </div>

          {currentCard && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                <span>
                  {SPECIALTY_MAP[currentCard.specialty]?.nameVi} ·{' '}
                  {WORD_TYPE_LABELS[currentCard.partOfSpeech]}
                </span>
                <div className="flex items-center gap-2">
                  <SpeakButton
                    text={currentCard.term}
                    itemId={`fc-${currentCard.id}`}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => toggleFavoriteVocab(currentCard.id)}
                    aria-label="Lưu từ yêu thích"
                    className="p-1.5 rounded-md hover:bg-slate-100"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        progress.favoriteVocabIds.includes(currentCard.id)
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-slate-400'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="py-6 text-center space-y-4 border-y border-slate-100">
                <VocabIllustration
                  term={currentCard.term}
                  specialty={currentCard.specialty}
                  imageUrl={currentCard.imageUrl}
                  size="lg"
                />
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-navy-900">
                    {currentCard.term}
                  </h2>
                  <div className="font-mono text-sm text-slate-500 mt-1">{currentCard.ipa}</div>
                </div>

                {!isFlipped ? (
                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 transition-colors"
                    >
                      Lật thẻ xem nghĩa & ví dụ
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 space-y-3 text-left max-w-lg mx-auto">
                    <div className="text-center">
                      <p className="text-lg font-semibold text-teal-700">
                        {currentCard.vietnameseMeaning}
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                      <p className="text-sm text-slate-900">“{currentCard.exampleEn}”</p>
                      <p className="text-xs text-slate-600">{currentCard.exampleVi}</p>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-navy-900">Ghi chú lâm sàng:</strong>{' '}
                      {currentCard.clinicalNoteVi}
                    </p>
                  </div>
                )}
              </div>

              {isFlipped ? (
                <div className="space-y-2">
                  <p className="text-xs text-center text-slate-500">
                    Đánh giá mức độ nhớ của bạn để hệ thống xếp lịch lặp lại ngắt quãng:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleRateCard('again')}
                      className="px-3 py-2.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs font-medium hover:bg-rose-100 transition-colors"
                    >
                      Chưa nhớ · 10 phút
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRateCard('hard')}
                      className="px-3 py-2.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100 transition-colors"
                    >
                      Khó · 1 ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRateCard('good')}
                      className="px-3 py-2.5 rounded-lg border border-teal-200 bg-teal-50 text-teal-800 text-xs font-medium hover:bg-teal-100 transition-colors"
                    >
                      Tốt · 3 ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRateCard('easy')}
                      className="px-3 py-2.5 rounded-lg border border-navy-700 bg-navy-900 text-white text-xs font-medium hover:bg-navy-800 transition-colors"
                    >
                      Dễ · 6 ngày
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() =>
                      setCardIndex(
                        (prev) => (prev - 1 + flashcardDeck.length) % flashcardDeck.length
                      )
                    }
                    className="hover:text-navy-900 font-medium"
                  >
                    ← Thẻ trước
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCardIndex((prev) => (prev + 1) % flashcardDeck.length)
                    }
                    className="hover:text-navy-900 font-medium"
                  >
                    Thẻ tiếp →
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
