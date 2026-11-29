import type {
  TutorEvaluation,
  TutorMessage,
  TutorScenario,
  TutorSessionSummary,
} from '../types/medical';

export interface TutorTurnResponse {
  patientMessage: TutorMessage;
  doctorEvaluation: TutorEvaluation;
  nextStageIndex: number;
  isCompleted: boolean;
  sessionSummary?: TutorSessionSummary;
}

/**
 * Clean service interface prepared for future server-side Gemini API (/api/tutor) integration.
 */
export interface TutorService {
  evaluateDoctorTurn(params: {
    scenario: TutorScenario;
    stageIndex: number;
    doctorInput: string;
    history: TutorMessage[];
  }): Promise<TutorTurnResponse>;
}

const GRAMMAR_CHECKS: Array<{
  pattern: RegExp;
  fix: (match: string) => string;
  explanationVi: string;
}> = [
  {
    pattern: /\bhow long do you have\b/i,
    fix: () => 'how long have you had',
    explanationVi:
      'Với triệu chứng bắt đầu trong quá khứ và vẫn còn ở hiện tại, dùng thì hiện tại hoàn thành ("How long have you had...?") thay cho hiện tại đơn.',
  },
  {
    pattern: /\bwhen did it started\b/i,
    fix: () => 'when did it start',
    explanationVi: 'Sau trợ động từ "did", động từ chính giữ nguyên mẫu ("start", không thêm "-ed").',
  },
  {
    pattern: /\bdoes it hurts\b/i,
    fix: () => 'does it hurt',
    explanationVi: 'Sau "does", động từ chính ở dạng nguyên mẫu không chia ("hurt").',
  },
  {
    pattern: /\bi am doctor\b/i,
    fix: () => 'I am a doctor / I am Dr.',
    explanationVi: 'Trước danh từ nghề nghiệp số ít cần mạo từ "a" hoặc dùng danh xưng "Dr. [Tên]".',
  },
  {
    pattern: /\btake a blood test\b/i,
    fix: () => 'order / perform a blood test',
    explanationVi: 'Bác sĩ chỉ định xét nghiệm dùng "order" hoặc "run/perform a blood test" (bệnh nhân mới là "have/get a blood test").',
  },
  {
    pattern: /\bdo you allergy\b/i,
    fix: () => 'are you allergic',
    explanationVi: 'Dùng tính từ "allergic to" ("Are you allergic to any medications?") hoặc danh từ "have any allergies".',
  },
];

function evaluateEnglishQuality(
  input: string,
  stageFocusKeywords: string[],
  sampleProfessional: string,
  sampleProfessionalVi: string,
  coachingNoteVi: string
): TutorEvaluation {
  const trimmed = input.trim();
  const grammarCorrections: TutorEvaluation['grammarCorrections'] = [];

  if (trimmed.length > 0 && trimmed[0] === trimmed[0].toLowerCase() && /[a-z]/.test(trimmed[0])) {
    grammarCorrections.push({
      original: trimmed,
      corrected: trimmed[0].toUpperCase() + trimmed.slice(1),
      explanationVi: 'Nên viết hoa chữ cái đầu câu trong văn bản giao tiếp y khoa chuyên nghiệp.',
    });
  }

  for (const rule of GRAMMAR_CHECKS) {
    const match = trimmed.match(rule.pattern);
    if (match) {
      grammarCorrections.push({
        original: match[0],
        corrected: rule.fix(match[0]),
        explanationVi: rule.explanationVi,
      });
    }
  }

  if (/\bpain\b/i.test(trimmed) && !/\?/.test(trimmed) && trimmed.split(/\s+/).length < 6) {
    grammarCorrections.push({
      original: trimmed,
      corrected: `Could you tell me more about ${trimmed.toLowerCase()}?`,
      explanationVi: 'Khi hỏi bệnh nhân, nên dùng câu hỏi hoàn chỉnh và lịch sự ("Could you...", "Can you...") thay vì cụm từ quá ngắn.',
    });
  }

  const lower = trimmed.toLowerCase();
  const matchedKeywords = stageFocusKeywords.filter((kw) => lower.includes(kw));
  const hasPoliteFrame =
    /\b(could you|can you|please|would you|thank you|sorry|understand|tell me|how|what|where|when|do you|have you|are you)\b/i.test(
      trimmed
    );
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  let score = 68;
  if (matchedKeywords.length > 0) score += 16;
  if (matchedKeywords.length > 1) score += 6;
  if (hasPoliteFrame) score += 6;
  if (wordCount >= 6) score += 4;
  score -= Math.min(18, grammarCorrections.length * 7);
  score = Math.max(45, Math.min(98, score));

  const clinicalNote =
    matchedKeywords.length > 0
      ? `Câu hỏi của bạn bám sát trọng tâm bước này. ${coachingNoteVi}`
      : `Bạn có thể khai thác thêm ý trọng tâm ở bước này. ${coachingNoteVi}`;

  return {
    grammarCorrections,
    naturalExpression: sampleProfessional,
    naturalExpressionVi: sampleProfessionalVi,
    clinicalCommunicationNoteVi: clinicalNote,
    turnScore: score,
  };
}

