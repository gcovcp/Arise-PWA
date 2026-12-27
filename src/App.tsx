import { useState } from 'react';
import { AppShell } from './components';
import {
  ArchiveVaultView,
  ProtocolFormView,
  ProtocolsView,
} from './features/habits';
import {
  AddEvidenceView,
  SelfEsteemView,
  type SelfEsteemTab,
} from './features/self-esteem';
import type { AppSectionId, Habit } from './types';

type ProtocolsSubView =
  | { kind: 'dashboard' }
  | { kind: 'create' }
  | { kind: 'edit'; habit: Habit }
  | { kind: 'archive' };

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSectionId>('protocols');
  const [protocolsSubView, setProtocolsSubView] = useState<ProtocolsSubView>({
    kind: 'dashboard',
  });
  const [selfEsteemTab, setSelfEsteemTab] = useState<SelfEsteemTab>('evidence');
  const [isAddingEvidence, setIsAddingEvidence] = useState(false);

  const handleSelectSection = (section: AppSectionId) => {
    setActiveSection(section);
    setProtocolsSubView({ kind: 'dashboard' });
    setIsAddingEvidence(false);
  };

  const isImmersiveSubFlow =
    (activeSection === 'protocols' && protocolsSubView.kind !== 'dashboard') ||
    (activeSection === 'self-esteem' && isAddingEvidence);

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      hideMobileNavigation={isImmersiveSubFlow}
    >
      {activeSection === 'protocols' ? (
        protocolsSubView.kind === 'create' ? (
          <ProtocolFormView
            onBack={() => setProtocolsSubView({ kind: 'dashboard' })}
            onSaved={() => setProtocolsSubView({ kind: 'dashboard' })}
          />
        ) : protocolsSubView.kind === 'edit' ? (
          <ProtocolFormView
            key={protocolsSubView.habit.id}
            initialHabit={protocolsSubView.habit}
            onBack={() => setProtocolsSubView({ kind: 'dashboard' })}
            onSaved={() => setProtocolsSubView({ kind: 'dashboard' })}
          />
        ) : protocolsSubView.kind === 'archive' ? (
          <ArchiveVaultView
            onBack={() => setProtocolsSubView({ kind: 'dashboard' })}
          />
        ) : (
          <ProtocolsView
            onOpenAddProtocol={() => setProtocolsSubView({ kind: 'create' })}
            onEditProtocol={(habit) =>
              setProtocolsSubView({ kind: 'edit', habit })
            }
            onOpenArchiveVault={() => setProtocolsSubView({ kind: 'archive' })}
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
