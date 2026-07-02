import { useState, type FormEvent } from 'react'
import type { EvidenceItem, LogSourceCategory } from '../types'
import type { NewLogSourceInput } from '../data/casesStore'
import { logSourceCategoryLabels } from '../data/labels'
import { isAllowedValue } from '../utils/formValidation'

const categoryOptions = Object.keys(logSourceCategoryLabels) as LogSourceCategory[]

interface AddLogSourceFormProps {
  evidence: EvidenceItem[]
  onAdd: (input: NewLogSourceInput) => void
  onCancel: () => void
  initialValue?: NewLogSourceInput
}

/** Form to add or edit one log/data source used in the investigation. */
export function AddLogSourceForm({ evidence, onAdd, onCancel, initialValue }: AddLogSourceFormProps) {
  const [name, setName] = useState(initialValue?.name ?? '')
  const [category, setCategory] = useState<LogSourceCategory>(initialValue?.category ?? 'endpoint')
  const [proves, setProves] = useState(initialValue?.proves ?? '')
  const [limitations, setLimitations] = useState(initialValue?.limitations ?? '')
  const [exampleFields, setExampleFields] = useState(initialValue?.exampleFields ?? '')
  const [evidenceIds, setEvidenceIds] = useState<string[]>(initialValue?.relatedEvidenceIds ?? [])
  const [error, setError] = useState<string | null>(null)

  function toggleEvidence(id: string) {
    setEvidenceIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError('A source name is required.')
      return
    }
    if (!isAllowedValue(category, categoryOptions)) {
      setError('Choose a valid source category.')
      return
    }
    setError(null)
    onAdd({ name, category, proves, limitations, exampleFields, relatedEvidenceIds: evidenceIds })
  }

  return (
    <form className="form" onSubmit={handleSubmit} aria-label={initialValue ? 'Edit log source' : 'Add log source'}>
      <div className="form__row--inline">
        <div className="form__field">
          <label className="form__label" htmlFor="ls-name">Source name</label>
          <input
            id="ls-name"
            className="form__input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Entra ID sign-in logs"
            autoFocus
          />
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="ls-category">Category</label>
          <select
            id="ls-category"
            className="form__select"
            value={category}
            onChange={(event) => setCategory(event.target.value as LogSourceCategory)}
          >
            {categoryOptions.map((value) => (
              <option key={value} value={value}>{logSourceCategoryLabels[value]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="ls-proves">What it helps prove</label>
        <textarea
          id="ls-proves"
          className="form__textarea"
          value={proves}
          onChange={(event) => setProves(event.target.value)}
          placeholder="What this source can confirm."
        />
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="ls-limits">Limitations / missing visibility</label>
        <textarea
          id="ls-limits"
          className="form__textarea"
          value={limitations}
          onChange={(event) => setLimitations(event.target.value)}
          placeholder="What this source cannot show (blind spots, retention, coverage)."
        />
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="ls-fields">Example fields (optional)</label>
        <input
          id="ls-fields"
          className="form__input"
          value={exampleFields}
          onChange={(event) => setExampleFields(event.target.value)}
          placeholder="e.g. UserPrincipalName, IPAddress, ResultType"
        />
      </div>

      {evidence.length > 0 && (
        <fieldset className="form__checks">
          <legend>Evidence from this source</legend>
          {evidence.map((item) => (
            <label key={item.id} className="form__check">
              <input
                type="checkbox"
                checked={evidenceIds.includes(item.id)}
                onChange={() => toggleEvidence(item.id)}
              />
              <span>{item.title}</span>
            </label>
          ))}
        </fieldset>
      )}

      {error && <p className="form__error" role="alert">{error}</p>}

      <div className="form__actions">
        <button type="submit" className="btn">{initialValue ? 'Save log source' : 'Add log source'}</button>
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