export class LocalClinicalTutorService implements TutorService {
  async evaluateDoctorTurn({
    scenario,
    stageIndex,
    doctorInput,
    history,
  }: {
    scenario: TutorScenario;
    stageIndex: number;
    doctorInput: string;
    history: TutorMessage[];
  }): Promise<TutorTurnResponse> {
    // Brief natural turn latency simulation
    await new Promise((resolve) => setTimeout(resolve, 350));

    const currentStage =
      scenario.stages[Math.min(stageIndex, scenario.stages.length - 1)];

    const doctorEvaluation = evaluateEnglishQuality(
      doctorInput,
      currentStage.keywords,
      currentStage.sampleProfessionalExpression,
      currentStage.sampleProfessionalExpressionVi,
      currentStage.coachingNoteVi
    );

    const patientMessage: TutorMessage = {
      id: `msg-patient-${Date.now()}`,
      role: 'patient',
      content: currentStage.patientReply,
      vietnameseHint: currentStage.patientReplyVi,
      timestamp: new Date().toISOString(),
    };

    const nextStageIndex = stageIndex + 1;
    const isCompleted = nextStageIndex >= scenario.stages.length;

    let sessionSummary: TutorSessionSummary | undefined;
    if (isCompleted) {
      const prevScores = history
        .filter((m) => m.role === 'doctor' && m.evaluation)
        .map((m) => m.evaluation!.turnScore);
      const allScores = [...prevScores, doctorEvaluation.turnScore];
      const overallScore = Math.round(
        allScores.reduce((acc, v) => acc + v, 0) / allScores.length
      );

      sessionSummary = {
        scenarioId: scenario.id,
        overallScore,
        strengthsVi: [
          'Duy trì được mạch hỏi bệnh theo trình tự lâm sàng rõ ràng.',
          'Sử dụng các cụm từ giao tiếp dễ hiểu với người bệnh thay vì lạm dụng thuật ngữ hàn lâm.',
        ],
        improvementsVi: [
          'Ôn lại mẫu câu gợi ý tự nhiên (Natural Professional Expressions) ở từng lượt để tăng độ trôi chảy khi thi OSCE hoặc khám trực tiếp.',
          'Chú ý cấu trúc thì hiện tại hoàn thành ("How long have you had...") khi hỏi thời gian kéo dài triệu chứng.',
        ],
        medicalSafetyNoteVi:
          'Lưu ý an toàn y khoa: Điểm số và nhận xét trên chỉ đánh giá kỹ năng ngôn ngữ tiếng Anh trong tình huống giáo dục mô phỏng, không phải thẩm định phác đồ chẩn đoán hoặc điều trị thực tế.',
      };
    }

    return {
      patientMessage,
      doctorEvaluation,
      nextStageIndex,
      isCompleted,
      sessionSummary,
    };
  }
}

export const tutorService: TutorService = new LocalClinicalTutorService();
