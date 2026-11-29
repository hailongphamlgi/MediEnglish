import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { SPECIALTY_MAP } from '../data/specialties';
import { TUTOR_SCENARIOS } from '../data/tutorScenarios';
import { useLearningProgress } from '../context/LearningContext';
import { tutorService } from '../services/tutorService';
import { SpeakButton } from '../components/SpeechControls';
import type {
  TutorMessage,
  TutorScenario,
  TutorSessionSummary,
} from '../types/medical';

export function TutorView() {
  const { progress, markTutorCompleted } = useLearningProgress();

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    TUTOR_SCENARIOS[0].id
  );
  const activeScenario: TutorScenario =
    TUTOR_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? TUTOR_SCENARIOS[0];

  const [messages, setMessages] = useState<TutorMessage[]>(() => [
    {
      id: 'init-0',
      role: 'patient',
      content: TUTOR_SCENARIOS[0].initialPatientMessage,
      vietnameseHint: TUTOR_SCENARIOS[0].initialPatientMessageVi,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [stageIndex, setStageIndex] = useState(0);
  const [doctorInput, setDoctorInput] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [sessionSummary, setSessionSummary] = useState<TutorSessionSummary | null>(null);

  const startScenario = (scenario: TutorScenario) => {
    setSelectedScenarioId(scenario.id);
    setMessages([
      {
        id: `init-${scenario.id}-${Date.now()}`,
        role: 'patient',
        content: scenario.initialPatientMessage,
        vietnameseHint: scenario.initialPatientMessageVi,
        timestamp: new Date().toISOString(),
      },
    ]);
    setStageIndex(0);
    setDoctorInput('');
    setSessionSummary(null);
  };

  const currentStageRule =
    activeScenario.stages[
      Math.min(stageIndex, activeScenario.stages.length - 1)
    ];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = doctorInput.trim();
    if (!trimmed || isEvaluating || sessionSummary) return;

    const doctorMsgId = `doc-${Date.now()}`;
    const pendingDoctorMsg: TutorMessage = {
      id: doctorMsgId,
      role: 'doctor',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, pendingDoctorMsg];
    setMessages(nextHistory);
    setDoctorInput('');
    setIsEvaluating(true);

    try {
      const result = await tutorService.evaluateDoctorTurn({
        scenario: activeScenario,
        stageIndex,
        doctorInput: trimmed,
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev.map((m) =>
          m.id === doctorMsgId ? { ...m, evaluation: result.doctorEvaluation } : m
        ),
        result.patientMessage,
      ]);
      setStageIndex(result.nextStageIndex);

      if (result.isCompleted && result.sessionSummary) {
        setSessionSummary(result.sessionSummary);
        markTutorCompleted(
          activeScenario.id,
          activeScenario.titleVi,
          result.sessionSummary.overallScore
        );
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const applySamplePrompt = () => {
    if (!currentStageRule || sessionSummary) return;
    setDoctorInput(currentStageRule.sampleProfessionalExpression);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Gia sư AI Giao tiếp Lâm sàng (AI Medical English Tutor)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Bạn đóng vai Bác sĩ, hệ thống đóng vai Bệnh nhân giả định. Mỗi câu trả lời được kiểm tra ngữ pháp, gợi ý diễn đạt chuyên nghiệp và giải thích bằng tiếng Việt.
          </p>
        </div>

        <button
          type="button"
          onClick={() => startScenario(activeScenario)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-navy-900 hover:border-teal-600 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Khởi động lại ca bệnh</span>
        </button>
      </div>

      {/* Mandatory Medical Safety & Unreviewed AI Notice */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-amber-950 space-y-1">
          <div className="font-semibold">
            Tuyên bố An toàn Y khoa & Nhãn nội dung mô phỏng (Unreviewed Simulation Notice)
          </div>
          <p>
            Đây là môi trường mô phỏng ngôn ngữ (kịch bản giả định phi danh tính, sẵn sàng kết nối Gemini API ở giai đoạn tiếp theo). Mọi nhận xét chỉ đánh giá <strong>ngữ pháp, từ vựng và kỹ năng giao tiếp tiếng Anh</strong> — tách biệt hoàn toàn với quyết định chẩn đoán hoặc điều trị lâm sàng.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scenario Picker & Objectives (4 cols) */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            <div className="p-4">
              <h2 className="text-sm font-bold text-navy-900">Chọn kịch bản lâm sàng</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {TUTOR_SCENARIOS.length} tình huống đóng vai chuẩn OSCE
              </p>
            </div>
            {TUTOR_SCENARIOS.map((sc) => {
              const selected = sc.id === activeScenario.id;
              const done = progress.completedTutorScenarios.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => startScenario(sc)}
                  className={`w-full text-left p-4 transition-colors ${
                    selected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-teal-700">
                      {SPECIALTY_MAP[sc.specialty]?.nameVi} · {sc.difficulty}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Đã tập</span>
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-navy-900">
                    {sc.titleVi}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{sc.patientAlias}</div>
                </button>
              );
            })}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-navy-900">Mục tiêu giao tiếp ca này</h3>
            <p className="text-xs text-slate-600">
              <strong className="text-navy-900">Lý do đến khám: </strong>
              {activeScenario.chiefComplaintVi}
            </p>
            <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
              {activeScenario.learningObjectivesVi.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 pt-2 border-t border-slate-100">
              Nguồn: {activeScenario.source}
            </p>
          </div>
        </aside>

        {/* Roleplay Chat & Language Feedback (8 cols) */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col">
          {/* Chat Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs text-teal-700 font-medium">
                <Bot className="h-4 w-4" />
                <span>Vai bệnh nhân: {activeScenario.patientAlias}</span>
              </div>
              <h2 className="text-base font-bold text-navy-900 mt-0.5">
                {activeScenario.titleEn}
              </h2>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-500">
              Lượt {Math.min(stageIndex + 1, activeScenario.stages.length)} /{' '}
              {activeScenario.stages.length}
            </div>
          </div>

          {/* Conversation Stream */}
          <div className="p-4 sm:p-5 space-y-5 max-h-[560px] overflow-y-auto">
            {messages.map((msg) => {
              const isDoctor = msg.role === 'doctor';
              return (
                <div key={msg.id} className="space-y-2.5">
                  <div
                    className={`rounded-xl border p-4 ${
                      isDoctor
                        ? 'bg-navy-50/60 border-navy-100 ml-0 sm:ml-8'
                        : 'bg-slate-50 border-slate-200 mr-0 sm:mr-8'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`text-xs font-semibold ${
                          isDoctor ? 'text-navy-900' : 'text-teal-700'
                        }`}
                      >
                        {isDoctor ? 'Bạn (Bác sĩ)' : 'Bệnh nhân mô phỏng'}
                      </span>
                      <SpeakButton
                        text={msg.content}
                        itemId={`tutor-msg-${msg.id}`}
                        label="Nghe"
                        compact
                      />
                    </div>
                    <p className="text-sm text-slate-900 leading-relaxed">{msg.content}</p>
                    {msg.vietnameseHint && (
                      <p className="text-xs text-slate-500 mt-1.5">{msg.vietnameseHint}</p>
                    )}
                  </div>

                  {/* Per-turn Language Evaluation Card */}
                  {isDoctor && msg.evaluation && (
                    <div className="ml-0 sm:ml-8 rounded-xl border border-teal-200 bg-teal-50/40 p-4 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-navy-900">
                          Nhận xét Ngôn ngữ (Chưa phải đánh giá y khoa)
                        </span>
                        <span className="font-mono tabular-nums font-bold text-teal-700">
                          Điểm diễn đạt: {msg.evaluation.turnScore}/100
                        </span>
                      </div>

                      {msg.evaluation.grammarCorrections.length > 0 ? (
                        <div className="space-y-1.5">
                          {msg.evaluation.grammarCorrections.map((corr, idx) => (
                            <div key={idx} className="bg-white border border-slate-200 rounded-lg p-2.5">
                              <div className="text-rose-700 line-through">{corr.original}</div>
                              <div className="text-emerald-800 font-semibold mt-0.5">
                                → {corr.corrected}
                              </div>
                              <p className="text-slate-600 mt-1">{corr.explanationVi}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-emerald-800 font-medium">
                          Ngữ pháp câu này rõ ràng, không phát hiện lỗi cơ bản.
                        </p>
                      )}

                      <div className="pt-1 space-y-1">
                        <div className="font-semibold text-navy-900">
                          Gợi ý cách diễn đạt tự nhiên hơn:
                        </div>
                        <p className="text-slate-900 font-medium">
                          “{msg.evaluation.naturalExpression}”
                        </p>
                        <p className="text-slate-600">
                          {msg.evaluation.naturalExpressionVi}
                        </p>
                      </div>

                      <p className="text-slate-600 pt-1 border-t border-teal-100">
                        {msg.evaluation.clinicalCommunicationNoteVi}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}

            {isEvaluating && (
              <div className="text-xs text-slate-500 italic px-2">
                Bệnh nhân đang phản hồi và hệ thống đang phân tích ngôn ngữ...
              </div>
            )}
          </div>

          {/* Session Summary or Input Composer */}
          {sessionSummary ? (
            <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-navy-900">
                    Tổng kết phiên thực hành giao tiếp
                  </h3>
                  <p className="text-xs text-slate-500">
                    Đánh giá năng lực diễn đạt tiếng Anh qua {activeScenario.stages.length} bước hỏi bệnh
                  </p>
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-teal-700">
                  {sessionSummary.overallScore} / 100
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                  <div className="font-semibold text-emerald-800">Điểm mạnh nổi bật</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {sessionSummary.strengthsVi.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-1.5">
                  <div className="font-semibold text-navy-900">Gợi ý cải thiện</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {sessionSummary.improvementsVi.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="text-xs text-slate-500">{sessionSummary.medicalSafetyNoteVi}</p>

              <button
                type="button"
                onClick={() => startScenario(activeScenario)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium hover:bg-navy-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Luyện lại kịch bản này</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSendMessage}
              className="p-4 sm:p-5 border-t border-slate-200 space-y-3 bg-slate-50/50"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  <strong className="text-navy-900">Gợi ý bước hiện tại: </strong>
                  {currentStageRule.expectedFocusVi}
                </span>
                <button
                  type="button"
                  onClick={applySamplePrompt}
                  className="inline-flex items-center gap-1 text-teal-700 font-medium hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Chèn câu mẫu chuyên nghiệp</span>
                </button>
              </div>

              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={doctorInput}
                  onChange={(e) => setDoctorInput(e.target.value)}
                  placeholder="Nhập câu hỏi hoặc lời giải thích tiếng Anh của bác sĩ..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
                />
                <button
                  type="submit"
                  disabled={!doctorInput.trim() || isEvaluating}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium hover:bg-navy-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Gửi</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
