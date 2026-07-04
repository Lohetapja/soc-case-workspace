import type { SocCase } from '../types'
import { decisionAtlas } from '../data/decisionAtlas'
import { artifactAtlas } from '../data/artifactAtlas'
import type { CustomDecisionTree } from '../data/customTrees'
import {
  closureStatusLabels,
  confidenceLabels,
  entityTypeLabels,
  evidenceTypeLabels,
  findingCategoryLabels,
  findingStatusLabels,
  logSourceCategoryLabels,
  nistCsfLabels,
  priorityLabels,
  queryLanguageLabels,
  queryStatusLabels,
  questionStatusLabels,
  recommendationCategoryLabels,
  recommendationStatusLabels,
  timelinePhaseLabels,
  verdictLabels,
  vulnerabilityExposureLabels,
  vulnerabilitySeverityLabels,
  vulnerabilityStatusLabels,
} from '../data/labels'

/**
 * Local, dependency-free case search. Pure substring matching over the canonical
 * `SocCase` records already held in memory (sourced from localStorage). No
 * network, no index, no external service — synthetic data stays in the browser.
 */

export type SearchResultType =
  | 'case'
  | 'entity'
  | 'evidence'
  | 'logsource'
  | 'timeline'
  | 'question'
  | 'finding'
  | 'mitre'
  | 'closure'
  | 'recommendation'
  | 'vulnerability'
  | 'query'
  | 'lab'
  | 'atlas'

export interface SearchResult {
  /** Stable key for React lists. */
  id: string
  type: SearchResultType
  caseId: string
  caseTitle: string
  /** Title/label of the matching item. */
  itemTitle: string
  /** Which field/section the match was found in. */
  section: string
  /** Short preview around the matched text. */
  snippet: string
}

/** Display order + labels for the result groups. */
export const SEARCH_GROUPS: { type: SearchResultType; label: string }[] = [
  { type: 'case', label: 'Case' },
  { type: 'entity', label: 'Affected Entity' },
  { type: 'evidence', label: 'Evidence' },
  { type: 'logsource', label: 'Log Source' },
  { type: 'timeline', label: 'Timeline' },
  { type: 'question', label: 'Decision Journal' },
  { type: 'finding', label: 'Finding' },
  { type: 'mitre', label: 'MITRE Mapping' },
  { type: 'closure', label: 'Closure' },
  { type: 'recommendation', label: 'Recommendation' },
  { type: 'vulnerability', label: 'Vulnerability' },
  { type: 'query', label: 'Query' },
  { type: 'lab', label: 'Lab Notes' },
  { type: 'atlas', label: 'Decision Atlas' },
]

/** Ignore very short queries to keep results meaningful. */
export const MIN_QUERY_LENGTH = 2

const SNIPPET_RADIUS = 48

