import { describe, expect, it } from 'vitest'
import { ARTIFACT_CATEGORY_ORDER, artifactAtlas } from './artifactAtlas'

describe('artifactAtlas', () => {
  it('seeds a non-trivial reference library', () => {
    expect(artifactAtlas.length).toBeGreaterThanOrEqual(10)
  })

  it('gives every entry the fields the detail view depends on', () => {
    for (const entry of artifactAtlas) {
      expect(entry.id, entry.title).toBeTruthy()
      expect(entry.title, entry.id).toBeTruthy()
      expect(ARTIFACT_CATEGORY_ORDER, entry.title).toContain(entry.category)
      expect(entry.helpsAnswer, entry.title).toBeTruthy()
      expect(entry.whereToSee.length, entry.title).toBeGreaterThan(0)
      expect(entry.fieldsToInspect.length, entry.title).toBeGreaterThan(0)
      expect(entry.suspiciousSigns.length, entry.title).toBeGreaterThan(0)
      expect(entry.benignExplanations.length, entry.title).toBeGreaterThan(0)
      expect(entry.nextChecks.length, entry.title).toBeGreaterThan(0)
      expect(entry.canProve.length, entry.title).toBeGreaterThan(0)
      expect(entry.cannotProveYet.length, entry.title).toBeGreaterThan(0)
      expect(entry.interviewNote, entry.title).toBeTruthy()
      expect(entry.reportWording, entry.title).toBeTruthy()
      expect(entry.confidenceReminder, entry.title).toBeTruthy()
    }
  })

  it('uses unique ids', () => {
    const ids = artifactAtlas.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('stays a defender reference: no offensive how-to wording', () => {
    // "exploit"/"exploitable" is allowed — it is standard defensive
    // vulnerability-management vocabulary used across the app. The ban targets
    // offensive how-to content only.
    const text = JSON.stringify(artifactAtlas).toLowerCase()
    for (const banned of ['payload', 'bypass', 'weaponize', 'step-by-step']) {
      expect(text.includes(banned), `banned word present: ${banned}`).toBe(false)
    }
  })
})
