import { useState, type FormEvent } from 'react'
import type { EvidenceItem, Finding, QueryLanguage, QueryStatus } from '../types'
import type { NewQueryInput } from '../data/casesStore'
import { queryLanguageLabels, queryStatusLabels } from '../data/labels'
import { isAllowedValue } from '../utils/formValidation'

const languageOptions = Object.keys(queryLanguageLabels) as QueryLanguage[]
const statusOptions = Object.keys(queryStatusLabels) as QueryStatus[]

interface AddQueryFormProps {
  evidence: EvidenceItem[]
  findings: Finding[]
  onAdd: (input: NewQueryInput) => void
  onCancel: () => void
  initialValue?: NewQueryInput
}

/** Form to add or edit one documented (educational) investigation query. */
export function AddQueryForm({ evidence, findings, onAdd, onCancel, initialValue }: AddQueryFormProps) {
  const [title, setTitle] = useState(initialValue?.title ?? '')
  const [language, setLanguage] = useState<QueryLanguage>(initialValue?.language ?? 'kql')
  const [dataSource, setDataSource] = useState(initialValue?.dataSource ?? '')
  const [query, setQuery] = useState(initialValue?.query ?? '')
  const [goal, setGoal] = useState(initialValue?.goal ?? '')
  const [truePositive, setTruePositive] = useState(initialValue?.truePositive ?? '')
  const [falsePositives, setFalsePositives] = useState(initialValue?.falsePositives ?? '')
  const [interpretation, setInterpretation] = useState(initialValue?.interpretation ?? '')
  const [status, setStatus] = useState<QueryStatus>(initialValue?.status ?? 'draft')
  const [evidenceIds, setEvidenceIds] = useState<string[]>(initialValue?.relatedEvidenceIds ?? [])
  const [findingIds, setFindingIds] = useState<string[]>(initialValue?.relatedFindingIds ?? [])
  const [error, setError] = useState<string | null>(null)

  function toggle(list: string[], setList: (next: string[]) => void, id: string) {
    setList(list.includes(id) ? list.filter((value) => value !== id) : [...list, id])
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) {
      setError('A query title is required.')
      return
    }
    if (!query.trim()) {
      setError('Query text is required.')
      return
    }
    if (!isAllowedValue(language, languageOptions) || !isAllowedValue(status, statusOptions)) {
      setError('Choose a valid query language and status.')
      return
    }
    setError(null)
    onAdd({
      title,
      language,
      dataSource,
      query,
      goal,
      truePositive,
      falsePositives,
      interpretation,
      status,
      relatedEvidenceIds: evidenceIds,
      relatedFindingIds: findingIds,
    })
  }

  return (
    <form className="form query-form" onSubmit={handleSubmit} aria-label={initialValue ? 'Edit query' : 'Add query'}>
      <div className="form__field">
        <label className="form__label" htmlFor="q-title">Title</label>
        <input
          id="q-title"
          className="form__input"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Office application spawning PowerShell"
          autoFocus
        />
      </div>

      <div className="form__row--inline">
        <div className="form__field">
          <label className="form__label" htmlFor="q-language">Language</label>
          <select
            id="q-language"
            className="form__select"
            value={language}
            onChange={(event) => setLanguage(event.target.value as QueryLanguage)}
          >
            {languageOptions.map((value) => (
              <option key={value} value={value}>{queryLanguageLabels[value]}</option>
            ))}
          </select>
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="q-source">Data source</label>
          <input
            id="q-source"
            className="form__input"
            value={dataSource}
            onChange={(event) => setDataSource(event.target.value)}
            placeholder="e.g. DeviceProcessEvents (MDE)"
          />
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="q-status">Status</label>
          <select
            id="q-status"
            className="form__select"
            value={status}
            onChange={(event) => setStatus(event.target.value as QueryStatus)}
          >
            {statusOptions.map((value) => (
              <option key={value} value={value}>{queryStatusLabels[value]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="q-query">Query</label>
        <textarea
          id="q-query"
          className="form__textarea query-form__code"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Paste an example query (synthetic data only). Not executed."
          rows={6}
          spellCheck={false}
        />
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="q-goal">What it looks for</label>
        <textarea
          id="q-goal"
          className="form__textarea"
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
          placeholder="What the query is trying to find."
        />
      </div>

      <div className="form__row--inline">
        <div className="form__field">
          <label className="form__label" htmlFor="q-tp">Expected true positive</label>
          <textarea
            id="q-tp"
            className="form__textarea"
            value={truePositive}
            onChange={(event) => setTruePositive(event.target.value)}
            placeholder="The signal that would confirm the finding."
          />
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="q-fp">Possible false positives</label>
          <textarea
            id="q-fp"
            className="form__textarea"
            value={falsePositives}
            onChange={(event) => setFalsePositives(event.target.value)}
            placeholder="Benign patterns that could also match."
          />
        </div>
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="q-interp">Analyst interpretation</label>
        <textarea
          id="q-interp"
          className="form__textarea"
          value={interpretation}
          onChange={(event) => setInterpretation(event.target.value)}
          placeholder="What a match means for this case."
        />
      </div>

      {evidence.length > 0 && (
        <fieldset className="form__checks">
          <legend>Supporting evidence</legend>
          {evidence.map((item) => (
            <label key={item.id} className="form__check">
              <input
                type="checkbox"
                checked={evidenceIds.includes(item.id)}
                onChange={() => toggle(evidenceIds, setEvidenceIds, item.id)}
              />
              <span>{item.title}</span>
            </label>
          ))}
        </fieldset>
      )}

      {findings.length > 0 && (
        <fieldset className="form__checks">
          <legend>Supporting findings</legend>
          {findings.map((finding) => (
            <label key={finding.id} className="form__check">
              <input
                type="checkbox"
                checked={findingIds.includes(finding.id)}
                onChange={() => toggle(findingIds, setFindingIds, finding.id)}
              />
              <span>{finding.title}</span>
            </label>
          ))}
        </fieldset>
      )}

      {error && <p className="form__error" role="alert">{error}</p>}

      <div className="form__actions">
        <button type="submit" className="btn">{initialValue ? 'Save query' : 'Add query'}</button>
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
