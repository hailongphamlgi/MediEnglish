import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { VOCABULARY_ITEMS } from '../data/vocabulary';
import {
  calculateNextSrs,
  createActivityLog,
  createQuizAttemptRecord,
  LocalStorageRepository,
  type ProgressRepository,
} from '../services/progressRepository';
import {
  type SpeechAccent,
  type SpeechRate,
  useSpeechPronunciation,
} from '../hooks/useSpeechPronunciation';
import type {
  ActiveSection,
  SpecialtyId,
  SrsRating,
  UserProgressState,
  QuizQuestionType,
} from '../types/medical';

interface LearningContextValue {
  progress: UserProgressState;
  isLoaded: boolean;
  learnedVocabCount: number;
  masteredVocabCount: number;
  dueFlashcardsCount: number;
  averageQuizScore: number;
  toggleFavoriteVocab: (vocabId: string) => void;
  recordSrsReview: (vocabId: string, rating: SrsRating) => void;
  markDialogueCompleted: (dialogueId: string, titleVi: string, specialtyLabel: string) => void;
  markReadingCompleted: (readingId: string, titleVi: string, specialtyLabel: string) => void;
  recordQuizResult: (
    specialty: SpecialtyId | 'all',
    mode: QuizQuestionType | 'mixed',
    score: number,
    total: number
  ) => void;
  markTutorCompleted: (scenarioId: string, titleVi: string, score: number) => void;
  updateDailyGoal: (target: number) => void;
  resetAllProgress: () => void;
  speech: {
    accent: SpeechAccent;
    setAccent: (a: SpeechAccent) => void;
    rate: SpeechRate;
    setRate: (r: SpeechRate) => void;
    activeId: string | null;
    isSupported: boolean;
    speak: (text: string, itemId?: string) => void;
    stop: () => void;
  };
}

const LearningContext = createContext<LearningContextValue | null>(null);

const repository: ProgressRepository = new LocalStorageRepository();

