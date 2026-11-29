import type { SpecialtyId, VocabularyItem } from '../types/medical';
import { CARDIOLOGY_VOCAB } from './vocab/cardiology';
import { EMERGENCY_MEDICINE_VOCAB } from './vocab/emergencyMedicine';
import { INTERNAL_MEDICINE_VOCAB } from './vocab/internalMedicine';
import { LABORATORY_MEDICINE_VOCAB } from './vocab/laboratoryMedicine';
import { NEUROLOGY_VOCAB } from './vocab/neurology';
import { OB_GYN_VOCAB } from './vocab/obGyn';
import { PEDIATRICS_VOCAB } from './vocab/pediatrics';
import { RADIOLOGY_VOCAB } from './vocab/radiology';
import { SURGERY_VOCAB } from './vocab/surgery';

export const VOCAB_BY_SPECIALTY: Record<SpecialtyId, VocabularyItem[]> = {
  'internal-medicine': INTERNAL_MEDICINE_VOCAB,
  cardiology: CARDIOLOGY_VOCAB,
  neurology: NEUROLOGY_VOCAB,
  pediatrics: PEDIATRICS_VOCAB,
  'ob-gyn': OB_GYN_VOCAB,
  surgery: SURGERY_VOCAB,
  'emergency-medicine': EMERGENCY_MEDICINE_VOCAB,
  radiology: RADIOLOGY_VOCAB,
  'laboratory-medicine': LABORATORY_MEDICINE_VOCAB,
};

export const VOCABULARY_ITEMS: VocabularyItem[] = [
  ...INTERNAL_MEDICINE_VOCAB,
  ...CARDIOLOGY_VOCAB,
  ...NEUROLOGY_VOCAB,
  ...PEDIATRICS_VOCAB,
  ...OB_GYN_VOCAB,
  ...SURGERY_VOCAB,
  ...EMERGENCY_MEDICINE_VOCAB,
  ...RADIOLOGY_VOCAB,
  ...LABORATORY_MEDICINE_VOCAB,
];
