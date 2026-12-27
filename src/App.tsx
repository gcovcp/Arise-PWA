import { useState } from 'react';
import { AppShell } from './components';
import {
  ArchiveVaultView,
  ExecutionHistoryView,
  ProtocolDetailView,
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
  | { kind: 'detail'; habit: Habit }
  | { kind: 'edit'; habit: Habit; returnTo: 'dashboard' | 'detail' }
  | { kind: 'history' }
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
        ) : protocolsSubView.kind === 'detail' ? (
          <ProtocolDetailView
            key={protocolsSubView.habit.id}
            initialHabit={protocolsSubView.habit}
            onBack={() => setProtocolsSubView({ kind: 'dashboard' })}
            onEdit={(habit) =>
              setProtocolsSubView({
                kind: 'edit',
                habit,
                returnTo: 'detail',
              })
            }
          />
        ) : protocolsSubView.kind === 'edit' ? (
          <ProtocolFormView
            key={protocolsSubView.habit.id}
            initialHabit={protocolsSubView.habit}
            onBack={() =>
              setProtocolsSubView(
                protocolsSubView.returnTo === 'detail'
                  ? { kind: 'detail', habit: protocolsSubView.habit }
                  : { kind: 'dashboard' },
              )
            }
            onSaved={() =>
              setProtocolsSubView(
                protocolsSubView.returnTo === 'detail'
                  ? { kind: 'detail', habit: protocolsSubView.habit }
                  : { kind: 'dashboard' },
              )
            }
          />
        ) : protocolsSubView.kind === 'history' ? (
          <ExecutionHistoryView
            onBack={() => setProtocolsSubView({ kind: 'dashboard' })}
          />
        ) : protocolsSubView.kind === 'archive' ? (
          <ArchiveVaultView
            onBack={() => setProtocolsSubView({ kind: 'dashboard' })}
          />
        ) : (
          <ProtocolsView
            onOpenAddProtocol={() => setProtocolsSubView({ kind: 'create' })}
            onEditProtocol={(habit) =>
              setProtocolsSubView({
                kind: 'edit',
                habit,
                returnTo: 'dashboard',
              })
            }
            onOpenProtocolDetail={(habit) =>
              setProtocolsSubView({ kind: 'detail', habit })
            }
            onOpenHistory={() => setProtocolsSubView({ kind: 'history' })}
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
