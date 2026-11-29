import type { SpecialtyId } from '../types/medical';

export type VisualArchetype =
  | 'ecg-ischemia'
  | 'ecg-rhythm'
  | 'heart-valve'
  | 'vascular-lumen'
  | 'lung-alveoli'
  | 'lung-pleura'
  | 'brain-cortex'
  | 'nerve-pathway'
  | 'eye-cranial'
  | 'peds-growth'
  | 'peds-airway'
  | 'obgyn-uterus'
  | 'obgyn-fetal'
  | 'gi-stomach'
  | 'gi-liver'
  | 'renal-kidney'
  | 'endocrine-thyroid'
  | 'ortho-joint'
  | 'surgery-procedure'
  | 'radiology-slice'
  | 'lab-assay'
  | 'shock-monitor';

/**
 * Only 6 flagship terms receive the 6 raster generated medical illustrations so no image is duplicated.
 */
export const FLAGSHIP_GENERATED_IMAGES: Record<string, string> = {
  'voc-card-1': '/src/assets/images/vocab_cardiology_heart_1795923866892.jpg',
  'voc-im-1': '/src/assets/images/vocab_respiratory_lungs_1795923865815.jpg',
  'voc-neuro-1': '/src/assets/images/vocab_neurology_brain_1795923868626.jpg',
  'voc-surg-1': '/src/assets/images/vocab_surgery_instruments_1795923867732.jpg',
  'voc-rad-1': '/src/assets/images/vocab_radiology_scan_1795923869841.jpg',
  'voc-lab-1': '/src/assets/images/vocab_laboratory_hematology_1795923869762.jpg',
};

export function resolveVocabImageUrl(id: string): string | undefined {
  return FLAGSHIP_GENERATED_IMAGES[id];
}

export function resolveVisualArchetype(
  term: string,
  specialty: SpecialtyId
): VisualArchetype {
  const t = term.toLowerCase();

  if (/\b(myocardial|infarction|angina|coronary|st-segment|troponin|ischemic|vasospasm)\b/.test(t)) {
    return 'ecg-ischemia';
  }
  if (/\b(fibrillation|flutter|tachycardia|bradycardia|arrhythmia|block|palpitations|syncope|defibrillation)\b/.test(t)) {
    return 'ecg-rhythm';
  }
  if (/\b(mitral|aortic stenosis|aortic regurgitation|tricuspid|murmur|valvular|tamponade|pericard|endocard|cardiomyopathy|heart failure|ejection|hypertrophy|septal|cardiomegaly)\b/.test(t)) {
    return 'heart-valve';
  }
  if (/\b(thrombosis|dissection|aneurysm|claudication|peripheral artery|jugular|hypertension|hypotension|atheroma|vascular|endarterectomy|bypass)\b/.test(t)) {
    return 'vascular-lumen';
  }
  if (/\b(pneumothorax|hemothorax|pleural|flail chest|thoracostomy|pneumonectomy|lobectomy)\b/.test(t)) {
    return 'lung-pleura';
  }
  if (/\b(bronch|pneumonia|asthma|dyspnea|orthopnea|consolidation|atelectasis|nodule|ground-glass|interstitial|respiratory|inhalation|apnea|pulmonary embolism|pulmonary edema)\b/.test(t)) {
    return 'lung-alveoli';
  }
  if (/\b(stroke|ischemic attack|hemorrhage|hematoma|seizure|epilep|migraine|headache|meningitis|encephalitis|coma|cerebral|hydrocephalus|midline|mass effect|craniotomy|brain)\b/.test(t)) {
    return 'brain-cortex';
  }
  if (/\b(photophobia|diplopia|nystagmus|ptosis|conjunctivitis)\b/.test(t)) {
    return 'eye-cranial';
  }
  if (/\b(paresthesia|hemiparesis|dysarthria|aphasia|ataxia|vertigo|tremor|parkinson|myasthenia|guillain|neuropathy|carpal|radiculopathy|plexopathy|bell palsy|cranial nerve|spasticity|hyperreflexia|fasciculation|nuchal)\b/.test(t)) {
    return 'nerve-pathway';
  }
  if (/\b(croup|stridor|otitis|tonsillitis|pharyngitis|nasal flaring|chest indrawing|pertussis|oral thrush)\b/.test(t)) {
    return 'peds-airway';
  }
  if (/\b(fontanelle|immunization|failure to thrive|developmental|kawasaki|hand-foot|varicella|measles|scarlet|enuresis|omphalitis|diaper|neonatal|infantile|childhood|adolescent)\b/.test(t)) {
    return 'peds-growth';
  }
  if (/\b(fetal|oligohydramnios|polyhydramnios|breech|cephalic|dystocia|umbilical|primigravida|gestational age|hyperemesis)\b/.test(t)) {
    return 'obgyn-fetal';
  }
  if (/\b(preeclampsia|placenta|preterm|postpartum|antepartum|intrapartum|uterine|contractions|ectopic|chorioamnionitis|cervical|cesarean|vaginal|endometriosis|leiomyoma|ovary|ovarian|pelvic inflammatory|mastitis|lochia|rh isoimmunization|gestational)\b/.test(t)) {
    return 'obgyn-uterus';
  }
  if (/\b(hepat|cirrhosis|cholecyst|bilirubin|icterus|steatosis|gallbladder|splen|ascites)\b/.test(t)) {
    return 'gi-liver';
  }
  if (/\b(gastr|peptic|ulcer|pancrea|bowel|colon|colostomy|colectomy|appendectomy|anorexia|lipase|amylase|hemorrhoid|fistulotomy|pneumoperitoneum|air-fluid|intussusception|pyloric|gastroenteritis)\b/.test(t)) {
    return 'gi-stomach';
  }
  if (/\b(renal|nephr|pyelonephritis|glomerul|urinary|urine|creatinine|bun|hydronephrosis|reflux|hydrocele|testicular)\b/.test(t)) {
    return 'renal-kidney';
  }
  if (/\b(thyroid|tsh|diabetes|diabetic|glycated|hba1c|glucose|hypoglycemia|hyperglycemia|polydipsia|ketoacidosis|hyperosmolar|metabolic|dyslipidemia|cachexia)\b/.test(t)) {
    return 'endocrine-thyroid';
  }
  if (/\b(arthritis|gout|osteoporosis|fracture|arthroplasty|arthroscopy|herniation|osteophyte|joint|hip|knee|fasciotomy|compartment|rhabdomyolysis|spine)\b/.test(t)) {
    return 'ortho-joint';
  }
  if (/\b(shock|arrest|triage|resuscitation|anaphylaxis|intubation|poisoning|overdose|toxicity|heat stroke|hypothermia|near-drowning|polytrauma|burn)\b/.test(t)) {
    return 'shock-monitor';
  }
  if (/\b(incision|dehiscence|laparoscopic|laparotomy|thoracotomy|tracheostomy|anastomosis|debridement|abscess|skin grafting|hemostasis|informed consent|herniorrhaphy|hernia|rebound|peritoneal|mastectomy|nephrectomy)\b/.test(t)) {
    return 'surgery-procedure';
  }
  if (/\b(radiograph|x-ray|ct scan|mri|ultrasound|doppler|angiography|contrast|radiolucent|attenuation|calcification|hypodense|hyperintense|acoustic|mediastinal|hilar)\b/.test(t)) {
    return 'radiology-slice';
  }
  if (/\b(serum|plasma|hemoglobin|hematocrit|platelet|wbc|white blood|neutrophil|lymphocyte|reticulocyte|prothrombin|aptt|d-dimer|fibrinogen|sodium|potassium|chloride|bicarbonate|calcium|magnesium|ferritin|crp|procalcitonin|lactate|leukocytosis|hemolysis|phlebotomy|gram stain|susceptibility|reference range|anemia|thrombocytopenia|sepsis)\b/.test(t)) {
    return 'lab-assay';
  }

  switch (specialty) {
    case 'cardiology':
      return 'heart-valve';
    case 'neurology':
      return 'brain-cortex';
    case 'pediatrics':
      return 'peds-growth';
    case 'ob-gyn':
      return 'obgyn-uterus';
    case 'surgery':
      return 'surgery-procedure';
    case 'emergency-medicine':
      return 'shock-monitor';
    case 'radiology':
      return 'radiology-slice';
    case 'laboratory-medicine':
      return 'lab-assay';
    default:
      return 'lung-alveoli';
  }
}

