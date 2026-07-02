import { useState } from 'react'
import type { EvidenceItem, Finding, QueryEntry } from '../types'
import type { NewQueryInput } from '../data/casesStore'
import { queryLanguageLabels, queryStatusLabels } from '../data/labels'
import { AddQueryForm } from './AddQueryForm'
import { CopyButton } from './CopyButton'
import { GuidedTip } from './GuidedTip'

interface QueryWorkbookSectionProps {
  id?: string
  queries: QueryEntry[]
  evidence: EvidenceItem[]
  findings: Finding[]
  onAdd: (input: NewQueryInput) => void
  onUpdate: (queryId: string, input: NewQueryInput) => void
  onRemove: (queryId: string) => void
  guidedMode?: boolean
}

/**
 * Query Workbook: documented, educational KQL / Splunk SPL / Elastic queries that
 * show how the case was investigated. These are examples with reasoning — they are
 * never executed and are not production detections.
 */
export function QueryWorkbookSection({
  id,
  queries,
  evidence,
  findings,
  onAdd,
  onUpdate,
  onRemove,
  guidedMode = false,
}: QueryWorkbookSectionProps) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const evidenceTitleById = new Map(evidence.map((item) => [item.id, item.title]))
  const findingTitleById = new Map(findings.map((finding) => [finding.id, finding.title]))

  function handleRemove(entry: QueryEntry) {
    if (window.confirm(`Remove query "${entry.title}"?`)) onRemove(entry.id)
  }

  return (
    <section id={id} className="card detail-section">
      <div className="detail-section__head">
        <h2 className="detail-section__title">
          Query Workbook
          <span className="detail-section__count">{queries.length}</span>
        </h2>
        {!showForm && !editingId && (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setShowForm(true)}
          >
            Add query
          </button>
        )}
      </div>

      <p className="detail-section__help">
        Documented, educational KQL / Splunk SPL / Elastic examples showing how this case would be
        investigated. Synthetic only — these are not executed and are not production detections.
      </p>

      {guidedMode && (
        <GuidedTip>
          Queries should not just be pasted. Explain what the query looks for, what would confirm the
          finding, and what false positives could exist.
        </GuidedTip>
      )}

      {showForm && (
        <AddQueryForm
          evidence={evidence}
          findings={findings}
          onAdd={(input) => {
            onAdd(input)
            setShowForm(false)
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {queries.length === 0 ? (
        <p className="detail-empty">
          No queries yet. Add a KQL, Splunk SPL, or Elastic example that shows how you would hunt or
          validate this case — with what it looks for and its false positives.
        </p>
      ) : (
        <ul className="detail-list query-list">
          {queries.map((entry) => {
            const supportingEvidence = (entry.relatedEvidenceIds ?? [])
              .map((eid) => evidenceTitleById.get(eid))
              .filter((title): title is string => Boolean(title))
            const supportingFindings = (entry.relatedFindingIds ?? [])
              .map((fid) => findingTitleById.get(fid))
              .filter((title): title is string => Boolean(title))
            return (
              <li key={entry.id} className="detail-item query-card">
                <div className="detail-item__head">
                  <strong>{entry.title}</strong>
                  <span className="chip">{queryLanguageLabels[entry.language]}</span>
                  <span className="chip">{queryStatusLabels[entry.status]}</span>
                  <div className="detail-item__actions">
                    <button type="button" className="btn-link" onClick={() => setEditingId(entry.id)}>Edit</button>
                    <button type="button" className="btn-link-danger detail-item__remove" onClick={() => handleRemove(entry)}>Remove</button>
                  </div>
                </div>

                {editingId === entry.id ? (
                  <AddQueryForm
                    evidence={evidence}
                    findings={findings}
                    initialValue={{
                      title: entry.title,
                      language: entry.language,
                      dataSource: entry.dataSource,
                      query: entry.query,
                      goal: entry.goal,
                      truePositive: entry.truePositive,
                      falsePositives: entry.falsePositives,
                      interpretation: entry.interpretation,
                      status: entry.status,
                      relatedEvidenceIds: entry.relatedEvidenceIds ?? [],
                      relatedFindingIds: entry.relatedFindingIds ?? [],
                    }}
                    onAdd={(input) => { onUpdate(entry.id, input); setEditingId(null) }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <>
                    {entry.dataSource && <p className="detail-item__meta">Data source: {entry.dataSource}</p>}
                    <div className="query-card__code-head">
                      <span className="query-card__code-label">Query</span>
                      <CopyButton value={entry.query} label="Copy query" />
                    </div>
                    <pre className="query-card__code"><code>{entry.query}</code></pre>
                    {entry.goal && <p className="detail-text"><strong>Looks for:</strong> {entry.goal}</p>}
                    {entry.truePositive && <p className="detail-text"><strong>True positive:</strong> {entry.truePositive}</p>}
                    {entry.falsePositives && <p className="detail-text"><strong>False positives:</strong> {entry.falsePositives}</p>}
                    {entry.interpretation && <p className="detail-text"><strong>Interpretation:</strong> {entry.interpretation}</p>}
                    {supportingFindings.length > 0 && <p className="detail-item__meta">Findings: {supportingFindings.join(', ')}</p>}
                    {supportingEvidence.length > 0 && <p className="detail-item__meta">Evidence: {supportingEvidence.join(', ')}</p>}
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
