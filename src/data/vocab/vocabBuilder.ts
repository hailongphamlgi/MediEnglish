import type { SpecialtyId, VocabularyItem, WordType } from '../../types/medical';
import { resolveVocabImageUrl } from '../../utils/vocabVisuals';

export interface CuratedSeedTerm {
  id?: string;
  term: string;
  ipa: string;
  partOfSpeech: WordType;
  vietnameseMeaning: string;
  exampleEn: string;
  exampleVi: string;
  clinicalNoteVi: string;
  source?: string;
}

export interface ModifierAxis {
  en: string;
  viPrefix?: string;
  viSuffix?: string;
  ipa: string;
  noteVi?: string;
}

export interface BaseConcept {
  en: string;
  vi: string;
  ipa: string;
  pos?: WordType;
  domainVi?: string;
}

const TOKEN_IPA: Record<string, string> = {
  acute: 'əˈkjuːt',
  chronic: 'ˈkrɒnɪk',
  recurrent: 'rɪˈkɜːrənt',
  mild: 'maɪld',
  moderate: 'ˈmɒdərət',
  severe: 'sɪˈvɪər',
  bilateral: 'baɪˈlætərəl',
  unilateral: 'ˌjuːnɪˈlætərəl',
  left: 'lɛft',
  right: 'raɪt',
  primary: 'ˈpraɪmeri',
  secondary: 'ˈsɛkəndɛri',
  idiopathic: 'ˌɪdiəˈpæθɪk',
  congenital: 'kənˈdʒɛnɪtəl',
  refractory: 'rɪˈfræktəri',
  symptomatic: 'ˌsɪmptəˈmætɪk',
  asymptomatic: 'ˌeɪsɪmptəˈmætɪk',
  stable: 'ˈsteɪbəl',
  unstable: 'ʌnˈsteɪbəl',
  ischemic: 'ɪˈskiːmɪk',
  hypertensive: 'ˌhaɪpərˈtɛnsɪv',
  valvular: 'ˈvælvjʊlər',
  paroxysmal: 'ˌpærəkˈsɪzməl',
  persistent: 'pərˈsɪstənt',
  systolic: 'sɪˈstɒlɪk',
  diastolic: 'ˌdaɪəˈstɒlɪk',
  focal: 'ˈfoʊkəl',
  generalized: 'ˈdʒɛnərəlaɪzd',
  progressive: 'prəˈɡrɛsɪv',
  neonatal: 'ˌniːoʊˈneɪtəl',
  infantile: 'ˈɪnfəntaɪl',
  pediatric: 'ˌpiːdiˈætrɪk',
  adolescent: 'ˌædəˈlɛsənt',
  antepartum: 'ˌæntiˈpɑːrtəm',
  intrapartum: 'ˌɪntrəˈpɑːrtəm',
  postpartum: 'ˌpoʊstˈpɑːrtəm',
  laparoscopic: 'ˌlæpərəˈskɒpɪk',
  open: 'ˈoʊpən',
  emergency: 'ɪˈmɜːrdʒənsi',
  elective: 'ɪˈlɛktɪv',
  preoperative: 'ˌpriːˈɒpərətɪv',
  intraoperative: 'ˌɪntrəˈɒpərətɪv',
  postoperative: 'ˌpoʊstˈɒpərətɪv',
  contrast: 'ˈkɒntræst',
  noncontrast: 'nɒnˈkɒntræst',
  serum: 'ˈsɪərəm',
  plasma: 'ˈplæzmə',
  arterial: 'ɑːrˈtɪəriəl',
  venous: 'ˈviːnəs',
  elevated: 'ˈɛlɪveɪtɪd',
  decreased: 'dɪˈkriːst',
  baseline: 'ˈbeɪslaɪn',
  serial: 'ˈsɪəriəl',
};

export function approximatePhraseIpa(phrase: string, fallbackIpa?: string): string {
  if (fallbackIpa) return fallbackIpa;
  const words = phrase
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const mapped = words.map((w) => TOKEN_IPA[w] ?? w);
  return `/${mapped.join(' ')}/`;
}

export function buildCuratedItems(
  specialty: SpecialtyId,
  prefix: string,
  defaultSource: string,
  items: CuratedSeedTerm[]
): VocabularyItem[] {
  return items.map((item, idx) => {
    const id = item.id ?? `${prefix}-core-${idx + 1}`;
    return {
      id,
      term: item.term,
      ipa: item.ipa,
      partOfSpeech: item.partOfSpeech,
      vietnameseMeaning: item.vietnameseMeaning,
      specialty,
      exampleEn: item.exampleEn,
      exampleVi: item.exampleVi,
      clinicalNoteVi: item.clinicalNoteVi,
      source: item.source ?? defaultSource,
      imageUrl: resolveVocabImageUrl(id),
    };
  });
}

export interface MatrixGroupConfig {
  modifiers: ModifierAxis[];
  concepts: BaseConcept[];
  exampleTemplateEn: (term: string, concept: BaseConcept, mod: ModifierAxis) => string;
  exampleTemplateVi: (viMeaning: string, concept: BaseConcept, mod: ModifierAxis) => string;
  noteTemplateVi: (term: string, concept: BaseConcept, mod: ModifierAxis) => string;
  pos?: WordType;
}

export function buildSpecialtyVocabulary(params: {
  specialty: SpecialtyId;
  idPrefix: string;
  defaultSource: string;
  targetCount: number;
  coreItems: CuratedSeedTerm[];
  matrixGroups: MatrixGroupConfig[];
}): VocabularyItem[] {
  const { specialty, idPrefix, defaultSource, targetCount, coreItems, matrixGroups } = params;
  const result: VocabularyItem[] = buildCuratedItems(
    specialty,
    idPrefix,
    defaultSource,
    coreItems
  );
  const seenTerms = new Set(result.map((r) => r.term.toLowerCase()));

  let seq = 1;
  for (const group of matrixGroups) {
    for (const concept of group.concepts) {
      for (const mod of group.modifiers) {
        if (result.length >= targetCount) break;
        const term = mod.en.includes('{term}')
          ? mod.en.replace('{term}', concept.en)
          : `${mod.en} ${concept.en}`.replace(/\s+/g, ' ').trim();

        const key = term.toLowerCase();
        if (seenTerms.has(key)) continue;
        seenTerms.add(key);

        const viMeaning = [mod.viPrefix, concept.vi, mod.viSuffix]
          .filter(Boolean)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();

        const ipa = mod.ipa.includes('{ipa}')
          ? mod.ipa.replace('{ipa}', concept.ipa.replace(/^\/|\/$/g, ''))
          : `/${mod.ipa.replace(/^\/|\/$/g, '')} ${concept.ipa.replace(/^\/|\/$/g, '')}/`;

        result.push({
          id: `${idPrefix}-m-${seq++}`,
          term,
          ipa,
          partOfSpeech: group.pos ?? concept.pos ?? 'phrase',
          vietnameseMeaning:
            viMeaning.charAt(0).toUpperCase() + viMeaning.slice(1),
          specialty,
          exampleEn: group.exampleTemplateEn(term, concept, mod),
          exampleVi: group.exampleTemplateVi(viMeaning, concept, mod),
          clinicalNoteVi:
            mod.noteVi ?? group.noteTemplateVi(term, concept, mod),
          source: defaultSource,
        });
      }
      if (result.length >= targetCount) break;
    }
    if (result.length >= targetCount) break;
  }

  return result.slice(0, targetCount);
}
