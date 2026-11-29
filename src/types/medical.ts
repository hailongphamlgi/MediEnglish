export type ActiveSection =
  | 'dashboard'
  | 'vocabulary'
  | 'communication'
  | 'reading'
  | 'quiz'
  | 'tutor'
  | 'specialties';

export type SpecialtyId =
  | 'internal-medicine'
  | 'cardiology'
  | 'neurology'
  | 'pediatrics'
  | 'ob-gyn'
  | 'surgery'
  | 'emergency-medicine'
  | 'radiology'
  | 'laboratory-medicine';

export interface SpecialtyInfo {
  id: SpecialtyId;
  nameEn: string;
  nameVi: string;
  shortDescVi: string;
  keyFocusVi: string[];
  referenceSource: string;
}

export type WordType = 'noun' | 'verb' | 'adjective' | 'abbreviation' | 'phrase';

export interface VocabularyItem {
  id: string;
  term: string;
  ipa: string;
  partOfSpeech: WordType;
  vietnameseMeaning: string;
  specialty: SpecialtyId;
  exampleEn: string;
  exampleVi: string;
  clinicalNoteVi: string;
  source: string;
  imageUrl?: string;
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardProgress {
  vocabId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string; // ISO date string
  lastReviewedAt: string;
  masteryLevel: 'new' | 'learning' | 'mastered';
}

export type DialogueTopicId =
  | 'greeting'
  | 'medical-history'
  | 'symptoms'
  | 'physical-exam'
  | 'test-results'
  | 'medical-instructions'
  | 'discharge';

export interface DialogueTopicMeta {
  id: DialogueTopicId;
  labelVi: string;
  labelEn: string;
}

export interface DialogueTurn {
  id: string;
  speaker: 'Doctor' | 'Patient';
  speakerLabelVi: string;
  english: string;
  vietnamese: string;
}

export interface UsefulExpression {
  phraseEn: string;
  ipa?: string;
  meaningVi: string;
  usageNoteVi: string;
}

export interface ClinicalDialogue {
  id: string;
  topic: DialogueTopicId;
  specialty: SpecialtyId;
  titleEn: string;
  titleVi: string;
  patientProfileVi: string;
  contextVi: string;
  turns: DialogueTurn[];
  usefulExpressions: UsefulExpression[];
  source: string;
}

export type ReadingType = 'case_description' | 'medical_report' | 'lab_terminology';

export interface ReadingHighlightedTerm {
  key: string;
  term: string;
  ipa: string;
  partOfSpeech: WordType;
  vietnameseMeaning: string;
  explanationVi: string;
  vocabId?: string;
}

export interface LabValueRow {
  parameter: string;
  parameterVi: string;
  result: string;
  referenceRange: string;
  interpretation: 'Normal' | 'Elevated' | 'Decreased';
  interpretationVi: string;
}

export interface ReadingQuestion {
  id: string;
  questionEn: string;
  questionVi: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface ReadingPassage {
  id: string;
  type: ReadingType;
  specialty: SpecialtyId;
  titleEn: string;
  titleVi: string;
  summaryVi: string;
  paragraphs: string[]; // supports [[termKey|displayText]] inline markers
  highlightedTerms: Record<string, ReadingHighlightedTerm>;
  labValues?: LabValueRow[];
  questions: ReadingQuestion[];
  source: string;
}

export type QuizQuestionType = 'multiple_choice' | 'fill_blank' | 'matching';

export interface MultipleChoiceQuizQuestion {
  id: string;
  type: 'multiple_choice';
  specialty: SpecialtyId;
  promptEn: string;
  promptVi: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
  source: string;
}

export interface FillBlankQuizQuestion {
  id: string;
  type: 'fill_blank';
  specialty: SpecialtyId;
  sentenceBefore: string;
  sentenceAfter: string;
  hintVi: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  wordBank?: string[];
  explanationVi: string;
  source: string;
}

export interface MatchingPair {
  id: string;
  english: string;
  vietnamese: string;
}

export interface MatchingQuizQuestion {
  id: string;
  type: 'matching';
  specialty: SpecialtyId;
  promptVi: string;
  pairs: MatchingPair[];
  explanationVi: string;
  source: string;
}

export type QuizQuestion =
  | MultipleChoiceQuizQuestion
  | FillBlankQuizQuestion
  | MatchingQuizQuestion;

export interface QuizAttempt {
  id: string;
  date: string;
  specialty: SpecialtyId | 'all';
  mode: QuizQuestionType | 'mixed';
  score: number;
  total: number;
  percentage: number;
}

export interface TutorEvaluation {
  grammarCorrections: {
    original: string;
    corrected: string;
    explanationVi: string;
  }[];
  naturalExpression: string;
  naturalExpressionVi: string;
  clinicalCommunicationNoteVi: string;
  turnScore: number; // 0-100 linguistic quality
}

export interface TutorMessage {
  id: string;
  role: 'doctor' | 'patient';
  content: string;
  vietnameseHint?: string;
  timestamp: string;
  evaluation?: TutorEvaluation;
}

export interface TutorStageRule {
  stageIndex: number;
  expectedFocusVi: string;
  keywords: string[];
  patientReply: string;
  patientReplyVi: string;
  sampleProfessionalExpression: string;
  sampleProfessionalExpressionVi: string;
  coachingNoteVi: string;
}

export interface TutorScenario {
  id: string;
  specialty: SpecialtyId;
  titleEn: string;
  titleVi: string;
  difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
  patientAlias: string; // Fictionalized, non-identifying
  chiefComplaintEn: string;
  chiefComplaintVi: string;
  learningObjectivesVi: string[];
  initialPatientMessage: string;
  initialPatientMessageVi: string;
  stages: TutorStageRule[];
  source: string;
}

export interface TutorSessionSummary {
  scenarioId: string;
  overallScore: number;
  strengthsVi: string[];
  improvementsVi: string[];
  medicalSafetyNoteVi: string;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  module: ActiveSection;
  titleVi: string;
  detailVi: string;
}

export interface UserProgressState {
  doctorName: string;
  dailyGoalTarget: number;
  todayItemsCompleted: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  favoriteVocabIds: string[];
  srsProgress: Record<string, SrsCardProgress>;
  completedDialogueIds: string[];
  completedReadingIds: string[];
  quizAttempts: QuizAttempt[];
  completedTutorScenarios: string[];
  recentActivities: ActivityLogItem[];
}
