import { useMemo, useState } from 'react'
import {
  ADVERSARY_VIEW_SAFETY_NOTE,
  ATLAS_SKILL_LEVEL_LABELS,
  decisionAtlas,
  type DecisionAtlasEntry,
} from '../data/decisionAtlas'
import { useCases } from '../hooks/useCases'
import { CopyButton } from '../components/CopyButton'
import { DecisionTreeVisual } from '../components/DecisionTreeVisual'

type AtlasTab = 'trees' | 'adversary' | 'playbooks'

const TABS: { id: AtlasTab; label: string }[] = [
  { id: 'trees', label: 'Defensive Trees' },
  { id: 'adversary', label: 'Adversary View' },
  { id: 'playbooks', label: 'Playbooks' },
]

function entriesForTab(tab: AtlasTab): DecisionAtlasEntry[] {
  if (tab === 'adversary') return decisionAtlas.filter((entry) => entry.perspective === 'adversary-view')
  if (tab === 'playbooks') return decisionAtlas.filter((entry) => entry.kind === 'playbook')
  return decisionAtlas.filter((entry) => entry.kind === 'tree' && entry.perspective === 'defensive')
}

interface DecisionAtlasPageProps {
  onOpenCase: (id: string) => void
}

/**
 * Decision Atlas: static library of reusable analyst reasoning paths.
 * Defender-centered by design — no payloads, procedures, or offensive steps.
 */
