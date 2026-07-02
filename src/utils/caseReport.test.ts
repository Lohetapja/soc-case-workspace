import { describe, expect, it } from 'vitest'
import { demoCases } from '../data/demoCases'
import { buildCaseReport } from './caseReport'

describe('buildCaseReport', () => {
  it('renders the complete evidence-backed investigation structure', () => {
    const sample = demoCases[2]
    const report = buildCaseReport(sample)

    for (const heading of [
      '## Executive summary',
      '## Assessment and disposition',
      '## Evidence reviewed',
      '## Timeline of activity',
      '## Analyst reasoning and decision journal',
      '## Findings',
      '## MITRE ATT&CK assessment',
      '## Closure assessment',
      '## Investigation limitations and open questions',
      '## Educational use and synthetic-data disclaimer',
    ]) {
      expect(report).toContain(heading)
    }
    expect(report).toContain(sample.evidence[0].title)
    expect(report).toContain(sample.timeline[0].title)
    expect(report).toContain(sample.findings[0].title)
    expect(report).toContain(sample.mitreMappings[0].techniqueId)
    expect(report).toContain('All data is synthetic')
    expect(report).not.toContain('common follow-ups for this case type')
  })

  it('includes a query appendix when the case has documented queries', () => {
    const withQuery = demoCases.find((c) => (c.queries ?? []).length > 0)!
    const report = buildCaseReport(withQuery)
    expect(report).toContain('## Query appendix (educational examples)')
    expect(report).toContain(withQuery.queries![0].title)
    expect(report).toContain('not production-ready detections')
  })

  it('includes log source coverage, business summary, and framework mapping when present', () => {
    const enriched = demoCases.find(
      (c) => (c.logSources ?? []).length > 0 && c.businessSummary,
    )!
    const report = buildCaseReport(enriched)
    expect(report).toContain('## Log source coverage')
    expect(report).toContain('## Business / stakeholder summary')
    expect(report).toContain(enriched.logSources![0].name)
    const framework = enriched.mitreMappings.find((m) => m.nistCsf || m.cisControl || m.iso27001)
    if (framework) {
      expect(report).toContain('**Framework mapping:**')
    }
  })

  it('includes the vulnerability tracker and remediation verification when present', () => {
    const withVuln = demoCases.find((c) => (c.vulnerabilities ?? []).length > 0)!
    const report = buildCaseReport(withVuln)
    expect(report).toContain('## Vulnerability tracker')
    expect(report).toContain(withVuln.vulnerabilities![0].name)
    const verified = withVuln.recommendations.find((r) => r.verificationNotes)
    if (verified) {
      expect(report).toContain('Verification notes:')
    }
  })

  it('includes a short skills-demonstrated section for portfolio cases', () => {
    const withPortfolio = demoCases.find((c) => c.portfolio)!
    const report = buildCaseReport(withPortfolio)
    expect(report).toContain('## Skills demonstrated (portfolio)')
    expect(report).toContain(withPortfolio.portfolio!.skillsDemonstrated[0])
  })

  it('omits the query appendix when a case has no queries', () => {
    const noQuery = demoCases.find((c) => (c.queries ?? []).length === 0)
    if (noQuery) {
      expect(buildCaseReport(noQuery)).not.toContain('## Query appendix')
    }
  })
})
