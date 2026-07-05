import { afterEach, describe, expect, it, vi } from 'vitest'
import { demoCases } from './demoCases'
import {
  baseTreeTitle,
  buildLibraryExport,
  buildTreeExport,
  clearCustomTrees,
  createBlankTree,
  atlasEntryToDisplayTree,
  createTreeFromCase,
  customTreeToVisualTree,
  deepestNodeId,
  duplicateTree,
  duplicateTreeTitle,
  layoutCustomTree,
  loadCustomTrees,
  outcomeTone,
  parseTreeImport,
  saveCustomTrees,
  snapToGrid,
  treeWarnings,
} from './customTrees'
import { decisionAtlas } from './decisionAtlas'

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

  it('generates clean, unique duplicate names without stacking "(copy)"', () => {
    expect(baseTreeTitle('New decision tree')).toBe('New decision tree')
    expect(baseTreeTitle('New decision tree (copy)')).toBe('New decision tree')
    expect(baseTreeTitle('New decision tree (copy) (copy) (copy)')).toBe('New decision tree')
    expect(baseTreeTitle('New decision tree copy 2')).toBe('New decision tree')
    expect(baseTreeTitle('Suspicious PowerShell copy 3')).toBe('Suspicious PowerShell')

    expect(duplicateTreeTitle('New decision tree', [])).toBe('New decision tree copy 2')
    expect(duplicateTreeTitle('New decision tree copy 2', [])).toBe('New decision tree copy 2')
    // Increments past names that already exist.
    expect(
      duplicateTreeTitle('New decision tree', ['New decision tree copy 2', 'New decision tree copy 3']),
    ).toBe('New decision tree copy 4')

    const original = { ...createBlankTree(), title: 'Suspicious PowerShell' }
    const first = duplicateTree(original, [original.title])
    expect(first.title).toBe('Suspicious PowerShell copy 2')
    const second = duplicateTree(first, [original.title, first.title])
    expect(second.title).toBe('Suspicious PowerShell copy 3')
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

  it('lays out a case-derived tree top-to-bottom with the root at depth 0', () => {
    const tree = createTreeFromCase(demoCases[0])
    const layout = layoutCustomTree(tree)

    expect(layout.nodes).toHaveLength(tree.nodes.length)
    const root = layout.nodes.find((positioned) => positioned.node.type === 'root')
    expect(root?.depth).toBe(0)
    // Every outcome sits strictly below the root.
    const outcomes = layout.nodes.filter((positioned) => positioned.node.type === 'outcome')
    expect(outcomes.length).toBeGreaterThan(0)
    expect(outcomes.every((positioned) => positioned.y > (root?.y ?? 0))).toBe(true)
    // Structural (non-self) branches become drawable edges.
    expect(layout.edges.length).toBeGreaterThan(0)
    expect(layout.width).toBeGreaterThan(0)
    expect(layout.height).toBeGreaterThan(0)
  })

  it('preserves node-level nextStep and tags through save/load and import', () => {
    stubLocalStorage()
    const base = createBlankTree()
    const tree = {
      ...base,
      nodes: base.nodes.map((node) => ({ ...node, nextStep: 'Escalate to IR', tags: ['triage', 'draft'] })),
    }
    saveCustomTrees([tree])
    const [loaded] = loadCustomTrees()
    expect(loaded.nodes[0].nextStep).toBe('Escalate to IR')
    expect(loaded.nodes[0].tags).toEqual(['triage', 'draft'])

    const [imported] = parseTreeImport(buildTreeExport(tree), { existingIds: new Set() })
    expect(imported.nodes[0].nextStep).toBe('Escalate to IR')
  })

  it('infers a presentational tone for outcome nodes from the title', () => {
    expect(outcomeTone('Benign admin activity')).toBe('ok')
    expect(outcomeTone('Confirmed malicious')).toBe('danger')
    expect(outcomeTone('Suspicious, needs more evidence')).toBe('warn')
  })

  it('lays a branching tree out top-down with children fanning under the parent', () => {
    const root = { id: 'r', type: 'root' as const, title: 'Root' }
    const decision = { id: 'd', type: 'decision' as const, title: 'Decision' }
    const yes = { id: 'y', type: 'outcome' as const, title: 'Yes outcome' }
    const no = { id: 'n', type: 'outcome' as const, title: 'No outcome' }
    const tree = {
      ...createBlankTree(),
      nodes: [root, decision, yes, no],
      branches: [
        { id: 'b1', fromNodeId: 'r', toNodeId: 'd', label: 'Then' },
        { id: 'b2', fromNodeId: 'd', toNodeId: 'y', label: 'Yes' },
        { id: 'b3', fromNodeId: 'd', toNodeId: 'n', label: 'No' },
      ],
    }
    const layout = layoutCustomTree(tree)
    const at = (id: string) => layout.nodes.find((positioned) => positioned.node.id === id)!
    // Depth grows top-to-bottom: root < decision < outcomes.
    expect(at('r').depth).toBe(0)
    expect(at('d').depth).toBe(1)
    expect(at('y').depth).toBe(2)
    expect(at('n').depth).toBe(2)
    expect(at('y').y).toBeGreaterThan(at('d').y)
    // Two branch children fan out horizontally (different x, same depth).
    expect(at('y').x).not.toBe(at('n').x)
    // Parent is centered over its two children, not off in a row.
    const mid = (at('y').x + at('n').x) / 2
    expect(Math.abs(at('d').x - mid)).toBeLessThan(1)
    // A single chain does not spread horizontally: deepest node is a leaf.
    expect(deepestNodeId(tree)).toBeTruthy()
  })

  it('honors saved manual node positions in the layout and snaps to the grid', () => {
    const base = createBlankTree()
    const rootId = base.nodes[0].id
    const moved = { ...base, nodes: base.nodes.map((node) => ({ ...node, x: snapToGrid(310), y: snapToGrid(190) })) }
    const layout = layoutCustomTree(moved)
    const root = layout.nodes.find((positioned) => positioned.node.id === rootId)
    expect(root?.x).toBe(snapToGrid(310))
    expect(root?.y).toBe(snapToGrid(190))
    // Snap aligns to the grid spacing.
    expect(snapToGrid(41)).toBe(44)
    expect(snapToGrid(-20)).toBe(0)
  })

  it('builds a read-only display tree from a seeded defensive entry', () => {
    const entry = decisionAtlas.find((item) => item.id === 'atlas-tree-powershell')!
    const display = atlasEntryToDisplayTree(entry)
    expect(display.nodes.some((node) => node.type === 'root')).toBe(true)
    expect(display.nodes.some((node) => node.type === 'evidence')).toBe(true)
    expect(display.nodes.filter((node) => node.type === 'decision').length).toBeGreaterThanOrEqual(4)
    expect(display.nodes.filter((node) => node.type === 'outcome').length).toBeGreaterThanOrEqual(3)
    // The layout produces the root at depth 0 and drawable edges.
    const layout = layoutCustomTree(display)
    expect(layout.nodes.find((positioned) => positioned.node.type === 'root')?.depth).toBe(0)
    expect(layout.edges.length).toBeGreaterThan(0)
  })
})
