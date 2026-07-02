import { useState } from 'react'
import type { EvidenceItem, LogSource } from '../types'
import type { NewLogSourceInput } from '../data/casesStore'
import { logSourceCategoryLabels } from '../data/labels'
import { AddLogSourceForm } from './AddLogSourceForm'
import { GuidedTip } from './GuidedTip'

interface LogSourceSectionProps {
  id?: string
  logSources: LogSource[]
  evidence: EvidenceItem[]
  onAdd: (input: NewLogSourceInput) => void
  onUpdate: (logSourceId: string, input: NewLogSourceInput) => void
  onRemove: (logSourceId: string) => void
  guidedMode?: boolean
}

/**
 * Log Source Coverage: which data sources support the case, what each can prove,
 * and where its visibility ends. Demonstrates that the analyst understands where
 * evidence comes from and its limits.
 */
export function LogSourceSection({
  id,
  logSources,
  evidence,
  onAdd,
  onUpdate,
  onRemove,
  guidedMode = false,
}: LogSourceSectionProps) {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const evidenceTitleById = new Map(evidence.map((item) => [item.id, item.title]))

  function handleRemove(entry: LogSource) {
    if (window.confirm(`Remove log source "${entry.name}"?`)) onRemove(entry.id)
  }

  return (
    <section id={id} className="card detail-section">
      <div className="detail-section__head">
        <h2 className="detail-section__title">
          Log Source Coverage
          <span className="detail-section__count">{logSources.length}</span>
        </h2>
        {!showForm && !editingId && (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setShowForm(true)}
          >
            Add log source
          </button>
        )}
      </div>

      <p className="detail-section__help">
        Which data sources support this case, what each can prove, and where its visibility ends.
      </p>

      {guidedMode && (
        <GuidedTip>
          Note what each log source can and cannot prove. Blind spots and retention limits matter as
          much as the evidence you do have.
        </GuidedTip>
      )}

      {showForm && (
        <AddLogSourceForm
          evidence={evidence}
          onAdd={(input) => {
            onAdd(input)
            setShowForm(false)
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {logSources.length === 0 ? (
        <p className="detail-empty">
          No log sources yet. List the data sources behind this case (e.g. endpoint process events,
          Entra ID sign-in logs, firewall, proxy/DNS) and what each can or cannot prove.
        </p>
      ) : (
        <ul className="detail-list">
          {logSources.map((entry) => {
            const linkedEvidence = (entry.relatedEvidenceIds ?? [])
              .map((eid) => evidenceTitleById.get(eid))
              .filter((title): title is string => Boolean(title))
            return (
              <li key={entry.id} className="detail-item">
                <div className="detail-item__head">
                  <strong>{entry.name}</strong>
                  <span className="chip">{logSourceCategoryLabels[entry.category]}</span>
                  <div className="detail-item__actions">
                    <button type="button" className="btn-link" onClick={() => setEditingId(entry.id)}>Edit</button>
                    <button type="button" className="btn-link-danger detail-item__remove" onClick={() => handleRemove(entry)}>Remove</button>
                  </div>
                </div>

                {editingId === entry.id ? (
                  <AddLogSourceForm
                    evidence={evidence}
                    initialValue={{
                      name: entry.name,
                      category: entry.category,
                      proves: entry.proves,
                      limitations: entry.limitations,
                      exampleFields: entry.exampleFields ?? '',
                      relatedEvidenceIds: entry.relatedEvidenceIds ?? [],
                    }}
                    onAdd={(input) => { onUpdate(entry.id, input); setEditingId(null) }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <>
                    {entry.proves && <p className="detail-text"><strong>Proves:</strong> {entry.proves}</p>}
                    {entry.limitations && <p className="detail-text"><strong>Limitations:</strong> {entry.limitations}</p>}
                    {entry.exampleFields && <p className="detail-item__meta">Example fields: {entry.exampleFields}</p>}
                    {linkedEvidence.length > 0 && <p className="detail-item__meta">Evidence: {linkedEvidence.join(', ')}</p>}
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
