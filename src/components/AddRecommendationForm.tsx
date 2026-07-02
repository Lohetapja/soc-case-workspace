import { useState, type FormEvent } from 'react'
import type { RecommendationCategory, RecommendationPriority, RecommendationStatus } from '../types'
import type { NewRecommendationInput } from '../data/casesStore'
import { priorityLabels, recommendationCategoryLabels, recommendationStatusLabels } from '../data/labels'
import { isAllowedValue } from '../utils/formValidation'

const categories = Object.keys(recommendationCategoryLabels) as RecommendationCategory[]
const priorities = Object.keys(priorityLabels) as RecommendationPriority[]
const statuses = Object.keys(recommendationStatusLabels) as RecommendationStatus[]

interface AddRecommendationFormProps {
  onAdd: (input: NewRecommendationInput) => void
  onCancel: () => void
}

export function AddRecommendationForm({ onAdd, onCancel }: AddRecommendationFormProps) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<RecommendationCategory>('monitoring')
  const [priority, setPriority] = useState<RecommendationPriority>('medium')
  const [status, setStatus] = useState<RecommendationStatus>('proposed')
  const [description, setDescription] = useState('')
  const [owner, setOwner] = useState('')
  const [risk, setRisk] = useState('')
  const [verificationStep, setVerificationStep] = useState('')
  const [verificationNotes, setVerificationNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) {
      setError('A recommendation title or action is required.')
      return
    }
    if (
      !isAllowedValue(category, categories) ||
      !isAllowedValue(priority, priorities) ||
      !isAllowedValue(status, statuses)
    ) {
      setError('Choose valid recommendation category, priority, and status values.')
      return
    }
    setError(null)
    onAdd({ title, category, priority, status, description, owner, risk, verificationStep, verificationNotes })
  }

  return (
    <form className="form recommendation-form" onSubmit={handleSubmit} aria-label="Add recommendation">
      <div className="form__field">
        <label className="form__label" htmlFor="rec-title">Title / action</label>
        <input id="rec-title" className="form__input" value={title} onChange={(event) => setTitle(event.target.value)} autoFocus />
      </div>
      <div className="form__row--inline">
        <div className="form__field"><label className="form__label" htmlFor="rec-category">Category</label><select id="rec-category" className="form__select" value={category} onChange={(event) => setCategory(event.target.value as RecommendationCategory)}>{categories.map((value) => <option key={value} value={value}>{recommendationCategoryLabels[value]}</option>)}</select></div>
        <div className="form__field"><label className="form__label" htmlFor="rec-priority">Priority</label><select id="rec-priority" className="form__select" value={priority} onChange={(event) => setPriority(event.target.value as RecommendationPriority)}>{priorities.map((value) => <option key={value} value={value}>{priorityLabels[value]}</option>)}</select></div>
        <div className="form__field"><label className="form__label" htmlFor="rec-status">Status</label><select id="rec-status" className="form__select" value={status} onChange={(event) => setStatus(event.target.value as RecommendationStatus)}>{statuses.map((value) => <option key={value} value={value}>{recommendationStatusLabels[value]}</option>)}</select></div>
      </div>
      <div className="form__field">
        <label className="form__label" htmlFor="rec-notes">Rationale / notes</label>
        <textarea id="rec-notes" className="form__textarea" value={description} onChange={(event) => setDescription(event.target.value)} />
      </div>
      <div className="form__row--inline">
        <div className="form__field">
          <label className="form__label" htmlFor="rec-owner">Owner (optional)</label>
          <input id="rec-owner" className="form__input" value={owner} onChange={(event) => setOwner(event.target.value)} placeholder="e.g. Endpoint team" />
        </div>
        <div className="form__field">
          <label className="form__label" htmlFor="rec-risk">Risk / impact if not done (optional)</label>
          <input id="rec-risk" className="form__input" value={risk} onChange={(event) => setRisk(event.target.value)} placeholder="e.g. Repeat compromise likely" />
        </div>
      </div>
      <div className="form__field">
        <label className="form__label" htmlFor="rec-verify-step">Verification step (optional)</label>
        <input id="rec-verify-step" className="form__input" value={verificationStep} onChange={(event) => setVerificationStep(event.target.value)} placeholder="How completion will be confirmed." />
      </div>
      <div className="form__field">
        <label className="form__label" htmlFor="rec-verify-notes">Verification result / notes (optional)</label>
        <textarea id="rec-verify-notes" className="form__textarea" value={verificationNotes} onChange={(event) => setVerificationNotes(event.target.value)} placeholder="Result of verifying the action." />
      </div>
      {error && <p className="form__error" role="alert">{error}</p>}
      <div className="form__actions"><button type="submit" className="btn">Add recommendation</button><button type="button" className="btn btn--secondary" onClick={onCancel}>Cancel</button></div>
    </form>
  )
}