export function LearningProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgressState>({
    doctorName: 'Dr.Hạnh',
    dailyGoalTarget: 15,
    todayItemsCompleted: 0,
    streakDays: 0,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    favoriteVocabIds: [],
    srsProgress: {},
    completedDialogueIds: [],
    completedReadingIds: [],
    quizAttempts: [],
    completedTutorScenarios: [],
    recentActivities: [],
  });
  const [isLoaded, setIsLoaded] = useState(false);

  const speech = useSpeechPronunciation();

  useEffect(() => {
    let mounted = true;
    repository.loadProgress().then((loaded) => {
      if (mounted) {
        setProgress(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((updater: (prev: UserProgressState) => UserProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      void repository.saveProgress(next);
      return next;
    });
  }, []);

  const toggleFavoriteVocab = useCallback(
    (vocabId: string) => {
      persist((prev) => {
        const exists = prev.favoriteVocabIds.includes(vocabId);
        const favoriteVocabIds = exists
          ? prev.favoriteVocabIds.filter((id) => id !== vocabId)
          : [vocabId, ...prev.favoriteVocabIds];
        return { ...prev, favoriteVocabIds };
      });
    },
    [persist]
  );

  const recordSrsReview = useCallback(
    (vocabId: string, rating: SrsRating) => {
      persist((prev) => {
        const updatedCard = calculateNextSrs(prev.srsProgress[vocabId], vocabId, rating);
        const vocab = VOCABULARY_ITEMS.find((v) => v.id === vocabId);
        const newActivity = vocab
          ? createActivityLog(
              'vocabulary',
              `Ôn tập Flashcard: ${vocab.term}`,
              `Đánh giá mức nhớ: ${
                rating === 'again'
                  ? 'Học lại'
                  : rating === 'hard'
                  ? 'Khó'
                  : rating === 'good'
                  ? 'Tốt'
                  : 'Dễ'
              }`
            )
          : null;

        return {
          ...prev,
          todayItemsCompleted: prev.todayItemsCompleted + 1,
          streakDays: Math.max(1, prev.streakDays),
          srsProgress: {
            ...prev.srsProgress,
            [vocabId]: updatedCard,
          },
          recentActivities: newActivity
            ? [newActivity, ...prev.recentActivities].slice(0, 8)
            : prev.recentActivities,
        };
      });
    },
    [persist]
  );

  const markDialogueCompleted = useCallback(
    (dialogueId: string, titleVi: string, specialtyLabel: string) => {
      persist((prev) => {
        const alreadyDone = prev.completedDialogueIds.includes(dialogueId);
        const completedDialogueIds = alreadyDone
          ? prev.completedDialogueIds
          : [...prev.completedDialogueIds, dialogueId];
        const act = createActivityLog(
          'communication',
          `Hoàn thành hội thoại: ${titleVi}`,
          specialtyLabel
        );
        return {
          ...prev,
          todayItemsCompleted: prev.todayItemsCompleted + (alreadyDone ? 0 : 2),
          streakDays: Math.max(1, prev.streakDays),
          completedDialogueIds,
          recentActivities: [act, ...prev.recentActivities].slice(0, 8),
        };
      });
    },
    [persist]
  );

  const markReadingCompleted = useCallback(
    (readingId: string, titleVi: string, specialtyLabel: string) => {
      persist((prev) => {
        const alreadyDone = prev.completedReadingIds.includes(readingId);
        const completedReadingIds = alreadyDone
          ? prev.completedReadingIds
          : [...prev.completedReadingIds, readingId];
        const act = createActivityLog(
          'reading',
          `Hoàn thành đọc hiểu: ${titleVi}`,
          specialtyLabel
        );
        return {
          ...prev,
          todayItemsCompleted: prev.todayItemsCompleted + (alreadyDone ? 0 : 2),
          streakDays: Math.max(1, prev.streakDays),
          completedReadingIds,
          recentActivities: [act, ...prev.recentActivities].slice(0, 8),
        };
      });
    },
    [persist]
  );

  const recordQuizResult = useCallback(
    (
      specialty: SpecialtyId | 'all',
      mode: QuizQuestionType | 'mixed',
      score: number,
      total: number
    ) => {
      persist((prev) => {
        const attempt = createQuizAttemptRecord(specialty, mode, score, total);
        const act = createActivityLog(
          'quiz',
          `Hoàn thành bài kiểm tra đạt ${attempt.percentage}%`,
          `${score}/${total} câu chính xác`
        );
        return {
          ...prev,
          todayItemsCompleted: prev.todayItemsCompleted + score,
          streakDays: Math.max(1, prev.streakDays),
          quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 20),
          recentActivities: [act, ...prev.recentActivities].slice(0, 8),
        };
      });
    },
    [persist]
  );

  const markTutorCompleted = useCallback(
    (scenarioId: string, titleVi: string, score: number) => {
      persist((prev) => {
        const completedTutorScenarios = prev.completedTutorScenarios.includes(scenarioId)
          ? prev.completedTutorScenarios
          : [...prev.completedTutorScenarios, scenarioId];
        const act = createActivityLog(
          'tutor',
          `Thực hành AI Tutor: ${titleVi}`,
          `Điểm ngôn ngữ: ${score}/100`
        );
        return {
          ...prev,
          todayItemsCompleted: prev.todayItemsCompleted + 3,
          streakDays: Math.max(1, prev.streakDays),
          completedTutorScenarios,
          recentActivities: [act, ...prev.recentActivities].slice(0, 8),
        };
      });
    },
    [persist]
  );

  const updateDailyGoal = useCallback(
    (target: number) => {
      const clamped = Math.max(5, Math.min(50, target));
      persist((prev) => ({ ...prev, dailyGoalTarget: clamped }));
    },
    [persist]
  );

  const resetAllProgress = useCallback(() => {
    void repository.resetProgress().then((fresh) => setProgress(fresh));
  }, []);

  const computed = useMemo(() => {
    const entries = Object.values(progress.srsProgress);
    const learnedVocabCount = entries.length;
    const masteredVocabCount = entries.filter((e) => e.masteryLevel === 'mastered').length;
    const nowIso = new Date().toISOString();
    const dueExisting = entries.filter((e) => e.nextReviewAt <= nowIso).length;
    const dueFlashcardsCount = dueExisting > 0 ? dueExisting : Math.min(20, VOCABULARY_ITEMS.length - entries.length);

    const averageQuizScore =
      progress.quizAttempts.length > 0
        ? Math.round(
            progress.quizAttempts.reduce((acc, q) => acc + q.percentage, 0) /
              progress.quizAttempts.length
          )
        : 0;

    return {
      learnedVocabCount,
      masteredVocabCount,
      dueFlashcardsCount,
      averageQuizScore,
    };
  }, [progress]);

  const value: LearningContextValue = {
    progress,
    isLoaded,
    ...computed,
    toggleFavoriteVocab,
    recordSrsReview,
    markDialogueCompleted,
    markReadingCompleted,
    recordQuizResult,
    markTutorCompleted,
    updateDailyGoal,
    resetAllProgress,
    speech,
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearningProgress() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearningProgress must be used inside LearningProgressProvider');
  }
  return ctx;
}

export function getModuleLabelVi(module: ActiveSection): string {
  switch (module) {
    case 'dashboard':
      return 'Tổng quan';
    case 'vocabulary':
      return 'Từ vựng Y khoa';
    case 'communication':
      return 'Giao tiếp Lâm sàng';
    case 'reading':
      return 'Đọc hiểu Y khoa';
    case 'quiz':
      return 'Kiểm tra Y khoa';
    case 'tutor':
      return 'Gia sư AI Lâm sàng';
    case 'specialties':
      return '9 Chuyên khoa';
  }
}
