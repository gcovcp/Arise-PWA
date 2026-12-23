import { useState } from 'react';
import { AppShell } from './components';
import { AddProtocolView, ProtocolsView } from './features/habits';
import {
  AddEvidenceView,
  SelfEsteemView,
  type SelfEsteemTab,
} from './features/self-esteem';
import type { AppSectionId } from './types';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSectionId>('protocols');
  const [isAddingProtocol, setIsAddingProtocol] = useState(false);
  const [selfEsteemTab, setSelfEsteemTab] = useState<SelfEsteemTab>('evidence');
  const [isAddingEvidence, setIsAddingEvidence] = useState(false);

  const handleSelectSection = (section: AppSectionId) => {
    setActiveSection(section);
    setIsAddingProtocol(false);
    setIsAddingEvidence(false);
  };

  const isImmersiveSubFlow =
    (activeSection === 'protocols' && isAddingProtocol) ||
    (activeSection === 'self-esteem' && isAddingEvidence);

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      hideMobileNavigation={isImmersiveSubFlow}
    >
      {activeSection === 'protocols' ? (
        isAddingProtocol ? (
          <AddProtocolView
            onBack={() => setIsAddingProtocol(false)}
            onCreated={() => setIsAddingProtocol(false)}
          />
        ) : (
          <ProtocolsView
            onOpenAddProtocol={() => setIsAddingProtocol(true)}
          />
        )
      ) : isAddingEvidence ? (
        <AddEvidenceView
          onBack={() => setIsAddingEvidence(false)}
          onCreated={() => {
            setSelfEsteemTab('evidence');
            setIsAddingEvidence(false);
          }}
        />
      ) : (
        <SelfEsteemView
          activeTab={selfEsteemTab}
          onSelectTab={setSelfEsteemTab}
          onOpenAddEvidence={() => setIsAddingEvidence(true)}
        />
      )}
    </AppShell>
  );
}
