import { describe, expect, it } from 'vitest'
import { decisionAtlas } from './decisionAtlas'

describe('decisionAtlas', () => {
  it('seeds the expected MVP library shape', () => {
    const trees = decisionAtlas.filter((e) => e.kind === 'tree' && e.perspective === 'defensive')
    const adversary = decisionAtlas.filter((e) => e.perspective === 'adversary-view')
    const playbooks = decisionAtlas.filter((e) => e.kind === 'playbook')
    expect(trees).toHaveLength(3)
    expect(adversary).toHaveLength(2)
    expect(playbooks).toHaveLength(3)
  })

  it('gives every entry the fields the detail view depends on', () => {
    for (const entry of decisionAtlas) {
      expect(entry.id, entry.title).toBeTruthy()
      expect(entry.summary, entry.title).toBeTruthy()
      expect(entry.scenario, entry.title).toBeTruthy()
      expect(entry.evidenceNeeded.length, entry.title).toBeGreaterThan(0)
      expect(entry.outcomes.length, entry.title).toBeGreaterThan(0)
      expect(entry.commonMistakes.length, entry.title).toBeGreaterThan(0)
      expect(entry.reportNote, entry.title).toBeTruthy()
      expect(entry.roleAlignment.length, entry.title).toBeGreaterThan(0)
      expect(entry.certMapping.length, entry.title).toBeGreaterThan(0)
    }
  })

  it('stays defender-centered: no offensive wording anywhere in the library', () => {
    const text = JSON.stringify(decisionAtlas).toLowerCase()
    for (const banned of ['payload', 'bypass', 'weaponize', 'exploit', 'step-by-step']) {
      expect(text.includes(banned), `banned word present: ${banned}`).toBe(false)
    }
  })

  it('gives every defensive tree a renderable visual decision path', () => {
    const trees = decisionAtlas.filter((e) => e.kind === 'tree' && e.perspective === 'defensive')
    for (const entry of trees) {
      const tree = entry.visualTree
      expect(tree, entry.title).toBeTruthy()
      expect(tree!.start.label, entry.title).toBeTruthy()
      expect(tree!.evidence.items.length, entry.title).toBeGreaterThan(0)
      const questions = tree!.nodes.filter((n) => n.type === 'question')
      const outcomes = tree!.nodes.filter((n) => n.type === 'outcome')
      expect(questions.length, entry.title).toBeGreaterThanOrEqual(4)
      expect(outcomes.length, entry.title).toBeGreaterThanOrEqual(3)
      for (const question of questions) {
        expect((question.branches ?? []).length, question.title).toBeGreaterThanOrEqual(2)
      }
      for (const outcome of outcomes) {
        expect(outcome.nextAction, outcome.title).toBeTruthy()
      }
      expect(tree!.confidenceReminder, entry.title).toBeTruthy()
    }
  })

  it('keeps the visual tree off adversary-view and playbook entries', () => {
    const others = decisionAtlas.filter(
      (e) => e.perspective === 'adversary-view' || e.kind === 'playbook',
    )
    for (const entry of others) {
      expect(entry.visualTree, entry.title).toBeUndefined()
    }
  })

  it('frames adversary-view entries at behavior-pattern level only', () => {
    const adversary = decisionAtlas.filter((e) => e.perspective === 'adversary-view')
    for (const entry of adversary) {
      expect(entry.scenario.toLowerCase()).toContain('high level')
      expect((entry.detectionIdeas ?? []).length, entry.title).toBeGreaterThan(0)
      expect((entry.responseDecisions ?? []).length, entry.title).toBeGreaterThan(0)
    }
  })
})
