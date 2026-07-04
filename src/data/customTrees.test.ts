import { afterEach, describe, expect, it, vi } from 'vitest'
import { demoCases } from './demoCases'
import {
  buildLibraryExport,
  buildTreeExport,
  clearCustomTrees,
  createBlankTree,
  createTreeFromCase,
  customTreeToVisualTree,
  duplicateTree,
  loadCustomTrees,
  parseTreeImport,
  saveCustomTrees,
  treeWarnings,
} from './customTrees'

function stubLocalStorage() {
  const store = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('custom decision trees', () => {
  it('creates, saves, loads, and clears local custom trees', () => {
    stubLocalStorage()
    const tree = createBlankTree()

    saveCustomTrees([tree])
    expect(loadCustomTrees()).toHaveLength(1)
    expect(loadCustomTrees()[0].title).toBe(tree.title)

    clearCustomTrees()
    expect(loadCustomTrees()).toEqual([])
  })

  it('duplicates a tree with new ids and keeps branch references valid', () => {
    const tree = createBlankTree()
    const outcomeId = 'node-outcome'
    const withBranch = {
      ...tree,
      nodes: [...tree.nodes, { id: outcomeId, type: 'outcome' as const, title: 'Outcome' }],
      branches: [{ id: 'branch-1', fromNodeId: tree.nodes[0].id, toNodeId: outcomeId, label: 'Supported' }],
    }

    const copy = duplicateTree(withBranch)

    expect(copy.id).not.toBe(withBranch.id)
    expect(copy.nodes.map((node) => node.id)).not.toEqual(withBranch.nodes.map((node) => node.id))
    const nodeIds = new Set(copy.nodes.map((node) => node.id))
    expect(copy.branches.every((branch) => nodeIds.has(branch.fromNodeId) && nodeIds.has(branch.toNodeId))).toBe(true)
  })

  it('validates import/export envelopes and regenerates duplicate ids', () => {
    const tree = createBlankTree()
    const exported = buildTreeExport(tree)
    const library = buildLibraryExport([tree])

    expect(exported.schemaVersion).toBe(1)
    expect(exported.warning).toMatch(/sensitive content/i)
    expect(library.kind).toBe('tree-library')

    const imported = parseTreeImport(exported, { existingIds: new Set([tree.id]) })
    expect(imported).toHaveLength(1)
    expect(imported[0].id).not.toBe(tree.id)
    expect(() => parseTreeImport({ unexpected: true }, { existingIds: new Set() })).toThrow(/no trees/i)
  })

  it('creates an analyst-reviewed draft tree from case data', () => {
    const tree = createTreeFromCase(demoCases[0])

    expect(tree.source).toBe('case-derived')
    expect(tree.sourceCaseId).toBe(demoCases[0].id)
    expect(tree.title).toContain(demoCases[0].title)
    expect(tree.description).toMatch(/Review before using/i)
    expect(tree.nodes.some((node) => node.type === 'root' && node.title === demoCases[0].title)).toBe(true)
    expect(tree.nodes.some((node) => node.type === 'evidence')).toBe(true)
    expect(tree.nodes.some((node) => node.type === 'outcome')).toBe(true)
    expect(tree.branches.length).toBeGreaterThan(0)
    expect(tree.reportNote).toBeTruthy()
  })

  it('reports incomplete-tree warnings and converts custom trees for visual rendering', () => {
    const tree = createBlankTree()
    expect(treeWarnings(tree)).toContain('This tree has no outcome nodes.')

    const visual = customTreeToVisualTree(tree)
    expect(visual.start.label).toBe(tree.nodes[0].title)
    expect(visual.evidence.items.length).toBeGreaterThan(0)
    expect(visual.confidenceReminder).toContain('Local-only')
  })
})
