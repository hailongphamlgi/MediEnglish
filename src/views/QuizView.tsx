import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { SPECIALTIES, SPECIALTY_MAP } from '../data/specialties';
import { useLearningProgress } from '../context/LearningContext';
import type {
  FillBlankQuizQuestion,
  MatchingQuizQuestion,
  MultipleChoiceQuizQuestion,
  QuizQuestionType,
  SpecialtyId,
} from '../types/medical';

interface QuizViewProps {
  initialSpecialty?: SpecialtyId | 'all';
}

export function QuizView({ initialSpecialty = 'all' }: QuizViewProps) {
  const { progress, recordQuizResult } = useLearningProgress();

  const [selectedMode, setSelectedMode] = useState<QuizQuestionType | 'mixed'>('mixed');
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId | 'all'>(
    initialSpecialty
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrectCurrent, setIsCorrectCurrent] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  // Per-question type inputs
  const [mcChoice, setMcChoice] = useState<number | null>(null);
  const [blankInput, setBlankInput] = useState('');
  const [selectedEnglishId, setSelectedEnglishId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelectedSpecialty(initialSpecialty);
  }, [initialSpecialty]);

  const activeQuestions = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (selectedMode !== 'mixed' && q.type !== selectedMode) return false;
      if (selectedSpecialty !== 'all' && q.specialty !== selectedSpecialty) return false;
      return true;
    });
  }, [selectedMode, selectedSpecialty]);

  const currentQuestion = activeQuestions[currentIndex];

  // Shuffle Vietnamese targets deterministically per question ID for matching questions
  const shuffledVietnameseTargets = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'matching') return [];
    return [...currentQuestion.pairs].sort((a, b) =>
      a.vietnamese.localeCompare(b.vietnamese)
    );
  }, [currentQuestion]);

  const resetQuestionInputs = () => {
    setIsSubmitted(false);
    setIsCorrectCurrent(false);
    setMcChoice(null);
    setBlankInput('');
    setSelectedEnglishId(null);
    setMatchedPairs({});
  };

  const restartQuiz = () => {
    setCurrentIndex(0);
    setScore(0);
    setQuizFinished(false);
    resetQuestionInputs();
  };

  const handleFilterChange = (
    nextMode: QuizQuestionType | 'mixed',
    nextSpec: SpecialtyId | 'all'
  ) => {
    setSelectedMode(nextMode);
    setSelectedSpecialty(nextSpec);
    setCurrentIndex(0);
    setScore(0);
    setQuizFinished(false);
    resetQuestionInputs();
  };

  const handleSubmitMultipleChoice = (q: MultipleChoiceQuizQuestion) => {
    if (mcChoice === null || isSubmitted) return;
    const correct = mcChoice === q.correctIndex;
    setIsCorrectCurrent(correct);
    setIsSubmitted(true);
    if (correct) setScore((s) => s + 1);
  };

  const handleSubmitFillBlank = (q: FillBlankQuizQuestion) => {
    if (!blankInput.trim() || isSubmitted) return;
    const normalized = blankInput.trim().toLowerCase();
    const correct = q.acceptedAnswers.some((ans) => ans.toLowerCase() === normalized);
    setIsCorrectCurrent(correct);
    setIsSubmitted(true);
    if (correct) setScore((s) => s + 1);
  };

  const handleMatchSelectVietnamese = (
    q: MatchingQuizQuestion,
    targetPairId: string
  ) => {
    if (!selectedEnglishId || isSubmitted) return;
    setMatchedPairs((prev) => ({
      ...prev,
      [selectedEnglishId]: targetPairId,
    }));
    setSelectedEnglishId(null);
  };

  const handleSubmitMatching = (q: MatchingQuizQuestion) => {
    if (Object.keys(matchedPairs).length < q.pairs.length || isSubmitted) return;
    const allCorrect = q.pairs.every((p) => matchedPairs[p.id] === p.id);
    setIsCorrectCurrent(allCorrect);
    setIsSubmitted(true);
    if (allCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (currentIndex + 1 >= activeQuestions.length) {
      recordQuizResult(selectedSpecialty, selectedMode, score, activeQuestions.length);
      setQuizFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      resetQuestionInputs();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Kiểm tra Y khoa (Medical Quiz)</h1>
        <p className="text-sm text-slate-600 mt-1">
          Luyện tập với 3 định dạng: Trắc nghiệm, Điền từ vào chỗ trống và Ghép cặp thuật ngữ Anh – Việt kèm giải thích chi tiết.
        </p>
      </div>

      {/* Mode & Specialty Filters */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'mixed', label: 'Tổng hợp (3 dạng)' },
            { id: 'multiple_choice', label: 'Trắc nghiệm' },
            { id: 'fill_blank', label: 'Điền khuyết' },
            { id: 'matching', label: 'Ghép cặp Anh – Việt' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                handleFilterChange(tab.id as QuizQuestionType | 'mixed', selectedSpecialty)
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedMode === tab.id
                  ? 'bg-navy-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full md:w-64">
          <select
            aria-label="Lọc câu hỏi theo chuyên khoa"
            value={selectedSpecialty}
            onChange={(e) =>
              handleFilterChange(selectedMode, e.target.value as SpecialtyId | 'all')
            }
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-teal-600"
          >
            <option value="all">Tất cả 9 chuyên khoa</option>
            {SPECIALTIES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameVi} ({s.nameEn})
              </option>
            ))}
          </select>
        </div>
      </section>

      {activeQuestions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Chưa có câu hỏi cho tổ hợp bộ lọc này. Bạn có thể chuyển sang chế độ Tổng hợp để luyện tập ngay.
          </p>
          <button
            type="button"
            onClick={() => handleFilterChange('mixed', 'all')}
            className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium hover:bg-navy-800"
          >
            Chuyển về tất cả câu hỏi
          </button>
        </div>
      ) : quizFinished ? (
        /* Completion Summary */
        <section className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-navy-900">Hoàn thành bài kiểm tra!</h2>
            <p className="text-sm text-slate-600">
              Kết quả của bạn đã được lưu vào hồ sơ tiến độ cá nhân.
            </p>
          </div>
          <div className="py-4 border-y border-slate-100 flex items-center justify-center gap-8">
            <div>
              <div className="text-xs text-slate-500">Số câu đúng</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-navy-900 mt-1">
                {score} / {activeQuestions.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Tỉ lệ chính xác</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-teal-700 mt-1">
                {Math.round((score / activeQuestions.length) * 100)}%
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={restartQuiz}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Làm lại bộ câu hỏi này</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Question Card (8 cols) */}
          <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            {/* Progress Header */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Câu{' '}
                  <strong className="font-mono tabular-nums text-navy-900">
                    {currentIndex + 1} / {activeQuestions.length}
                  </strong>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="text-teal-700 font-medium">
                    {SPECIALTY_MAP[currentQuestion.specialty]?.nameVi}
                  </span>
                </span>
                <span className="font-mono tabular-nums font-medium text-navy-900">
                  Điểm hiện tại: {score}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-600 transition-all duration-300"
                  style={{
                    width: `${((currentIndex + (isSubmitted ? 1 : 0)) / activeQuestions.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Type 1: Multiple Choice */}
            {currentQuestion.type === 'multiple_choice' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Trắc nghiệm (Multiple Choice)
                  </div>
                  <h2 className="text-lg font-bold text-navy-900">
                    {currentQuestion.promptEn}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{currentQuestion.promptVi}</p>
                </div>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const selected = mcChoice === idx;
                    const isRight = idx === currentQuestion.correctIndex;

                    let style =
                      'border-slate-200 bg-white text-slate-800 hover:border-teal-600';
                    if (isSubmitted) {
                      if (isRight) {
                        style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
                      } else if (selected && !isRight) {
                        style = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        style = 'border-slate-200 bg-slate-50 text-slate-400';
                      }
                    } else if (selected) {
                      style = 'border-navy-900 bg-navy-50 text-navy-900 font-medium';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => setMcChoice(idx)}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {!isSubmitted && (
                  <button
                    type="button"
                    disabled={mcChoice === null}
                    onClick={() => handleSubmitMultipleChoice(currentQuestion)}
                    className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Kiểm tra đáp án
                  </button>
                )}
              </div>
            )}

            {/* Type 2: Fill in the Blanks */}
            {currentQuestion.type === 'fill_blank' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Điền từ vào chỗ trống (Fill in the Blanks)
                  </div>
                  <p className="text-base sm:text-lg font-medium text-navy-900 leading-relaxed">
                    {currentQuestion.sentenceBefore}
                    <span className="inline-block min-w-[120px] px-2 py-0.5 mx-1 border-b-2 border-teal-600 font-mono text-teal-700 text-center">
                      {blankInput || '______'}
                    </span>
                    {currentQuestion.sentenceAfter}
                  </p>
                  <p className="text-xs text-slate-600 mt-2">
                    <strong className="text-navy-900">Gợi ý: </strong>
                    {currentQuestion.hintVi}
                  </p>
                </div>

                {currentQuestion.wordBank && (
                  <div className="space-y-1.5">
                    <span className="text-xs text-slate-500">Chọn nhanh từ ngân hàng từ hoặc tự gõ:</span>
                    <div className="flex flex-wrap gap-2">
                      {currentQuestion.wordBank.map((word) => (
                        <button
                          key={word}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => setBlankInput(word)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                            blankInput.toLowerCase() === word.toLowerCase()
                              ? 'border-teal-600 bg-teal-50 text-teal-800 font-semibold'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {word}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={blankInput}
                    onChange={(e) => setBlankInput(e.target.value)}
                    placeholder="Nhập thuật ngữ tiếng Anh..."
                    className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                  />
                  {!isSubmitted && (
                    <button
                      type="button"
                      disabled={!blankInput.trim()}
                      onClick={() => handleSubmitFillBlank(currentQuestion)}
                      className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      Kiểm tra đáp án
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Type 3: Match English Terms with Vietnamese Meanings */}
            {currentQuestion.type === 'matching' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-1">
                    Ghép cặp thuật ngữ (Match English – Vietnamese)
                  </div>
                  <h2 className="text-base font-bold text-navy-900">
                    {currentQuestion.promptVi}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Bước 1: Chọn 1 thuật ngữ tiếng Anh bên trái. Bước 2: Chọn nghĩa tiếng Việt tương ứng bên phải.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* English Column */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500">Tiếng Anh</div>
                    {currentQuestion.pairs.map((pair) => {
                      const assignedId = matchedPairs[pair.id];
                      const assignedTarget = currentQuestion.pairs.find(
                        (p) => p.id === assignedId
                      );
                      const isSelected = selectedEnglishId === pair.id;
                      const isPairCorrect = isSubmitted && assignedId === pair.id;
                      const isPairWrong = isSubmitted && assignedId !== pair.id;

                      return (
                        <button
                          key={pair.id}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => setSelectedEnglishId(pair.id)}
                          className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                            isPairCorrect
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                              : isPairWrong
                              ? 'border-rose-400 bg-rose-50 text-rose-900'
                              : isSelected
                              ? 'border-teal-600 bg-teal-50 text-navy-900 font-semibold'
                              : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300'
                          }`}
                        >
                          <div className="font-semibold">{pair.english}</div>
                          {assignedTarget && (
                            <div className="mt-1 text-xs text-teal-700">
                              → {assignedTarget.vietnamese}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Vietnamese Column */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500">Nghĩa tiếng Việt</div>
                    {shuffledVietnameseTargets.map((target) => {
                      const usedByEntry = Object.entries(matchedPairs).find(
                        ([, v]) => v === target.id
                      );
                      return (
                        <button
                          key={target.id}
                          type="button"
                          disabled={isSubmitted || !selectedEnglishId}
                          onClick={() => handleMatchSelectVietnamese(currentQuestion, target.id)}
                          className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                            usedByEntry
                              ? 'border-slate-200 bg-slate-50 text-slate-500'
                              : selectedEnglishId
                              ? 'border-teal-300 bg-white text-slate-900 hover:border-teal-600 hover:bg-teal-50/40'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          {target.vietnamese}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!isSubmitted && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={
                        Object.keys(matchedPairs).length < currentQuestion.pairs.length
                      }
                      onClick={() => handleSubmitMatching(currentQuestion)}
                      className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Kiểm tra ghép cặp
                    </button>
                    {Object.keys(matchedPairs).length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMatchedPairs({});
                          setSelectedEnglishId(null);
                        }}
                        className="text-xs text-slate-600 hover:text-navy-900"
                      >
                        Chọn lại
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Explanation Panel after answering */}
            {isSubmitted && (
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  isCorrectCurrent
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  {isCorrectCurrent ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      <span className="text-emerald-900">Chính xác!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-700" />
                      <span className="text-rose-900">
                        Chưa chính xác
                        {currentQuestion.type === 'fill_blank'
                          ? ` — Đáp án đúng: "${currentQuestion.displayAnswer}"`
                          : ''}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {currentQuestion.explanationVi}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-500">
                    Nguồn: {currentQuestion.source}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium hover:bg-navy-800"
                  >
                    {currentIndex + 1 >= activeQuestions.length
                      ? 'Xem kết quả tổng kết'
                      : 'Câu tiếp theo →'}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Quiz History Sidebar (4 cols) */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-navy-900">Lịch sử làm bài gần đây</h3>
            {progress.quizAttempts.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có lịch sử làm bài.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {progress.quizAttempts.slice(0, 5).map((attempt) => (
                  <div
                    key={attempt.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-navy-900 truncate">
                        {attempt.specialty === 'all'
                          ? 'Tổng hợp chuyên khoa'
                          : SPECIALTY_MAP[attempt.specialty]?.nameVi ?? attempt.specialty}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                        {attempt.score}/{attempt.total} câu ·{' '}
                        {new Date(attempt.date).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-sm font-bold ${
                        attempt.percentage >= 80
                          ? 'text-emerald-700'
                          : attempt.percentage >= 60
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {attempt.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