export function DecisionAtlasPage({ onOpenCase }: DecisionAtlasPageProps) {
  const { cases } = useCases()
  const [tab, setTab] = useState<AtlasTab>('trees')
  const [openId, setOpenId] = useState<string | null>(null)

  const caseTitleById = useMemo(() => new Map(cases.map((c) => [c.id, c.title])), [cases])
  const entries = entriesForTab(tab)
  const openEntry = openId ? decisionAtlas.find((entry) => entry.id === openId) ?? null : null

  if (openEntry) {
    return (
      <AtlasDetail
        entry={openEntry}
        caseTitleById={caseTitleById}
        onBack={() => setOpenId(null)}
        onOpenCase={onOpenCase}
      />
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Decision Atlas</h1>
        <p className="page__subtitle">
          Reusable analyst reasoning paths for common security scenarios. Use them to understand
          what evidence to collect, what questions to ask, what outcomes are possible, and how to
          document the decision.
        </p>
      </header>

      <p className="cases-note">
        Static local library — a thinking aid, not an automated decision engine. Nothing here
        connects to live systems or executes anything.
      </p>

      <div className="viz-tabs" role="tablist" aria-label="Decision Atlas sections">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={`viz-tab${tab === entry.id ? ' viz-tab--active' : ''}`}
            onClick={() => setTab(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {tab === 'adversary' && <p className="atlas-safety">{ADVERSARY_VIEW_SAFETY_NOTE}</p>}

      <div className="atlas-list">
        {entries.map((entry) => {
          const relatedCase = (entry.relatedCaseIds ?? []).find((id) => caseTitleById.has(id))
          return (
            <article key={entry.id} className="card atlas-card">
              <div className="atlas-card__head">
                <h2 className="atlas-card__title">{entry.title}</h2>
                <span className="chip">
                  {entry.perspective === 'adversary-view' ? 'Adversary View' : entry.kind === 'playbook' ? 'Playbook' : 'Decision tree'}
                </span>
                <span className="chip">{ATLAS_SKILL_LEVEL_LABELS[entry.skillLevel]}</span>
              </div>
              <p className="atlas-card__summary">{entry.summary}</p>
              <div className="atlas-card__chips">
                {entry.roleAlignment.map((role) => (
                  <span key={role} className="chip chip--skill">{role}</span>
                ))}
              </div>
              <p className="sample-card__meta">Certs: {entry.certMapping.join(', ')}</p>
              {entry.mitre.length > 0 && (
                <p className="sample-card__meta">MITRE: {entry.mitre.join(' · ')}</p>
              )}
              <div className="atlas-card__actions">
                <button type="button" className="btn btn--sm" onClick={() => setOpenId(entry.id)}>
                  Open
                </button>
                {relatedCase && (
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onOpenCase(relatedCase)}
                  >
                    Related sample case: {caseTitleById.get(relatedCase)} →
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function AtlasDetail({
  entry,
  caseTitleById,
  onBack,
  onOpenCase,
}: {
  entry: DecisionAtlasEntry
  caseTitleById: Map<string, string>
  onBack: () => void
  onOpenCase: (id: string) => void
}) {
  const relatedCases = (entry.relatedCaseIds ?? []).filter((id) => caseTitleById.has(id))
  const evidenceChecklist = entry.evidenceNeeded.map((item) => `- ${item.name}`).join('\n')
  const decisionSummary = (entry.decisionPoints ?? []).map((point) => `- ${point.question}`).join('\n')
  const checksLabel = entry.kind === 'playbook' ? 'Investigation checks' : 'Decision path'

  return (
    <div className="page">
      <button type="button" className="btn btn--secondary detail__back" onClick={onBack}>
        ← Back to Decision Atlas
      </button>

      <header className="page__header">
        <h1 className="page__title">{entry.title}</h1>
        <p className="page__subtitle">{entry.summary}</p>
      </header>

      {entry.perspective === 'adversary-view' && (
        <p className="atlas-safety">{ADVERSARY_VIEW_SAFETY_NOTE}</p>
      )}

      <section className="card detail-section">
        <h2 className="detail-section__title">Scenario</h2>
        <p className="detail-text">{entry.scenario}</p>
        <div className="atlas-card__chips">
          {entry.roleAlignment.map((role) => (
            <span key={role} className="chip chip--skill">{role}</span>
          ))}
          <span className="chip">{ATLAS_SKILL_LEVEL_LABELS[entry.skillLevel]}</span>
        </div>
      </section>

      {entry.visualTree && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Visual decision path</h2>
          <p className="detail-section__help">
            A visual summary of the same decision logic documented in the sections below: alert →
            evidence → questions → branches → outcome → next action.
          </p>
          <DecisionTreeVisual tree={entry.visualTree} />
        </section>
      )}

      <section className="card detail-section">
        <div className="detail-section__head">
          <h2 className="detail-section__title">
            Evidence needed
            <span className="detail-section__count">{entry.evidenceNeeded.length}</span>
          </h2>
          <CopyButton value={evidenceChecklist} label="Copy evidence checklist" />
        </div>
        <ul className="detail-list">
          {entry.evidenceNeeded.map((item) => (
            <li key={item.name} className="detail-item">
              <div className="detail-item__head"><strong>{item.name}</strong></div>
              <p className="detail-text">{item.whyItMatters}</p>
              {item.exampleSource && <p className="detail-item__meta">Example source: {item.exampleSource}</p>}
            </li>
          ))}
        </ul>
      </section>

      {(entry.decisionPoints ?? []).length > 0 && (
        <section className="card detail-section">
          <div className="detail-section__head">
            <h2 className="detail-section__title">
              {checksLabel}
              <span className="detail-section__count">{entry.decisionPoints!.length}</span>
            </h2>
            <CopyButton value={decisionSummary} label="Copy decision summary" />
          </div>
          <ol className="detail-list atlas-decisions">
            {entry.decisionPoints!.map((point) => (
              <li key={point.question} className="detail-item">
                <div className="detail-item__head"><strong>{point.question}</strong></div>
                <p className="detail-text">{point.whyItMatters}</p>
                {point.yesPath && <p className="detail-item__meta">If yes: {point.yesPath}</p>}
                {point.noPath && <p className="detail-item__meta">If no: {point.noPath}</p>}
                {point.evidenceToCheck && <p className="detail-item__meta">Evidence to check: {point.evidenceToCheck}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {(entry.detectionIdeas ?? []).length > 0 && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Detection ideas</h2>
          <ul className="amap__gaps-list atlas-plain-list">
            {entry.detectionIdeas!.map((idea) => <li key={idea}>{idea}</li>)}
          </ul>
        </section>
      )}

      {(entry.falsePositives ?? []).length > 0 && (
        <section className="card detail-section">
          <h2 className="detail-section__title">False positives / benign explanations</h2>
          <ul className="atlas-plain-list">
            {entry.falsePositives!.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      )}

      <section className="card detail-section">
        <h2 className="detail-section__title">Possible outcomes</h2>
        <ul className="detail-list">
          {entry.outcomes.map((outcome) => (
            <li key={outcome.outcome} className="detail-item">
              <div className="detail-item__head"><strong>{outcome.outcome}</strong></div>
              <p className="detail-text">{outcome.meaning}</p>
              <p className="detail-item__meta">Next action: {outcome.recommendedNextAction}</p>
              {outcome.reportLanguage && <p className="detail-item__meta">Report language: “{outcome.reportLanguage}”</p>}
            </li>
          ))}
        </ul>
      </section>

      {(entry.responseDecisions ?? []).length > 0 && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Response / remediation decisions</h2>
          <ul className="atlas-plain-list">
            {entry.responseDecisions!.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      )}

      <section className="card detail-section">
        <h2 className="detail-section__title">Common mistakes</h2>
        <ul className="atlas-plain-list">
          {entry.commonMistakes.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className="card detail-section">
        <h2 className="detail-section__title">MITRE / framework / cert mapping</h2>
        <p className="detail-item__meta">MITRE: {entry.mitre.join(' · ') || '—'}</p>
        {entry.frameworkTags && <p className="detail-item__meta">Frameworks: {entry.frameworkTags.join(' · ')}</p>}
        <p className="detail-item__meta">Certs: {entry.certMapping.join(', ')}</p>
      </section>

      {(relatedCases.length > 0 || (entry.relatedQueryHints ?? []).length > 0) && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Apply it in the workspace</h2>
          {relatedCases.map((id) => (
            <p key={id} className="detail-text">
              <button type="button" className="btn-link" onClick={() => onOpenCase(id)}>
                Open related sample case: {caseTitleById.get(id)} →
              </button>
            </p>
          ))}
          {(entry.relatedQueryHints ?? []).map((hint) => (
            <p key={hint} className="detail-item__meta">{hint}</p>
          ))}
        </section>
      )}

      <section className="card detail-section">
        <div className="detail-section__head">
          <h2 className="detail-section__title">Report note</h2>
          <CopyButton value={entry.reportNote} label="Copy report note" />
        </div>
        <p className="detail-text">{entry.reportNote}</p>
      </section>
    </div>
  )
}
