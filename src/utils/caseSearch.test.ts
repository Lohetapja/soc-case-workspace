import { describe, expect, it } from 'vitest'
import type { SocCase } from '../types'
import { demoCases } from '../data/demoCases'
import { createBlankTree, createTreeFromCase } from '../data/customTrees'
import { MIN_QUERY_LENGTH, searchAtlas, searchCases, searchDecisionAtlas } from './caseSearch'

const sample = demoCases[0]

describe('searchCases', () => {
  it('ignores empty and too-short queries', () => {
    expect(searchCases(demoCases, '')).toEqual([])
    expect(searchCases(demoCases, '   ')).toEqual([])
    expect(searchCases(demoCases, 'a'.repeat(MIN_QUERY_LENGTH - 1))).toEqual([])
  })

  it('is case-insensitive and finds the matching case by title', () => {
    const upper = searchCases(demoCases, sample.title.toUpperCase())
    const lower = searchCases(demoCases, sample.title.toLowerCase())
    expect(lower.length).toEqual(upper.length)
    expect(upper.some((r) => r.type === 'case' && r.caseId === sample.id)).toBe(true)
  })

  it('finds an evidence value and reports its case + section', () => {
    const evidence = sample.evidence[0]
    const term = evidence.title.split(' ')[0]
    const results = searchCases(demoCases, term)
    const hit = results.find((r) => r.caseId === sample.id && r.type === 'evidence')
    expect(hit).toBeTruthy()
    expect(hit?.caseTitle).toBe(sample.title)
    expect(hit?.snippet.toLowerCase()).toContain(term.toLowerCase())
  })

  it('matches a MITRE technique id when present', () => {
    const withMitre = demoCases.find((c) => c.mitreMappings.length > 0)
    expect(withMitre).toBeTruthy()
    const techniqueId = withMitre!.mitreMappings[0].techniqueId
    const results = searchCases(demoCases, techniqueId)
    expect(results.some((r) => r.type === 'mitre' && r.caseId === withMitre!.id)).toBe(true)
  })

  it('finds documented queries by language and query text', () => {
    const withQuery = demoCases.find((c) => (c.queries ?? []).length > 0)
    expect(withQuery).toBeTruthy()
    const byText = searchCases(demoCases, 'DeviceProcessEvents')
    expect(byText.some((r) => r.type === 'query')).toBe(true)
    const byLanguage = searchCases(demoCases, 'Splunk')
    expect(byLanguage.some((r) => r.type === 'query')).toBe(true)
  })

  it('finds log sources and framework labels', () => {
    const withLogSource = demoCases.find((c) => (c.logSources ?? []).length > 0)
    expect(withLogSource).toBeTruthy()
    const bySource = searchCases(demoCases, 'sign-in logs')
    expect(bySource.some((r) => r.type === 'logsource')).toBe(true)
    const byFramework = searchCases(demoCases, 'Account Management')
    expect(byFramework.some((r) => r.type === 'mitre')).toBe(true)
  })

  it('finds tracked vulnerabilities by name, CVE, and asset', () => {
    const withVuln = demoCases.find((c) => (c.vulnerabilities ?? []).length > 0)
    expect(withVuln).toBeTruthy()
    const vuln = withVuln!.vulnerabilities![0]
    expect(searchCases(demoCases, vuln.name.split(' ')[0]).some((r) => r.type === 'vulnerability')).toBe(true)
    if (vuln.cve) {
      expect(searchCases(demoCases, 'CVE-2026-00000').some((r) => r.type === 'vulnerability')).toBe(true)
    }
    expect(searchCases(demoCases, 'web-edge-01').some((r) => r.type === 'vulnerability')).toBe(true)
  })

  it('finds portfolio skills and role alignment on sample cases', () => {
    const bySkill = searchCases(demoCases, 'SOC triage')
    expect(bySkill.some((r) => r.type === 'case' && r.section === 'Skills demonstrated')).toBe(true)
    const byRole = searchCases(demoCases, 'Vulnerability Management Analyst')
    expect(byRole.some((r) => r.type === 'case' && r.section === 'Role alignment')).toBe(true)
  })

  it('finds Decision Atlas entries by title, cert, and content', () => {
    expect(searchAtlas('')).toEqual([])
    const byTitle = searchDecisionAtlas('Suspicious PowerShell', demoCases)
    expect(byTitle.some((r) => r.type === 'atlas')).toBe(true)
    const byCert = searchDecisionAtlas('SC-200', demoCases)
    expect(byCert.length).toBeGreaterThan(0)
    expect(byCert.every((r) => r.type === 'atlas')).toBe(true)
    const bySpray = searchDecisionAtlas('password spray', demoCases)
    expect(bySpray.some((r) => r.itemTitle.toLowerCase().includes('password spray'))).toBe(true)
  })

  it('finds Artifact Atlas entries in Decision Atlas search', () => {
    const byArtifact = searchDecisionAtlas('scheduled task', demoCases)
    expect(byArtifact.some((r) => r.section === 'Artifact Atlas')).toBe(true)
    const byField = searchDecisionAtlas('parent process', demoCases)
    expect(byField.some((r) => r.section === 'Artifact Atlas')).toBe(true)
  })

  it('finds custom and case-derived Decision Atlas trees', () => {
    const customTree = {
      ...createBlankTree(),
      title: 'Private containment reasoning',
      tags: ['containment'],
      nodes: [
        { id: 'node-root', type: 'root' as const, title: 'Private containment reasoning' },
        { id: 'node-decision', type: 'decision' as const, title: 'Is endpoint isolation justified?' },
      ],
      branches: [
        {
          id: 'branch-supported',
          fromNodeId: 'node-root',
          toNodeId: 'node-decision',
          label: 'Evidence supports containment',
        },
      ],
      reportNote: 'Containment decision note',
    }
    const caseDerived = createTreeFromCase(demoCases[0])

    const customResults = searchDecisionAtlas('containment decision', demoCases, [customTree, caseDerived])
    expect(customResults.some((result) => result.section === 'Custom Decision Tree')).toBe(true)

    const derivedResults = searchDecisionAtlas(demoCases[0].title, demoCases, [caseDerived])
    expect(derivedResults.some((result) => result.section === 'Case-derived Decision Tree')).toBe(true)
  })

  it('returns no results for text that does not exist', () => {
    const results = searchCases(demoCases, 'zzzznotpresentquery')
    expect(results).toEqual([])
  })

  it('does not crash on a minimal case with no optional sections', () => {
    const blank: SocCase = {
      id: 'case-blank',
      title: 'Nothing here',
      summary: '',
      source: 'other',
      severity: 'low',
      status: 'new',
      owner: 'unassigned',
      affectedEntities: [],
      evidence: [],
      timeline: [],
      analystQuestions: [],
      findings: [],
      mitreMappings: [],
      recommendations: [],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    }
    const results = searchCases([blank], 'nothing')
    expect(results).toHaveLength(1)
    expect(results[0].type).toBe('case')
  })
})