export interface TermVisualTraits {
  archetype: VisualArchetype;
  laterality: 'left' | 'right' | 'bilateral' | 'neutral';
  acuity: 'acute' | 'chronic' | 'recurrent' | 'procedural' | 'neutral';
  severityLevel: 1 | 2 | 3;
  accentHex: string;
  secondaryHex: string;
  bgHex: string;
  seedHash: number;
}

const PALETTES: Array<{ accent: string; secondary: string; bg: string }> = [
  { accent: '#0F294A', secondary: '#0D9488', bg: '#F8FAFC' },
  { accent: '#0D9488', secondary: '#1E4B82', bg: '#F0FDFA' },
  { accent: '#1E4B82', secondary: '#0284C7', bg: '#EFF4FA' },
  { accent: '#0369A1', secondary: '#0F294A', bg: '#F0F9FF' },
  { accent: '#0F766E', secondary: '#334155', bg: '#F8FAFC' },
  { accent: '#9F1239', secondary: '#0F294A', bg: '#FFF1F2' },
];

export function hashTerm(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function analyzeTermVisualTraits(
  term: string,
  specialty: SpecialtyId
): TermVisualTraits {
  const t = term.toLowerCase();
  const archetype = resolveVisualArchetype(term, specialty);
  const seedHash = hashTerm(t);

  const laterality: TermVisualTraits['laterality'] = t.includes('bilateral')
    ? 'bilateral'
    : /\bleft\b/.test(t)
    ? 'left'
    : /\bright\b/.test(t)
    ? 'right'
    : 'neutral';

  const acuity: TermVisualTraits['acuity'] = /\b(acute|emergency|crisis|critical|tension|status|massive)\b/.test(t)
    ? 'acute'
    : /\b(chronic|persistent|progressive|baseline|stable)\b/.test(t)
    ? 'chronic'
    : /\b(recurrent|paroxysmal|relapsing|serial|intermittent)\b/.test(t)
    ? 'recurrent'
    : /\b(laparoscopic|open|elective|ultrasound|ct|mri|screening|management|monitoring|assay)\b/.test(t)
    ? 'procedural'
    : 'neutral';

  const severityLevel: 1 | 2 | 3 = /\b(severe|critical|massive|refractory|decompensated|life-threatening|emergency)\b/.test(t)
    ? 3
    : /\b(moderate|complicated|elevated|symptomatic|unstable)\b/.test(t)
    ? 2
    : 1;

  const palette =
    acuity === 'acute' && severityLevel === 3
      ? PALETTES[5]
      : PALETTES[seedHash % (PALETTES.length - 1)];

  return {
    archetype,
    laterality,
    acuity,
    severityLevel,
    accentHex: palette.accent,
    secondaryHex: palette.secondary,
    bgHex: palette.bg,
    seedHash,
  };
}
