import type {
  ActivityLogItem,
  QuizAttempt,
  SrsCardProgress,
  SrsRating,
  UserProgressState,
} from '../types/medical';

/**
 * Abstract persistence contract prepared for future Firebase Firestore migration.
 * UI components and context depend solely on this interface rather than direct storage calls.
 */
export interface ProgressRepository {
  loadProgress(): Promise<UserProgressState>;
  saveProgress(state: UserProgressState): Promise<void>;
  resetProgress(): Promise<UserProgressState>;
}

const STORAGE_KEY = 'medienglish_progress_v1';

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function createInitialState(): UserProgressState {
  const today = getTodayDateString();
  const pastDue = daysAgoIso(1);
  const futureDue = daysAgoIso(-3);

  return {
    doctorName: 'Dr.Hạnh',
    dailyGoalTarget: 15,
    todayItemsCompleted: 6,
    streakDays: 5,
    lastActiveDate: today,
    favoriteVocabIds: ['voc-im-1', 'voc-card-1', 'voc-neuro-2', 'voc-em-2'],
    srsProgress: {
      'voc-im-1': {
        vocabId: 'voc-im-1',
        easeFactor: 2.5,
        intervalDays: 4,
        repetitions: 2,
        nextReviewAt: futureDue,
        lastReviewedAt: daysAgoIso(1),
        masteryLevel: 'mastered',
      },
      'voc-im-2': {
        vocabId: 'voc-im-2',
        easeFactor: 2.36,
        intervalDays: 1,
        repetitions: 1,
        nextReviewAt: pastDue,
        lastReviewedAt: daysAgoIso(2),
        masteryLevel: 'learning',
      },
      'voc-card-1': {
        vocabId: 'voc-card-1',
        easeFactor: 2.6,
        intervalDays: 6,
        repetitions: 3,
        nextReviewAt: futureDue,
        lastReviewedAt: daysAgoIso(1),
        masteryLevel: 'mastered',
      },
      'voc-card-2': {
        vocabId: 'voc-card-2',
        easeFactor: 2.5,
        intervalDays: 3,
        repetitions: 2,
        nextReviewAt: futureDue,
        lastReviewedAt: daysAgoIso(1),
        masteryLevel: 'mastered',
      },
      'voc-neuro-1': {
        vocabId: 'voc-neuro-1',
        easeFactor: 2.2,
        intervalDays: 1,
        repetitions: 1,
        nextReviewAt: pastDue,
        lastReviewedAt: daysAgoIso(2),
        masteryLevel: 'learning',
      },
      'voc-ped-1': {
        vocabId: 'voc-ped-1',
        easeFactor: 2.5,
        intervalDays: 4,
        repetitions: 2,
        nextReviewAt: futureDue,
        lastReviewedAt: daysAgoIso(1),
        masteryLevel: 'mastered',
      },
      'voc-em-1': {
        vocabId: 'voc-em-1',
        easeFactor: 2.5,
        intervalDays: 5,
        repetitions: 2,
        nextReviewAt: futureDue,
        lastReviewedAt: daysAgoIso(1),
        masteryLevel: 'mastered',
      },
      'voc-rad-1': {
        vocabId: 'voc-rad-1',
        easeFactor: 2.36,
        intervalDays: 2,
        repetitions: 1,
        nextReviewAt: pastDue,
        lastReviewedAt: daysAgoIso(3),
        masteryLevel: 'learning',
      },
      'voc-lab-1': {
        vocabId: 'voc-lab-1',
        easeFactor: 2.5,
        intervalDays: 4,
        repetitions: 2,
        nextReviewAt: futureDue,
        lastReviewedAt: daysAgoIso(1),
        masteryLevel: 'mastered',
      },
    },
    completedDialogueIds: ['dlg-greeting-1', 'dlg-symptoms-1'],
    completedReadingIds: ['read-case-cardio'],
    quizAttempts: [
      {
        id: 'qa-seed-1',
        date: daysAgoIso(2),
        specialty: 'cardiology',
        mode: 'mixed',
        score: 8,
        total: 10,
        percentage: 80,
      },
      {
        id: 'qa-seed-2',
        date: daysAgoIso(1),
        specialty: 'internal-medicine',
        mode: 'multiple_choice',
        score: 9,
        total: 10,
        percentage: 90,
      },
    ],
    completedTutorScenarios: [],
    recentActivities: [
      {
        id: 'act-1',
        timestamp: daysAgoIso(0),
        module: 'communication',
        titleVi: 'Hoàn thành hội thoại: Khai thác triệu chứng đau ngực',
        detailVi: 'Tim mạch · Cấu trúc SOCRATES',
      },
      {
        id: 'act-2',
        timestamp: daysAgoIso(1),
        module: 'quiz',
        titleVi: 'Bài kiểm tra Nội khoa đạt 90%',
        detailVi: '9/10 câu chính xác',
      },
      {
        id: 'act-3',
        timestamp: daysAgoIso(1),
        module: 'reading',
        titleVi: 'Đọc hiểu ca lâm sàng: Đau ngực cấp',
        detailVi: 'Đã lưu 2 thuật ngữ trọng tâm',
      },
    ],
  };
}

