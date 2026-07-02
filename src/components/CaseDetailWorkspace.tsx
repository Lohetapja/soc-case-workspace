import type { AgentContributionStatus, SocCase } from '../types'
import type {
  CaseMetadataInput,
  ClosureInput,
  LabMetadataInput,
  NewAgentContributionInput,
  NewEntityInput,
  NewEvidenceInput,
  NewFindingInput,
  NewLogSourceInput,
  NewMitreInput,
  NewQueryInput,
  NewQuestionInput,
  NewRecommendationInput,
  NewTimelineEventInput,
  NewVulnerabilityInput,
} from '../data/casesStore'
import {
  closureStatusLabels,
  severityLabels,
  sourceLabels,
  statusLabels,
  verdictLabels,
} from '../data/labels'
import { formatDateTime } from '../utils/format'
import { EvidenceSection } from './EvidenceSection'
import { TimelineSection } from './TimelineSection'
import { DecisionJournalSection } from './DecisionJournalSection'
import { FindingsSection } from './FindingsSection'
import { MitreMappingSection } from './MitreMappingSection'
import { ClosureSection } from './ClosureSection'
import { ChecklistSection } from './ChecklistSection'
import { CaseQualityReview } from './CaseQualityReview'
import { AgentContributionsSection } from './AgentContributionsSection'
import { CaseMetadataSection } from './CaseMetadataSection'
import { AffectedEntitiesSection } from './AffectedEntitiesSection'
import { RecommendationsSection } from './RecommendationsSection'
import { GuidedModeToggle } from './GuidedModeToggle'
import { useGuidedMode } from '../hooks/useGuidedMode'
import { LabTrainingSection } from './LabTrainingSection'
import { LogSourceSection } from './LogSourceSection'
import { QueryWorkbookSection } from './QueryWorkbookSection'
import { VulnerabilitySection } from './VulnerabilitySection'

interface CaseDetailWorkspaceProps {
  socCase: SocCase
  onBack: () => void
  onOpenGraph: () => void
  onOpenReport: () => void
  onOpenReadOnly: () => void
  onSaveMetadata: (input: CaseMetadataInput) => void
  onAddEntity: (input: NewEntityInput) => void
  onRemoveEntity: (entityId: string) => void
  onAddEvidence: (input: NewEvidenceInput) => void
  onUpdateEvidence: (evidenceId: string, input: NewEvidenceInput) => void
  onRemoveEvidence: (evidenceId: string) => void
  onAddTimelineEvent: (input: NewTimelineEventInput) => void
  onUpdateTimelineEvent: (eventId: string, input: NewTimelineEventInput) => void
  onRemoveTimelineEvent: (eventId: string) => void
  onAddQuestion: (input: NewQuestionInput) => void
  onUpdateQuestion: (questionId: string, input: NewQuestionInput) => void
  onRemoveQuestion: (questionId: string) => void
  onAddAgentContribution: (input: NewAgentContributionInput) => void
  onRemoveAgentContribution: (contributionId: string) => void
  onUpdateAgentContributionStatus: (
    contributionId: string,
    status: AgentContributionStatus,
  ) => void
  onAddFinding: (input: NewFindingInput) => void
  onUpdateFinding: (findingId: string, input: NewFindingInput) => void
  onRemoveFinding: (findingId: string) => void
  onAddMitre: (input: NewMitreInput) => void
  onUpdateMitre: (mappingId: string, input: NewMitreInput) => void
  onRemoveMitre: (mappingId: string) => void
  onAddLogSource: (input: NewLogSourceInput) => void
  onUpdateLogSource: (logSourceId: string, input: NewLogSourceInput) => void
  onRemoveLogSource: (logSourceId: string) => void
  onAddQuery: (input: NewQueryInput) => void
  onUpdateQuery: (queryId: string, input: NewQueryInput) => void
  onRemoveQuery: (queryId: string) => void
  onAddRecommendation: (input: NewRecommendationInput) => void
  onRemoveRecommendation: (recommendationId: string) => void
  onAddVulnerability: (input: NewVulnerabilityInput) => void
  onUpdateVulnerability: (vulnerabilityId: string, input: NewVulnerabilityInput) => void
  onRemoveVulnerability: (vulnerabilityId: string) => void
  onSaveClosure: (input: ClosureInput) => void
  onSaveLabMetadata: (input: LabMetadataInput) => void
  onToggleChecklistItem: (itemId: string) => void
}