/** Build a short preview window centered on the first match. */
function buildSnippet(text: string, query: string): string {
  const index = text.toLowerCase().indexOf(query)
  if (index === -1) return text.length > 120 ? `${text.slice(0, 119)}…` : text
  const start = Math.max(0, index - SNIPPET_RADIUS)
  const end = Math.min(text.length, index + query.length + SNIPPET_RADIUS)
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`
}

interface SearchField {
  label: string
  value?: string | null
}

/** First field whose value contains the (already lowercased) query. */
function firstMatch(fields: SearchField[], query: string): { label: string; snippet: string } | null {
  for (const field of fields) {
    const value = field.value?.trim()
    if (value && value.toLowerCase().includes(query)) {
      return { label: field.label, snippet: buildSnippet(value, query) }
    }
  }
  return null
}

/**
 * Search local cases for `rawQuery`. Case-insensitive substring match across the
 * fields listed below. Returns a flat, ordered list of results (grouped in the UI
 * via {@link SEARCH_GROUPS}). Empty/too-short queries return no results.
 */
export function searchCases(cases: SocCase[], rawQuery: string): SearchResult[] {
  const query = rawQuery.trim().toLowerCase()
  if (query.length < MIN_QUERY_LENGTH) return []

  const results: SearchResult[] = []

  for (const socCase of cases) {
    const push = (
      type: SearchResultType,
      itemTitle: string,
      match: { label: string; snippet: string } | null,
      idSuffix: string,
    ) => {
      if (!match) return
      results.push({
        id: `${socCase.id}:${type}:${idSuffix}`,
        type,
        caseId: socCase.id,
        caseTitle: socCase.title,
        itemTitle,
        section: match.label,
        snippet: match.snippet,
      })
    }

    push(
      'case',
      socCase.title,
      firstMatch(
        [
          { label: 'Case title', value: socCase.title },
          { label: 'Case summary', value: socCase.summary },
          { label: 'Business summary', value: socCase.businessSummary },
          { label: 'Skills demonstrated', value: socCase.portfolio?.skillsDemonstrated.join(', ') },
          { label: 'Role alignment', value: socCase.portfolio?.roleAlignment.join(', ') },
          { label: 'Tools & concepts', value: socCase.portfolio?.toolsAndConcepts?.join(', ') },
          { label: 'Frameworks covered', value: socCase.portfolio?.frameworksCovered?.join(', ') },
          { label: 'Portfolio value', value: socCase.portfolio?.portfolioValue },
        ],
        query,
      ),
      'meta',
    )

    ;(socCase.logSources ?? []).forEach((entry) => {
      push(
        'logsource',
        entry.name,
        firstMatch(
          [
            { label: 'Source name', value: entry.name },
            { label: 'Category', value: logSourceCategoryLabels[entry.category] },
            { label: 'Proves', value: entry.proves },
            { label: 'Limitations', value: entry.limitations },
            { label: 'Example fields', value: entry.exampleFields },
          ],
          query,
        ),
        entry.id,
      )
    })

    socCase.affectedEntities.forEach((entity) => {
      push(
        'entity',
        entity.value,
        firstMatch(
          [
            { label: 'Entity value', value: entity.value },
            { label: 'Entity type', value: entityTypeLabels[entity.type] },
            { label: 'Entity role', value: entity.role },
            { label: 'Entity description', value: entity.description },
          ],
          query,
        ),
        entity.id,
      )
    })

    socCase.evidence.forEach((item) => {
      push(
        'evidence',
        item.title,
        firstMatch(
          [
            { label: 'Evidence title', value: item.title },
            { label: 'Evidence detail', value: item.detail },
            { label: 'Evidence source', value: item.source },
            { label: 'Evidence type', value: evidenceTypeLabels[item.type] },
            { label: 'Analyst note', value: item.analystNote },
          ],
          query,
        ),
        item.id,
      )
    })

    socCase.timeline.forEach((event) => {
      push(
        'timeline',
        event.title,
        firstMatch(
          [
            { label: 'Timeline title', value: event.title },
            { label: 'Timeline description', value: event.description },
            { label: 'Timeline phase', value: event.phase ? timelinePhaseLabels[event.phase] : undefined },
          ],
          query,
        ),
        event.id,
      )
    })

    socCase.analystQuestions.forEach((question) => {
      push(
        'question',
        question.question,
        firstMatch(
          [
            { label: 'Question', value: question.question },
            { label: 'Answer', value: question.answer },
            { label: 'Rationale', value: question.rationale },
            { label: 'Status', value: questionStatusLabels[question.status] },
          ],
          query,
        ),
        question.id,
      )
    })

    socCase.findings.forEach((finding) => {
      push(
        'finding',
        finding.title,
        firstMatch(
          [
            { label: 'Finding title', value: finding.title },
            { label: 'Finding description', value: finding.description },
            { label: 'Confidence', value: confidenceLabels[finding.confidence] },
            { label: 'Status', value: finding.status ? findingStatusLabels[finding.status] : undefined },
            { label: 'Category', value: finding.category ? findingCategoryLabels[finding.category] : undefined },
          ],
          query,
        ),
        finding.id,
      )
    })

    socCase.mitreMappings.forEach((mapping) => {
      push(
        'mitre',
        `${mapping.techniqueId} ${mapping.techniqueName}`,
        firstMatch(
          [
            { label: 'Technique ID', value: mapping.techniqueId },
            { label: 'Technique name', value: mapping.techniqueName },
            { label: 'Tactic', value: mapping.tactic },
            { label: 'Rationale', value: mapping.rationale },
            // Framework names are embedded in the value so searches for
            // "NIST" / "CIS" / "ISO" match the mapping, not just the label.
            { label: 'NIST CSF', value: mapping.nistCsf ? `NIST CSF ${nistCsfLabels[mapping.nistCsf]}` : undefined },
            { label: 'CIS Control', value: mapping.cisControl ? `CIS ${mapping.cisControl}` : undefined },
            { label: 'ISO 27001', value: mapping.iso27001 ? `ISO 27001 ${mapping.iso27001}` : undefined },
            { label: 'Confidence', value: confidenceLabels[mapping.confidence] },
          ],
          query,
        ),
        mapping.id,
      )
    })

    const closure = socCase.closure
    if (closure) {
      push(
        'closure',
        'Closure decision',
        firstMatch(
          [
            { label: 'Classification', value: closure.verdict ? verdictLabels[closure.verdict] : undefined },
            { label: 'Closure status', value: closure.closureStatus ? closureStatusLabels[closure.closureStatus] : undefined },
            { label: 'Closure rationale', value: closure.rationale },
            { label: 'Recommended action', value: closure.recommendedAction },
            { label: 'Impact summary', value: closure.impactSummary },
          ],
          query,
        ),
        'closure',
      )
    }

    socCase.recommendations.forEach((recommendation) => {
      push(
        'recommendation',
        recommendation.title,
        firstMatch(
          [
            { label: 'Recommendation', value: recommendation.title },
            { label: 'Description', value: recommendation.description },
            { label: 'Priority', value: priorityLabels[recommendation.priority] },
            { label: 'Category', value: recommendation.category ? recommendationCategoryLabels[recommendation.category] : undefined },
            { label: 'Status', value: recommendation.status ? recommendationStatusLabels[recommendation.status] : undefined },
            { label: 'Owner', value: recommendation.owner },
            { label: 'Risk', value: recommendation.risk },
            { label: 'Verification', value: recommendation.verificationStep },
            { label: 'Verification notes', value: recommendation.verificationNotes },
          ],
          query,
        ),
        recommendation.id,
      )
    })

    ;(socCase.vulnerabilities ?? []).forEach((entry) => {
      push(
        'vulnerability',
        entry.name,
        firstMatch(
          [
            { label: 'Vulnerability', value: entry.name },
            { label: 'CVE', value: entry.cve },
            { label: 'Asset', value: entry.asset },
            { label: 'Severity', value: vulnerabilitySeverityLabels[entry.severity] },
            { label: 'Exposure', value: vulnerabilityExposureLabels[entry.exposure] },
            { label: 'Business impact', value: entry.businessImpact },
            { label: 'Remediation', value: entry.remediation },
            { label: 'Owner', value: entry.owner },
            { label: 'Status', value: vulnerabilityStatusLabels[entry.status] },
            { label: 'Verification notes', value: entry.verificationNotes },
          ],
          query,
        ),
        entry.id,
      )
    })

    ;(socCase.queries ?? []).forEach((entry) => {
      push(
        'query',
        entry.title,
        firstMatch(
          [
            { label: 'Query title', value: entry.title },
            { label: 'Language', value: queryLanguageLabels[entry.language] },
            { label: 'Data source', value: entry.dataSource },
            { label: 'Query text', value: entry.query },
            { label: 'Goal', value: entry.goal },
            { label: 'True positive', value: entry.truePositive },
            { label: 'False positives', value: entry.falsePositives },
            { label: 'Interpretation', value: entry.interpretation },
            { label: 'Status', value: queryStatusLabels[entry.status] },
          ],
          query,
        ),
        entry.id,
      )
    })

    const lab = socCase.lab
    if (lab?.enabled) {
      push(
        'lab',
        lab.labName || lab.platform || 'Lab notes',
        firstMatch(
          [
            { label: 'Lab platform', value: lab.platform },
            { label: 'Lab name', value: lab.labName },
            { label: 'Scenario summary', value: lab.scenarioSummary },
            { label: 'Tools used', value: lab.toolsUsed },
            { label: 'Learning notes', value: lab.learningNotes },
          ],
          query,
        ),
        'lab',
      )
    }
  }

  return results
}

/**
 * Search the static Decision Atlas library. Same substring semantics as
 * {@link searchCases}; results carry the atlas entry id in `caseId` and are
 * routed to the Decision Atlas page by the Search UI.
 */
export function searchAtlas(rawQuery: string): SearchResult[] {
  const query = rawQuery.trim().toLowerCase()
  if (query.length < MIN_QUERY_LENGTH) return []

  const results: SearchResult[] = []
  for (const entry of decisionAtlas) {
    const match = firstMatch(
      [
        { label: 'Title', value: entry.title },
        { label: 'Summary', value: entry.summary },
        { label: 'Scenario', value: entry.scenario },
        { label: 'Role alignment', value: entry.roleAlignment.join(', ') },
        { label: 'Cert mapping', value: entry.certMapping.join(', ') },
        { label: 'MITRE', value: entry.mitre.join(' · ') },
        { label: 'Frameworks', value: entry.frameworkTags?.join(' · ') },
        { label: 'Evidence needed', value: entry.evidenceNeeded.map((item) => `${item.name} — ${item.whyItMatters}`).join(' • ') },
        { label: 'Decision questions', value: entry.decisionPoints?.map((point) => point.question).join(' • ') },
        { label: 'Outcomes', value: entry.outcomes.map((outcome) => `${outcome.outcome}: ${outcome.meaning}`).join(' • ') },
        { label: 'False positives', value: entry.falsePositives?.join(' • ') },
        { label: 'Common mistakes', value: entry.commonMistakes.join(' • ') },
        { label: 'Report note', value: entry.reportNote },
      ],
      query,
    )
    if (match) {
      results.push({
        id: `atlas:${entry.id}`,
        type: 'atlas',
        caseId: entry.id,
        caseTitle: 'Decision Atlas',
        itemTitle: entry.title,
        section: match.label,
        snippet: match.snippet,
      })
    }
  }
  return results
}

/**
 * Search the current Decision Atlas IA: seeded defensive/playbook entries plus
 * local custom trees. Custom content is treated as text/data only.
 */
export function searchDecisionAtlas(
  rawQuery: string,
  cases: SocCase[] = [],
  customTrees: CustomDecisionTree[] = [],
): SearchResult[] {
  const query = rawQuery.trim().toLowerCase()
  if (query.length < MIN_QUERY_LENGTH) return []

  const results: SearchResult[] = []
  const caseTitleById = new Map(cases.map((socCase) => [socCase.id, socCase.title]))

  for (const entry of decisionAtlas.filter((item) => item.perspective === 'defensive')) {
    const match = firstMatch(
      [
        { label: 'Title', value: entry.title },
        { label: 'Summary', value: entry.summary },
        { label: 'Scenario', value: entry.scenario },
        { label: 'Role alignment', value: entry.roleAlignment.join(', ') },
        { label: 'Cert mapping', value: entry.certMapping.join(', ') },
        { label: 'MITRE', value: entry.mitre.join(' | ') },
        { label: 'Frameworks', value: entry.frameworkTags?.join(' | ') },
        { label: 'Evidence needed', value: entry.evidenceNeeded.map((item) => `${item.name}: ${item.whyItMatters}`).join(' | ') },
        { label: 'Decision questions', value: entry.decisionPoints?.map((point) => point.question).join(' | ') },
        { label: 'Outcomes', value: entry.outcomes.map((outcome) => `${outcome.outcome}: ${outcome.meaning}`).join(' | ') },
        { label: 'False positives', value: entry.falsePositives?.join(' | ') },
        { label: 'Common mistakes', value: entry.commonMistakes.join(' | ') },
        { label: 'Related cases', value: (entry.relatedCaseIds ?? []).map((id) => caseTitleById.get(id)).filter(Boolean).join(', ') },
        { label: 'Report note', value: entry.reportNote },
      ],
      query,
    )
    if (match) {
      results.push({
        id: `atlas:${entry.id}`,
        type: 'atlas',
        caseId: entry.id,
        caseTitle: 'Decision Atlas',
        itemTitle: entry.title,
        section: entry.kind === 'playbook' ? 'Playbook' : 'Defensive Tree',
        snippet: match.snippet,
      })
    }
  }

  for (const entry of artifactAtlas) {
    const match = firstMatch(
      [
        { label: 'Artifact', value: entry.title },
        { label: 'Category', value: entry.category },
        { label: 'Helps answer', value: entry.helpsAnswer },
        { label: 'Where to see', value: entry.whereToSee.join(' | ') },
        { label: 'Tools and logs', value: entry.toolsLogs.join(' | ') },
        { label: 'Fields to inspect', value: entry.fieldsToInspect.join(' | ') },
        { label: 'Suspicious signs', value: entry.suspiciousSigns.join(' | ') },
        { label: 'Benign explanations', value: entry.benignExplanations.join(' | ') },
        { label: 'Next checks', value: entry.nextChecks.join(' | ') },
        { label: 'Interview note', value: entry.interviewNote },
        { label: 'Report wording', value: entry.reportWording },
        { label: 'MITRE', value: entry.mitre?.join(' | ') },
        { label: 'Frameworks', value: entry.frameworkTags?.join(' | ') },
        { label: 'Related cases', value: (entry.relatedCaseIds ?? []).map((id) => caseTitleById.get(id)).filter(Boolean).join(', ') },
      ],
      query,
    )
    if (match) {
      results.push({
        id: `atlas:artifact:${entry.id}`,
        type: 'atlas',
        caseId: entry.id,
        caseTitle: 'Decision Atlas',
        itemTitle: entry.title,
        section: 'Artifact Atlas',
        snippet: match.snippet,
      })
    }
  }

  for (const tree of customTrees) {
    const relatedCaseTitle = tree.sourceCaseId ? caseTitleById.get(tree.sourceCaseId) : undefined
    const match = firstMatch(
      [
        { label: 'Tree title', value: tree.title },
        { label: 'Description', value: tree.description },
        { label: 'Perspective', value: tree.perspective },
        { label: 'Source', value: tree.source },
        { label: 'Related case', value: relatedCaseTitle },
        { label: 'Tags', value: tree.tags.join(', ') },
        { label: 'Role alignment', value: tree.roleAlignment.join(', ') },
        { label: 'Cert mapping', value: tree.certMapping.join(', ') },
        { label: 'MITRE mapping', value: tree.mitreMapping.join(' | ') },
        { label: 'Nodes', value: tree.nodes.map((node) => `${node.title} ${node.summary ?? ''} ${node.details ?? ''}`).join(' | ') },
        {
          label: 'Branches',
          value: tree.branches
            .map((branch) => `${branch.label} ${branch.meaning ?? ''} ${branch.conditionNote ?? ''}`)
            .join(' | '),
        },
        { label: 'Report note', value: tree.reportNote },
        { label: 'Notes', value: tree.notes },
        { label: 'Safety scope', value: tree.safetyScopeNote },
      ],
      query,
    )
    if (match) {
      results.push({
        id: `atlas:custom:${tree.id}`,
        type: 'atlas',
        caseId: tree.id,
        caseTitle: 'Decision Atlas',
        itemTitle: tree.title,
        section: tree.source === 'case-derived' ? 'Case-derived Decision Tree' : 'Custom Decision Tree',
        snippet: match.snippet,
      })
    }
  }

  return results
}