export class LocalStorageRepository implements ProgressRepository {
  async loadProgress(): Promise<UserProgressState> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createInitialState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw) as UserProgressState;
      const migratedDoctorName =
        !parsed.doctorName || parsed.doctorName === 'Bác sĩ Minh'
          ? 'Dr.Hạnh'
          : parsed.doctorName;
      const today = getTodayDateString();
      if (parsed.lastActiveDate !== today) {
        const lastDate = new Date(parsed.lastActiveDate);
        const currentDate = new Date(today);
        const diffDays = Math.round(
          (currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        const nextState: UserProgressState = {
          ...parsed,
          doctorName: migratedDoctorName,
          todayItemsCompleted: 0,
          streakDays: diffDays === 1 ? parsed.streakDays : diffDays > 1 ? 0 : parsed.streakDays,
          lastActiveDate: today,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        return nextState;
      }
      if (migratedDoctorName !== parsed.doctorName) {
        const nextState: UserProgressState = { ...parsed, doctorName: migratedDoctorName };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        return nextState;
      }
      return parsed;
    } catch {
      return createInitialState();
    }
  }

  async saveProgress(state: UserProgressState): Promise<void> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  async resetProgress(): Promise<UserProgressState> {
    const fresh = createInitialState();
    await this.saveProgress(fresh);
    return fresh;
  }
}

/**
 * SM-2 inspired Spaced Repetition interval calculation.
 */
export function calculateNextSrs(
  existing: SrsCardProgress | undefined,
  vocabId: string,
  rating: SrsRating
): SrsCardProgress {
  const now = new Date();
  const prevEase = existing?.easeFactor ?? 2.5;
  const prevReps = existing?.repetitions ?? 0;
  const prevInterval = existing?.intervalDays ?? 0;

  let easeFactor = prevEase;
  let repetitions = prevReps;
  let intervalDays = prevInterval;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0;
    easeFactor = Math.max(1.3, prevEase - 0.2);
  } else if (rating === 'hard') {
    repetitions = prevReps + 1;
    intervalDays = prevReps === 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
    easeFactor = Math.max(1.3, prevEase - 0.15);
  } else if (rating === 'good') {
    repetitions = prevReps + 1;
    if (prevReps === 0) intervalDays = 1;
    else if (prevReps === 1) intervalDays = 3;
    else intervalDays = Math.round(prevInterval * prevEase);
  } else {
    // easy
    repetitions = prevReps + 1;
    easeFactor = prevEase + 0.15;
    if (prevReps === 0) intervalDays = 3;
    else if (prevReps === 1) intervalDays = 6;
    else intervalDays = Math.round(prevInterval * easeFactor * 1.3);
  }

  const nextReview = new Date(now);
  if (intervalDays === 0) {
    nextReview.setMinutes(nextReview.getMinutes() + 10);
  } else {
    nextReview.setDate(nextReview.getDate() + intervalDays);
  }

  const masteryLevel: SrsCardProgress['masteryLevel'] =
    repetitions >= 2 && intervalDays >= 3 ? 'mastered' : 'learning';

  return {
    vocabId,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    nextReviewAt: nextReview.toISOString(),
    lastReviewedAt: now.toISOString(),
    masteryLevel,
  };
}

export function createActivityLog(
  module: ActivityLogItem['module'],
  titleVi: string,
  detailVi: string
): ActivityLogItem {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    module,
    titleVi,
    detailVi,
  };
}

export function createQuizAttemptRecord(
  specialty: QuizAttempt['specialty'],
  mode: QuizAttempt['mode'],
  score: number,
  total: number
): QuizAttempt {
  return {
    id: `qa-${Date.now()}`,
    date: new Date().toISOString(),
    specialty,
    mode,
    score,
    total,
    percentage: total > 0 ? Math.round((score / total) * 100) : 0,
  };
}