/** Working surface for one case, with focused editable investigation sections. */
export function CaseDetailWorkspace({
  socCase,
  onBack,
  onOpenGraph,
  onOpenReport,
  onOpenReadOnly,
  onSaveMetadata,
  onAddEntity,
  onRemoveEntity,
  onAddEvidence,
  onUpdateEvidence,
  onRemoveEvidence,
  onAddTimelineEvent,
  onUpdateTimelineEvent,
  onRemoveTimelineEvent,
  onAddQuestion,
  onUpdateQuestion,
  onRemoveQuestion,
  onAddAgentContribution,
  onRemoveAgentContribution,
  onUpdateAgentContributionStatus,
  onAddFinding,
  onUpdateFinding,
  onRemoveFinding,
  onAddMitre,
  onUpdateMitre,
  onRemoveMitre,
  onAddLogSource,
  onUpdateLogSource,
  onRemoveLogSource,
  onAddQuery,
  onUpdateQuery,
  onRemoveQuery,
  onAddRecommendation,
  onRemoveRecommendation,
  onAddVulnerability,
  onUpdateVulnerability,
  onRemoveVulnerability,
  onSaveClosure,
  onSaveLabMetadata,
  onToggleChecklistItem,
}: CaseDetailWorkspaceProps) {
  const { guidedMode, setGuidedMode } = useGuidedMode()

  return (
    <div className="detail">
      <button type="button" className="btn btn--secondary detail__back" onClick={onBack}>
        ← Back to Cases
      </button>

      <header className="card detail-header">
        <div className="detail-header__top">
          <h1 className="detail-header__title">{socCase.title}</h1>
          <span className={`sev sev--${socCase.severity}`}>{severityLabels[socCase.severity]}</span>
        </div>
        <div className="detail-header__meta">
          <span className="chip">Status: {statusLabels[socCase.status]}</span>
          <span className="chip">
            Source: {sourceLabels[socCase.source]}
            {socCase.sourceDetail ? ` (${socCase.sourceDetail})` : ''}
          </span>
          <span className="chip">Owner: {socCase.owner}</span>
          {socCase.closure?.verdict && (
            <span className="chip">Classification: {verdictLabels[socCase.closure.verdict]}</span>
          )}
          {socCase.closure?.closureStatus && (
            <span className="chip">Closure: {closureStatusLabels[socCase.closure.closureStatus]}</span>
          )}
        </div>
        <div className="detail-header__dates">
          <span>Created {formatDateTime(socCase.createdAt)}</span>
          <span className="save-indicator" title="Saved locally in this browser.">
            <span className="save-indicator__dot" aria-hidden="true" />
            Saved locally · last saved {formatDateTime(socCase.updatedAt)}
          </span>
        </div>
        <div className="detail-header__actions">
          <GuidedModeToggle enabled={guidedMode} onChange={setGuidedMode} />
          <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenReadOnly}>
            Open read-only view
          </button>
        </div>
      </header>

      <CaseMetadataSection id="case-anchor-metadata" socCase={socCase} onSave={onSaveMetadata} />

      <CaseQualityReview socCase={socCase} onOpenReport={onOpenReport} />

      {socCase.checklist && socCase.checklist.length > 0 && (
        <ChecklistSection checklist={socCase.checklist} onToggle={onToggleChecklistItem} />
      )}

      <ClosureSection id="case-anchor-closure" closure={socCase.closure} onSave={onSaveClosure} guidedMode={guidedMode} />

      <LabTrainingSection lab={socCase.lab} onSave={onSaveLabMetadata} />

      <AffectedEntitiesSection
        entities={socCase.affectedEntities}
        onAdd={onAddEntity}
        onRemove={onRemoveEntity}
      />

      <EvidenceSection
        id="case-anchor-evidence"
        evidence={socCase.evidence}
        onAdd={onAddEvidence}
        onUpdate={onUpdateEvidence}
        onRemove={onRemoveEvidence}
        guidedMode={guidedMode}
      />

      <LogSourceSection
        id="case-anchor-logsources"
        logSources={socCase.logSources ?? []}
        evidence={socCase.evidence}
        onAdd={onAddLogSource}
        onUpdate={onUpdateLogSource}
        onRemove={onRemoveLogSource}
        guidedMode={guidedMode}
      />

      <TimelineSection
        timeline={socCase.timeline}
        evidence={socCase.evidence}
        onAdd={onAddTimelineEvent}
        onUpdate={onUpdateTimelineEvent}
        onRemove={onRemoveTimelineEvent}
        guidedMode={guidedMode}
      />

      <DecisionJournalSection
        questions={socCase.analystQuestions}
        onAdd={onAddQuestion}
        onUpdate={onUpdateQuestion}
        onRemove={onRemoveQuestion}
        guidedMode={guidedMode}
      />

      <AgentContributionsSection
        contributions={socCase.agentContributions ?? []}
        evidence={socCase.evidence}
        onAdd={onAddAgentContribution}
        onRemove={onRemoveAgentContribution}
        onUpdateStatus={onUpdateAgentContributionStatus}
      />

      <FindingsSection
        id="case-anchor-findings"
        findings={socCase.findings}
        evidence={socCase.evidence}
        timeline={socCase.timeline}
        onAdd={onAddFinding}
        onUpdate={onUpdateFinding}
        onRemove={onRemoveFinding}
        guidedMode={guidedMode}
      />

      <QueryWorkbookSection
        id="case-anchor-queries"
        queries={socCase.queries ?? []}
        evidence={socCase.evidence}
        findings={socCase.findings}
        onAdd={onAddQuery}
        onUpdate={onUpdateQuery}
        onRemove={onRemoveQuery}
        guidedMode={guidedMode}
      />

      <MitreMappingSection
        id="case-anchor-mitre"
        mappings={socCase.mitreMappings}
        findings={socCase.findings}
        evidence={socCase.evidence}
        onAdd={onAddMitre}
        onUpdate={onUpdateMitre}
        onRemove={onRemoveMitre}
        guidedMode={guidedMode}
      />

      <RecommendationsSection
        recommendations={socCase.recommendations}
        onAdd={onAddRecommendation}
        onRemove={onRemoveRecommendation}
      />

      <VulnerabilitySection
        id="case-anchor-vulnerabilities"
        vulnerabilities={socCase.vulnerabilities ?? []}
        evidence={socCase.evidence}
        findings={socCase.findings}
        onAdd={onAddVulnerability}
        onUpdate={onUpdateVulnerability}
        onRemove={onRemoveVulnerability}
        guidedMode={guidedMode}
      />

      <section className="card detail-graph-cta">
        <div>
          <h2 className="detail-section__title">Investigation visuals</h2>
          <p className="detail-text">Explore this case in the structured Artifact Map or free-form Case Graph.</p>
        </div>
        <button type="button" className="btn" onClick={onOpenGraph}>Open visuals →</button>
      </section>

      <section className="card detail-graph-cta">
        <div>
          <h2 className="detail-section__title">Investigation report</h2>
          <p className="detail-text">Generate a Markdown report of this case to copy or download.</p>
        </div>
        <button type="button" className="btn" onClick={onOpenReport}>Export report →</button>
      </section>
    </div>
  )
}
