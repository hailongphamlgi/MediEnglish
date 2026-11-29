/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { LearningProgressProvider } from './context/LearningContext';
import type { ActiveSection, SpecialtyId } from './types/medical';
import { CommunicationView } from './views/CommunicationView';
import { DashboardView } from './views/DashboardView';
import { QuizView } from './views/QuizView';
import { ReadingView } from './views/ReadingView';
import { SpecialtiesView } from './views/SpecialtiesView';
import { TutorView } from './views/TutorView';
import { VocabularyView } from './views/VocabularyView';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [specialtyFilter, setSpecialtyFilter] = useState<SpecialtyId | 'all'>('all');

  const handleNavigate = (section: ActiveSection, specialty?: SpecialtyId) => {
    setSpecialtyFilter(specialty ?? 'all');
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LearningProgressProvider>
      <AppShell activeSection={activeSection} onNavigate={(sec) => handleNavigate(sec)}>
        {activeSection === 'dashboard' && <DashboardView onNavigate={handleNavigate} />}
        {activeSection === 'vocabulary' && (
          <VocabularyView initialSpecialty={specialtyFilter} />
        )}
        {activeSection === 'communication' && (
          <CommunicationView initialSpecialty={specialtyFilter} />
        )}
        {activeSection === 'reading' && <ReadingView initialSpecialty={specialtyFilter} />}
        {activeSection === 'quiz' && <QuizView initialSpecialty={specialtyFilter} />}
        {activeSection === 'tutor' && <TutorView />}
        {activeSection === 'specialties' && (
          <SpecialtiesView onOpenModuleForSpecialty={handleNavigate} />
        )}
      </AppShell>
    </LearningProgressProvider>
  );
}
