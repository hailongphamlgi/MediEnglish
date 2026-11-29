import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Search,
} from 'lucide-react';
import { CLINICAL_DIALOGUES, DIALOGUE_TOPICS } from '../data/dialogues';
import { SPECIALTIES, SPECIALTY_MAP } from '../data/specialties';
import { useLearningProgress } from '../context/LearningContext';
import { SpeakButton } from '../components/SpeechControls';
import type { DialogueTopicId, SpecialtyId } from '../types/medical';

interface CommunicationViewProps {
  initialSpecialty?: SpecialtyId | 'all';
}

export function CommunicationView({ initialSpecialty = 'all' }: CommunicationViewProps) {
  const { progress, markDialogueCompleted } = useLearningProgress();

  const [selectedTopic, setSelectedTopic] = useState<DialogueTopicId | 'all'>('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState<SpecialtyId | 'all'>(
    initialSpecialty
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDialogueId, setActiveDialogueId] = useState<string>(
    CLINICAL_DIALOGUES[0].id
  );
  const [showTranslations, setShowTranslations] = useState(true);

  useEffect(() => {
    setSelectedSpecialty(initialSpecialty);
  }, [initialSpecialty]);

  const filteredDialogues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CLINICAL_DIALOGUES.filter((dlg) => {
      if (selectedTopic !== 'all' && dlg.topic !== selectedTopic) return false;
      if (selectedSpecialty !== 'all' && dlg.specialty !== selectedSpecialty) return false;
      if (!q) return true;
      return (
        dlg.titleEn.toLowerCase().includes(q) ||
        dlg.titleVi.toLowerCase().includes(q) ||
        dlg.turns.some(
          (t) =>
            t.english.toLowerCase().includes(q) || t.vietnamese.toLowerCase().includes(q)
        )
      );
    });
  }, [searchQuery, selectedSpecialty, selectedTopic]);

  const activeDialogue =
    filteredDialogues.find((d) => d.id === activeDialogueId) ?? filteredDialogues[0];

  const isCompleted = activeDialogue
    ? progress.completedDialogueIds.includes(activeDialogue.id)
    : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Giao tiếp Lâm sàng (Clinical Communication)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Luyện hội thoại bác sĩ – bệnh nhân qua 7 tình huống thực tế kèm bản dịch tiếng Việt, phát âm từng câu và cụm từ chuyên dụng.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTranslations((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-navy-900 hover:border-teal-600 hover:text-teal-700 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          {showTranslations ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{showTranslations ? 'Ẩn bản dịch tiếng Việt' : 'Hiện bản dịch tiếng Việt'}</span>
        </button>
      </div>

      {/* Topic Filter Tabs + Search */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTopic('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedTopic === 'all'
                ? 'bg-navy-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả 7 chủ đề
          </button>
          {DIALOGUE_TOPICS.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => setSelectedTopic(topic.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                selectedTopic === topic.id
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {topic.labelVi}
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
              placeholder="Tìm chủ đề hội thoại hoặc mẫu câu tiếng Anh..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600"
            />
          </div>
          <div className="sm:col-span-5">
            <select
              aria-label="Lọc theo chuyên khoa"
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

      {filteredDialogues.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Không tìm thấy đoạn hội thoại phù hợp với điều kiện lọc.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic('all');
              setSelectedSpecialty('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-medium hover:bg-navy-800"
          >
            Xem toàn bộ hội thoại
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Dialogue List (4 cols) */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {filteredDialogues.map((dlg) => {
              const selected = activeDialogue?.id === dlg.id;
              const done = progress.completedDialogueIds.includes(dlg.id);
              const topicMeta = DIALOGUE_TOPICS.find((t) => t.id === dlg.topic);

              return (
                <button
                  key={dlg.id}
                  type="button"
                  onClick={() => setActiveDialogueId(dlg.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    selected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-teal-700">
                      {topicMeta?.labelVi}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Đã học</span>
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-navy-900">
                    {dlg.titleVi}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{dlg.titleEn}</div>
                </button>
              );
            })}
          </aside>

          {/* Active Dialogue Reader (8 cols) */}
          {activeDialogue && (
            <div className="lg:col-span-8 space-y-6">
              <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      <span className="font-medium text-teal-700">
                        {SPECIALTY_MAP[activeDialogue.specialty]?.nameVi}
                      </span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{activeDialogue.patientProfileVi}</span>
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">
                      {activeDialogue.titleVi}
                    </h2>
                    <p className="text-xs text-slate-500">{activeDialogue.titleEn}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      markDialogueCompleted(
                        activeDialogue.id,
                        activeDialogue.titleVi,
                        SPECIALTY_MAP[activeDialogue.specialty]?.nameVi ?? 'Lâm sàng'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isCompleted
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-navy-900 text-white hover:bg-navy-800'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{isCompleted ? 'Đã hoàn thành bài học' : 'Đánh dấu hoàn thành'}</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3.5 leading-relaxed">
                  <strong className="text-navy-900">Bối cảnh lâm sàng: </strong>
                  {activeDialogue.contextVi}
                </p>

                {/* Conversation Turns */}
                <div className="divide-y divide-slate-100">
                  {activeDialogue.turns.map((turn) => {
                    const isDoctor = turn.speaker === 'Doctor';
                    return (
                      <div key={turn.id} className="py-4 first:pt-2 last:pb-2 space-y-2">
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`text-xs font-semibold ${
                              isDoctor ? 'text-navy-900' : 'text-teal-700'
                            }`}
                          >
                            {turn.speakerLabelVi} ({turn.speaker})
                          </span>
                          <SpeakButton
                            text={turn.english}
                            itemId={`dlg-${activeDialogue.id}-${turn.id}`}
                            label="Nghe câu"
                            compact
                          />
                        </div>
                        <p className="text-sm sm:text-base text-slate-900 leading-relaxed font-medium">
                          {turn.english}
                        </p>
                        {showTranslations && (
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {turn.vietnamese}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-400">
                  Nguồn tham khảo: {activeDialogue.source}
                </div>
              </article>

              {/* Useful Expressions Deck */}
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-navy-900">
                    Cụm từ & Mẫu câu hữu ích (Useful Expressions)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ghi nhớ và áp dụng ngay trong giao tiếp khám chữa bệnh thực tế
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {activeDialogue.usefulExpressions.map((expr, idx) => (
                    <div
                      key={`${activeDialogue.id}-expr-${idx}`}
                      className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-navy-900">
                          {expr.phraseEn}
                        </div>
                        {expr.ipa && (
                          <div className="font-mono text-xs text-slate-500">{expr.ipa}</div>
                        )}
                        <div className="text-xs sm:text-sm font-medium text-teal-700">
                          {expr.meaningVi}
                        </div>
                        <p className="text-xs text-slate-600">{expr.usageNoteVi}</p>
                      </div>
                      <SpeakButton
                        text={expr.phraseEn}
                        itemId={`expr-${activeDialogue.id}-${idx}`}
                        label="Phát âm"
                        compact
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
