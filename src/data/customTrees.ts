import type { SocCase } from '../types'
import { readJSON, removeKey, writeJSON } from '../utils/storage'
import { reviewCaseQuality } from '../utils/caseQuality'
import type { AtlasVisualTree, DecisionAtlasEntry } from './decisionAtlas'

/**
 * Custom / Lab decision trees: local-only, user-authored decision canvases.
 *
 * Safety boundary: these are private notes stored in this browser's localStorage.
 * Nothing is uploaded, executed, or shared. The project ships no payloads,
 * exploit steps, bypasses, or offensive procedures.
 */

export type CustomTreePerspective = 'defensive' | 'authorized-lab' | 'custom'
export type CustomTreeSource = 'manual' | 'case-derived'
export type CustomNodeType = 'root' | 'evidence' | 'decision' | 'branch' | 'outcome' | 'action' | 'note'

export interface CustomDecisionNode {
  id: string
  type: CustomNodeType
  title: string
  summary?: string
  details?: string
  /** Recommended next step for this node (shown in the inspector). */
  nextStep?: string
  /** Free-form node tags. */
  tags?: string[]
  evidenceRefs?: string[]
  caseRefs?: string[]
  x?: number
  y?: number
}

export interface CustomDecisionBranch {
  id: string
  fromNodeId: string
  toNodeId: string
  label: string
  meaning?: string
  conditionNote?: string
}

export interface CustomDecisionTree {
  id: string
  title: string
  description: string
  perspective: CustomTreePerspective
  source: CustomTreeSource
  sourceCaseId?: string
  tags: string[]
  roleAlignment: string[]
  certMapping: string[]
  mitreMapping: string[]
  nodes: CustomDecisionNode[]
  branches: CustomDecisionBranch[]
  notes: string
  reportNote: string
  safetyScopeNote: string
  createdAt: string
  updatedAt: string
}

export const CUSTOM_TREE_PERSPECTIVE_LABELS: Record<CustomTreePerspective, string> = {
  defensive: 'Defensive',
  'authorized-lab': 'Authorized Lab',
  custom: 'Custom',
}

export const CUSTOM_NODE_TYPE_LABELS: Record<CustomNodeType, string> = {
  root: 'Root',
  evidence: 'Evidence',
  decision: 'Decision',
  branch: 'Branch',
  outcome: 'Outcome',
  action: 'Action',
  note: 'Note',
}

export const CUSTOM_LAB_SAFETY_TEXT =
  'Custom / Lab Trees are local-only user-authored decision canvases for authorized learning, private notes, and internal reasoning templates. The project does not provide payloads, exploit steps, bypasses, or offensive procedures. Nothing is uploaded, executed, or shared.'

export const CUSTOM_TREE_EXPORT_WARNING =
  'Custom decision trees may contain user-entered sensitive content. Review before sharing exported files.'

const DEFAULT_SAFETY_NOTE =
  'Local-only, user-authored notes for authorized learning and private reasoning. Nothing is uploaded, executed, or shared. No offensive procedures are provided by the project.'

const STORAGE_KEY = 'soc-case-workspace:custom-trees'
export const CUSTOM_TREE_SCHEMA_VERSION = 1

const VALID_PERSPECTIVES: CustomTreePerspective[] = ['defensive', 'authorized-lab', 'custom']
const VALID_NODE_TYPES: CustomNodeType[] = ['root', 'evidence', 'decision', 'branch', 'outcome', 'action', 'note']

let idCounter = 0
function generateId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).map((entry) => entry.trim()).filter(Boolean) : []
}

function cleanText(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function touch(tree: CustomDecisionTree): CustomDecisionTree {
  return { ...tree, updatedAt: new Date().toISOString() }
}

// ---- Storage ----

export function loadCustomTrees(): CustomDecisionTree[] {
  const stored = readJSON<unknown>(STORAGE_KEY, [])
  if (!Array.isArray(stored)) return []
  return stored
    .map((entry) => normalizeImportedTree(entry, { regenerateId: false }))
    .filter((entry): entry is CustomDecisionTree => Boolean(entry))
}

export function saveCustomTrees(trees: CustomDecisionTree[]): void {
  writeJSON(STORAGE_KEY, trees)
}

export function clearCustomTrees(): void {
  removeKey(STORAGE_KEY)
}

// ---- Validation ----

export function isValidTreeShape(value: unknown): value is CustomDecisionTree {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const tree = value as Record<string, unknown>
  return (
    typeof tree.id === 'string' &&
    typeof tree.title === 'string' &&
    Array.isArray(tree.nodes) &&
    Array.isArray(tree.branches) &&
    typeof tree.createdAt === 'string' &&
    typeof tree.updatedAt === 'string'
  )
}

/** Normalize a possibly-partial imported tree into a safe, complete text/data shape. */
export function normalizeImportedTree(
  raw: unknown,
  opts: { regenerateId: boolean },
): CustomDecisionTree | null {
  if (!isValidTreeShape(raw)) return null
  const now = new Date().toISOString()
  const tree = raw as Partial<CustomDecisionTree>

  const nodes = (tree.nodes ?? [])
    .filter((node): node is CustomDecisionNode => Boolean(node) && typeof node.id === 'string')
    .map((node) => ({
      id: String(node.id),
      type: VALID_NODE_TYPES.includes(node.type) ? node.type : 'note',
      title: cleanText(node.title, 'Untitled node').slice(0, 180) || 'Untitled node',
      summary: cleanText(node.summary) || undefined,
      details: cleanText(node.details) || undefined,
      nextStep: cleanText(node.nextStep) || undefined,
      tags: stringArray(node.tags),
      evidenceRefs: stringArray(node.evidenceRefs),
      caseRefs: stringArray(node.caseRefs),
      x: typeof node.x === 'number' ? node.x : undefined,
      y: typeof node.y === 'number' ? node.y : undefined,
    }))

  const nodeIds = new Set(nodes.map((node) => node.id))
  const branches = (tree.branches ?? [])
    .filter((branch): branch is CustomDecisionBranch => Boolean(branch) && typeof branch.id === 'string')
    .map((branch) => ({
      id: String(branch.id),
      fromNodeId: cleanText(branch.fromNodeId),
      toNodeId: cleanText(branch.toNodeId),
      label: cleanText(branch.label, 'Branch').slice(0, 120) || 'Branch',
      meaning: cleanText(branch.meaning) || undefined,
      conditionNote: cleanText(branch.conditionNote) || undefined,
    }))
    .filter((branch) => branch.fromNodeId || branch.toNodeId || nodeIds.size === 0)

  return {
    id: opts.regenerateId ? generateId('ctree') : String(tree.id),
    title: cleanText(tree.title, 'Untitled tree').slice(0, 200) || 'Untitled tree',
    description: cleanText(tree.description),
    perspective: VALID_PERSPECTIVES.includes(tree.perspective as CustomTreePerspective)
      ? (tree.perspective as CustomTreePerspective)
      : 'custom',
    source: tree.source === 'case-derived' ? 'case-derived' : 'manual',
    sourceCaseId: cleanText(tree.sourceCaseId) || undefined,
    tags: stringArray(tree.tags),
    roleAlignment: stringArray(tree.roleAlignment),
    certMapping: stringArray(tree.certMapping),
    mitreMapping: stringArray(tree.mitreMapping),
    nodes,
    branches,
    notes: cleanText(tree.notes),
    reportNote: cleanText(tree.reportNote),
    safetyScopeNote: cleanText(tree.safetyScopeNote) || DEFAULT_SAFETY_NOTE,
    createdAt: cleanText(tree.createdAt, now),
    updatedAt: now,
  }
}

// ---- CRUD builders (pure; caller persists) ----

export function createBlankTree(): CustomDecisionTree {
  const now = new Date().toISOString()
  const rootId = generateId('node')
  return {
    id: generateId('ctree'),
    title: 'New decision tree',
    description: '',
    perspective: 'defensive',
    source: 'manual',
    tags: [],
    roleAlignment: [],
    certMapping: [],
    mitreMapping: [],
    nodes: [
      {
        id: rootId,
        type: 'root',
        title: 'Scenario / alert name',
        summary: 'Describe the situation this tree helps triage.',
      },
    ],
    branches: [],
    notes: '',
    reportNote: '',
    safetyScopeNote: DEFAULT_SAFETY_NOTE,
    createdAt: now,
    updatedAt: now,
  }
}

/** Strip any existing copy suffix so duplicates never stack "(copy) (copy)". */
export function baseTreeTitle(title: string): string {
  let base = title.trim()
  let previous = ''
  while (base && base !== previous) {
    previous = base
    base = base.replace(/\s*(?:\(copy\)|[-–—]?\s*copy)(?:\s*\d+)?\s*$/i, '').trim()
  }
  return base || title.trim() || 'Untitled tree'
}

/** Clean, unique duplicate name: "Title copy 2", incrementing past existing names. */
export function duplicateTreeTitle(title: string, existingTitles: string[] = []): string {
  const base = baseTreeTitle(title)
  const taken = new Set(existingTitles.map((entry) => entry.trim()))
  let counter = 2
  while (taken.has(`${base} copy ${counter}`)) counter += 1
  return `${base} copy ${counter}`
}

export function duplicateTree(tree: CustomDecisionTree, existingTitles: string[] = []): CustomDecisionTree {
  const now = new Date().toISOString()
  const idMap = new Map<string, string>()
  const nodes = tree.nodes.map((node) => {
    const id = generateId('node')
    idMap.set(node.id, id)
    return { ...node, id }
  })
  const branches = tree.branches.map((branch) => ({
    ...branch,
    id: generateId('branch'),
    fromNodeId: idMap.get(branch.fromNodeId) ?? branch.fromNodeId,
    toNodeId: idMap.get(branch.toNodeId) ?? branch.toNodeId,
  }))
  return {
    ...tree,
    id: generateId('ctree'),
    title: duplicateTreeTitle(tree.title, existingTitles),
    source: 'manual',
    sourceCaseId: undefined,
    nodes,
    branches,
    createdAt: now,
    updatedAt: now,
  }
}

export function createTreeFromAtlasEntry(entry: DecisionAtlasEntry): CustomDecisionTree {
  const now = new Date().toISOString()
  const rootId = generateId('node')
  const evidenceId = generateId('node')
  const nodes: CustomDecisionNode[] = [
    {
      id: rootId,
      type: 'root',
      title: entry.visualTree?.start.label ?? entry.title,
      summary: entry.visualTree?.start.summary ?? entry.summary,
    },
    {
      id: evidenceId,
      type: 'evidence',
      title: entry.visualTree?.evidence.title ?? 'Evidence to collect',
      details: entry.evidenceNeeded.map((item) => `${item.name}: ${item.whyItMatters}`).join('\n'),
    },
  ]
  const branches: CustomDecisionBranch[] = [
    {
      id: generateId('branch'),
      fromNodeId: rootId,
      toNodeId: evidenceId,
      label: 'Collect evidence',
      meaning: 'Start with the evidence checklist before deciding.',
    },
  ]

  const sourceNodes = entry.visualTree?.nodes ?? []
  let previousId = evidenceId
  for (const sourceNode of sourceNodes) {
    const nextId = generateId('node')
    const nodeType: CustomNodeType =
      sourceNode.type === 'outcome' ? 'outcome' : sourceNode.type === 'action' ? 'action' : 'decision'
    nodes.push({
      id: nextId,
      type: nodeType,
      title: sourceNode.title,
      summary: sourceNode.description,
      details: sourceNode.nextAction,
    })
    if (nodeType === 'decision') {
      branches.push({
        id: generateId('branch'),
        fromNodeId: previousId,
        toNodeId: nextId,
        label: 'Next decision',
        meaning: 'Continue the seeded defensive reasoning path.',
      })
      for (const branch of sourceNode.branches ?? []) {
        branches.push({
          id: generateId('branch'),
          fromNodeId: nextId,
          toNodeId: nextId,
          label: branch.label,
          meaning: branch.meaning,
        })
      }
      previousId = nextId
    } else {
      branches.push({
        id: generateId('branch'),
        fromNodeId: previousId,
        toNodeId: nextId,
        label: 'Possible outcome',
        meaning: 'Seeded defensive outcome. Edit this branch for your local reasoning.',
      })
    }
  }

  return {
    id: generateId('ctree'),
    title: `${entry.title} (editable copy)`,
    description: `Editable local copy of the seeded defensive tree: ${entry.summary}`,
    perspective: 'defensive',
    source: 'manual',
    tags: ['seeded-defensive-copy'],
    roleAlignment: [...entry.roleAlignment],
    certMapping: [...entry.certMapping],
    mitreMapping: [...entry.mitre],
    nodes,
    branches,
    notes: 'Review and adapt this local copy for your own authorized analysis notes.',
    reportNote: entry.reportNote,
    safetyScopeNote: DEFAULT_SAFETY_NOTE,
    createdAt: now,
    updatedAt: now,
  }
}

export const newNodeId = () => generateId('node')
export const newBranchId = () => generateId('branch')
export const updateTreeTimestamp = touch

// ---- Completeness warnings ----

export function treeWarnings(tree: CustomDecisionTree): string[] {
  const warnings: string[] = []
  const nodeIds = new Set(tree.nodes.map((node) => node.id))
  if (!tree.nodes.some((node) => node.type === 'root')) warnings.push('No root node yet.')
  if (!tree.nodes.some((node) => node.type === 'outcome' || node.type === 'action')) {
    warnings.push('This tree has no outcome nodes.')
  }
  for (const branch of tree.branches) {
    if (!nodeIds.has(branch.fromNodeId) || !nodeIds.has(branch.toNodeId)) {
      warnings.push(`This branch has no target: ${branch.label}.`)
    }
  }
  const connected = new Set<string>()
  for (const branch of tree.branches) {
    if (nodeIds.has(branch.fromNodeId)) connected.add(branch.fromNodeId)
    if (nodeIds.has(branch.toNodeId)) connected.add(branch.toNodeId)
  }
  const disconnected = tree.nodes.filter(
    (node) => node.type !== 'root' && tree.branches.length > 0 && !connected.has(node.id),
  )
  if (disconnected.length > 0) {
    warnings.push('This tree has disconnected nodes.')
  }
  return [...new Set(warnings)]
}

// ---- Create-from-case (draft mapper) ----

const GENERIC_BRANCH_LABELS = [
  'Evidence supports this',
  'Evidence weak / missing',
  'Benign explanation possible',
  'Needs more evidence',
]

/**
 * Build an editable draft tree from an analysed case. This is a generated
 * structure based on case data, not an automatic conclusion. The analyst must
 * review and validate it before relying on it.
 */
export function createTreeFromCase(socCase: SocCase): CustomDecisionTree {
  const now = new Date().toISOString()
  const nodes: CustomDecisionNode[] = []
  const branches: CustomDecisionBranch[] = []

  const rootId = generateId('node')
  nodes.push({
    id: rootId,
    type: 'root',
    title: socCase.title,
    summary: socCase.summary || 'Draft from case data. Review before using.',
    caseRefs: [socCase.id],
  })

  const evidenceLines = [
    ...socCase.evidence.map((evidence) => `Evidence: ${evidence.title}`),
    ...(socCase.logSources ?? []).map((source) => `Log source: ${source.name}`),
    ...socCase.affectedEntities.map((entity) => `Entity: ${entity.value}`),
    ...(socCase.queries ?? []).map((query) => `Query hint: ${query.title}`),
    ...(socCase.vulnerabilities ?? []).map((vulnerability) => `Vulnerability: ${vulnerability.name}`),
  ]
  const evidenceId = generateId('node')
  nodes.push({
    id: evidenceId,
    type: 'evidence',
    title: 'Collect first evidence',
    summary: 'Evidence available in the case. Confirm each item still supports the reasoning.',
    details: evidenceLines.length ? evidenceLines.join('\n') : 'No evidence recorded in the case yet.',
    evidenceRefs: socCase.evidence.map((evidence) => evidence.id),
    caseRefs: [socCase.id],
  })
  branches.push({
    id: generateId('branch'),
    fromNodeId: rootId,
    toNodeId: evidenceId,
    label: 'Start',
    meaning: 'Begin with the available case evidence.',
  })

  const qualityQuestions = reviewCaseQuality(socCase).checks
    .filter((check) => check.status !== 'pass')
    .slice(0, 4)
    .map((check) => `Resolve quality gap: ${check.title}`)
  const openQuestions = socCase.analystQuestions
    .filter((question) => question.status === 'open')
    .map((question) => question.question)
  const answeredQuestions = socCase.analystQuestions
    .filter((question) => question.status !== 'open')
    .map((question) => `Was this decision validated: ${question.question}`)
  const draftFindings = socCase.findings
    .filter((finding) => finding.status !== 'confirmed' && finding.status !== 'rejected')
    .map((finding) => `Can we confirm: ${finding.title}?`)

  const decisionSources = [
    ...openQuestions,
    ...draftFindings,
    ...qualityQuestions,
    ...answeredQuestions,
  ].slice(0, 7)

  const decisionNodes: CustomDecisionNode[] = (decisionSources.length ? decisionSources : [
    'Does the evidence support the leading hypothesis?',
  ]).map((question) => ({
    id: generateId('node'),
    type: 'decision',
    title: question,
    summary: 'Draft decision point based on case data. Analyst must validate the branches.',
    caseRefs: [socCase.id],
  }))
  nodes.push(...decisionNodes)

  let previousId = evidenceId
  decisionNodes.forEach((node, index) => {
    branches.push({
      id: generateId('branch'),
      fromNodeId: previousId,
      toNodeId: node.id,
      label: index === 0 ? 'Then ask' : 'Next question',
      meaning: 'Follow the draft reasoning sequence and edit as needed.',
    })
    previousId = node.id
  })

  const outcomeNodes: CustomDecisionNode[] = socCase.findings.slice(0, 4).map((finding) => ({
    id: generateId('node'),
    type: 'outcome',
    title: finding.title,
    summary: finding.description,
    caseRefs: [socCase.id],
  }))

  if (socCase.closure?.verdict) {
    outcomeNodes.push({
      id: generateId('node'),
      type: 'outcome',
      title: `Classification: ${socCase.closure.verdict.replace(/_/g, ' ')}`,
      summary: socCase.closure.rationale,
      caseRefs: [socCase.id],
    })
  }

  if (outcomeNodes.length === 0) {
    outcomeNodes.push(
      {
        id: generateId('node'),
        type: 'outcome',
        title: 'Benign / explained',
        summary: 'Evidence supports a benign explanation.',
      },
      {
        id: generateId('node'),
        type: 'outcome',
        title: 'Suspicious but incomplete',
        summary: 'Risk factors exist, but confirming evidence is incomplete.',
      },
      {
        id: generateId('node'),
        type: 'outcome',
        title: 'Likely malicious execution',
        summary: 'Multiple evidence points align and support escalation.',
      },
      {
        id: generateId('node'),
        type: 'outcome',
        title: 'Confirmed malicious',
        summary: 'Use only when independent evidence supports the conclusion.',
      },
    )
  }

  nodes.push(...outcomeNodes)
  outcomeNodes.forEach((outcome, index) => {
    branches.push({
      id: generateId('branch'),
      fromNodeId: decisionNodes[decisionNodes.length - 1].id,
      toNodeId: outcome.id,
      label: GENERIC_BRANCH_LABELS[index % GENERIC_BRANCH_LABELS.length],
      meaning: 'Generic draft branch. Replace with the real validated decision logic.',
    })
  })

  const reportBits = [
    socCase.businessSummary,
    socCase.findings[0]?.title ? `Leading finding: ${socCase.findings[0].title}.` : '',
    socCase.recommendations[0]?.title ? `Recommendation: ${socCase.recommendations[0].title}.` : '',
    socCase.closure?.rationale,
  ].filter(Boolean)

  return {
    id: generateId('ctree'),
    title: `Draft from case: ${socCase.title}`,
    description:
      'Generated structure based on case data. Review before using. Analyst must validate every node and branch.',
    perspective: 'defensive',
    source: 'case-derived',
    sourceCaseId: socCase.id,
    tags: ['case-derived', 'draft', 'review-before-using'],
    roleAlignment: socCase.portfolio?.roleAlignment ?? [],
    certMapping: [],
    mitreMapping: socCase.mitreMappings.map((mapping) => `${mapping.techniqueId} ${mapping.techniqueName}`),
    nodes,
    branches,
    notes: 'Draft from case. Generated structure based on case data; analyst must validate before using.',
    reportNote: reportBits.join(' ') || 'Add report wording for this decision tree after review.',
    safetyScopeNote: DEFAULT_SAFETY_NOTE,
    createdAt: now,
    updatedAt: now,
  }
}

// ---- Canvas layout (pure, top-to-bottom layered) ----

export const CANVAS_NODE_WIDTH = 208
export const CANVAS_NODE_HEIGHT = 104
export const CANVAS_GAP_X = 36
export const CANVAS_GAP_Y = 84
/** Dot-grid spacing used for the canvas background and drag snapping. */
export const CANVAS_GRID = 22

/** Snap a coordinate to the nearest grid dot (clamped to the canvas origin). */
export function snapToGrid(value: number): number {
  return Math.max(0, Math.round(value / CANVAS_GRID) * CANVAS_GRID)
}

export interface PositionedNode {
  node: CustomDecisionNode
  x: number
  y: number
  depth: number
}

export interface LayoutEdge {
  branch: CustomDecisionBranch
  from: PositionedNode
  to: PositionedNode
  selfLoop: boolean
}

export interface TreeLayout {
  nodes: PositionedNode[]
  edges: LayoutEdge[]
  width: number
  height: number
}

/**
 * Compute a top-to-bottom tidy-tree layout: depth controls the y (row) and the
 * subtree position controls x, so children fan out directly beneath their
 * parent and the root sits at the top center. Structural branches (from != to)
 * form a spanning tree; extra links are still drawn as connectors. Manual (drag)
 * positions override the auto position. Pure and deterministic (unit-tested).
 */
export function layoutCustomTree(tree: CustomDecisionTree): TreeLayout {
  const nodeById = new Map(tree.nodes.map((node) => [node.id, node]))
  const order = new Map(tree.nodes.map((node, index) => [node.id, index]))
  const structuralBranches = tree.branches.filter(
    (branch) => branch.fromNodeId !== branch.toNodeId && nodeById.has(branch.fromNodeId) && nodeById.has(branch.toNodeId),
  )

  // Each node keeps its first structural parent so it sits under one parent.
  const parentOf = new Map<string, string>()
  for (const branch of structuralBranches) {
    if (!parentOf.has(branch.toNodeId)) parentOf.set(branch.toNodeId, branch.fromNodeId)
  }
  // Break any parent chain that loops back on itself.
  for (const [child] of [...parentOf]) {
    const seen = new Set<string>()
    let cursor: string | undefined = child
    while (cursor !== undefined) {
      if (seen.has(cursor)) {
        parentOf.delete(child)
        break
      }
      seen.add(cursor)
      cursor = parentOf.get(cursor)
    }
  }

  const childrenOf = new Map<string, string[]>()
  for (const node of tree.nodes) {
    const parent = parentOf.get(node.id)
    if (parent !== undefined) childrenOf.set(parent, [...(childrenOf.get(parent) ?? []), node.id])
  }
  for (const [id, kids] of childrenOf) {
    childrenOf.set(id, [...kids].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)))
  }

  const typeRoots = tree.nodes.filter((node) => node.type === 'root' && !parentOf.has(node.id)).map((node) => node.id)
  const orphanRoots = tree.nodes.filter((node) => !parentOf.has(node.id)).map((node) => node.id)
  const rootIds = typeRoots.length
    ? [...typeRoots, ...orphanRoots.filter((id) => !typeRoots.includes(id))]
    : orphanRoots

  const depth = new Map<string, number>()
  const col = new Map<string, number>()
  const visited = new Set<string>()
  let nextCol = 0

  const assign = (id: string, currentDepth: number) => {
    if (visited.has(id)) return
    visited.add(id)
    depth.set(id, currentDepth)
    const kids = (childrenOf.get(id) ?? []).filter((kid) => !visited.has(kid))
    if (kids.length === 0) {
      col.set(id, nextCol)
      nextCol += 1
      return
    }
    for (const kid of kids) assign(kid, currentDepth + 1)
    const first = col.get(kids[0]) ?? nextCol
    const last = col.get(kids[kids.length - 1]) ?? first
    col.set(id, (first + last) / 2)
  }

  for (const id of rootIds) assign(id, 0)
  // Any node not reached (e.g. caught in a cycle) becomes its own small tree.
  for (const node of tree.nodes) if (!visited.has(node.id)) assign(node.id, 0)

  const rowStepX = CANVAS_NODE_WIDTH + CANVAS_GAP_X
  const rowStepY = CANVAS_NODE_HEIGHT + CANVAS_GAP_Y

  const positioned = new Map<string, PositionedNode>()
  for (const node of tree.nodes) {
    positioned.set(node.id, {
      node,
      depth: depth.get(node.id) ?? 0,
      x: (col.get(node.id) ?? 0) * rowStepX,
      y: (depth.get(node.id) ?? 0) * rowStepY,
    })
  }

  // Honor saved manual positions (from dragging). Un-dragged nodes keep the
  // deterministic auto position, so Auto-layout (clearing x/y) always repairs
  // a tree back into a clean top-down shape.
  for (const node of tree.nodes) {
    if (typeof node.x === 'number' && typeof node.y === 'number') {
      const p = positioned.get(node.id)
      if (p) {
        p.x = node.x
        p.y = node.y
      }
    }
  }

  let width = CANVAS_NODE_WIDTH
  let height = CANVAS_NODE_HEIGHT
  for (const p of positioned.values()) {
    width = Math.max(width, p.x + CANVAS_NODE_WIDTH)
    height = Math.max(height, p.y + CANVAS_NODE_HEIGHT)
  }

  const edges: LayoutEdge[] = []
  for (const branch of tree.branches) {
    const from = positioned.get(branch.fromNodeId)
    const to = positioned.get(branch.toNodeId)
    if (!from || !to) continue
    edges.push({ branch, from, to, selfLoop: branch.fromNodeId === branch.toNodeId })
  }

  return { nodes: [...positioned.values()], edges, width, height }
}

/** The id of the deepest node in the auto-layout (used to append new nodes). */
export function deepestNodeId(tree: CustomDecisionTree): string | undefined {
  if (tree.nodes.length === 0) return undefined
  const layout = layoutCustomTree(tree)
  let deepest = layout.nodes[0]
  for (const positioned of layout.nodes) {
    if (positioned.depth > deepest.depth) deepest = positioned
  }
  return deepest.node.id
}

/** Presentational tone for an outcome node, inferred from its title. Not stored. */
export function outcomeTone(title: string): 'ok' | 'warn' | 'danger' | 'neutral' {
  const text = title.toLowerCase()
  if (/(benign|clean|no impact|explained|closed|resolved)/.test(text)) return 'ok'
  if (/(malicious|compromise|confirmed|escalate|critical|breach)/.test(text)) return 'danger'
  if (/(suspicious|caution|incomplete|possible|review|monitor|needs|likely)/.test(text)) return 'warn'
  return 'neutral'
}

/**
 * Build a read-only display tree from a seeded defensive Decision Atlas entry so
 * its visual decision path renders with the same box-and-arrow canvas as custom
 * trees: root, evidence, decisions (with option chips), outcomes, and a
 * confidence reminder. Presentation only — never persisted or edited.
 */
export function atlasEntryToDisplayTree(entry: DecisionAtlasEntry): CustomDecisionTree {
  const now = new Date(0).toISOString()
  const nodes: CustomDecisionNode[] = []
  const branches: CustomDecisionBranch[] = []
  const vt = entry.visualTree

  const rootId = 'display-root'
  nodes.push({
    id: rootId,
    type: 'root',
    title: vt?.start.label ?? entry.title,
    summary: vt?.start.summary ?? entry.summary,
  })

  const evidenceId = 'display-evidence'
  const evidenceItems = vt?.evidence.items ?? entry.evidenceNeeded.map((item) => item.name)
  nodes.push({
    id: evidenceId,
    type: 'evidence',
    title: vt?.evidence.title ?? 'Evidence to collect',
    summary: evidenceItems.slice(0, 3).join('; '),
    details: evidenceItems.join('\n'),
  })
  branches.push({ id: 'display-b-start', fromNodeId: rootId, toNodeId: evidenceId, label: 'Start' })

  const questions = (vt?.nodes ?? []).filter((node) => node.type === 'question' || node.type === 'check')
  const outcomes = (vt?.nodes ?? []).filter((node) => node.type === 'outcome' || node.type === 'action')

  let previousId = evidenceId
  const questionIds: string[] = []
  questions.forEach((question, index) => {
    const id = `display-q${index}`
    nodes.push({ id, type: 'decision', title: question.title, summary: question.description })
    branches.push({ id: `display-b-q${index}`, fromNodeId: previousId, toNodeId: id, label: index === 0 ? 'Then ask' : 'Next' })
    ;(question.branches ?? []).forEach((branch, branchIndex) => {
      branches.push({ id: `display-b-q${index}-${branchIndex}`, fromNodeId: id, toNodeId: id, label: branch.label, meaning: branch.meaning })
    })
    previousId = id
    questionIds.push(id)
  })

  const lastDecisionId = questionIds[questionIds.length - 1] ?? evidenceId
  outcomes.forEach((outcome, index) => {
    const id = `display-out${index}`
    nodes.push({ id, type: 'outcome', title: outcome.title, summary: outcome.description, nextStep: outcome.nextAction })
    branches.push({ id: `display-b-out${index}`, fromNodeId: lastDecisionId, toNodeId: id, label: '' })
  })

  if (vt?.confidenceReminder) {
    nodes.push({ id: 'display-confidence', type: 'note', title: 'Confidence reminder', summary: vt.confidenceReminder })
  }

  return {
    id: `display-${entry.id}`,
    title: entry.title,
    description: entry.summary,
    perspective: 'defensive',
    source: 'manual',
    tags: [],
    roleAlignment: [],
    certMapping: [],
    mitreMapping: [],
    nodes,
    branches,
    notes: '',
    reportNote: entry.reportNote,
    safetyScopeNote: '',
    createdAt: now,
    updatedAt: now,
  }
}

// ---- Visual conversion ----

export function customTreeToVisualTree(tree: CustomDecisionTree): AtlasVisualTree {
  const root = tree.nodes.find((node) => node.type === 'root') ?? tree.nodes[0]
  const evidenceNodes = tree.nodes.filter((node) => node.type === 'evidence')
  const nodeById = new Map(tree.nodes.map((node) => [node.id, node]))
  const outgoing = new Map<string, CustomDecisionBranch[]>()
  for (const branch of tree.branches) {
    outgoing.set(branch.fromNodeId, [...(outgoing.get(branch.fromNodeId) ?? []), branch])
  }

  return {
    start: {
      label: root?.title || tree.title,
      summary: root?.summary || tree.description || 'Custom decision tree.',
    },
    evidence: {
      title: evidenceNodes[0]?.title || 'Evidence / context',
      items: evidenceNodes.length
        ? evidenceNodes.map((node) => [node.title, node.summary, node.details].filter(Boolean).join(' - '))
        : ['Add evidence nodes to describe what must be checked.'],
    },
    nodes: tree.nodes
      .filter((node) => node.type !== 'root' && node.type !== 'evidence')
      .map((node) => ({
        id: node.id,
        type: node.type === 'outcome' ? 'outcome' : node.type === 'action' ? 'action' : 'question',
        title: node.title,
        description: [node.summary, node.details].filter(Boolean).join('\n\n') || undefined,
        evidenceToCheck: node.evidenceRefs,
        nextAction: node.type === 'outcome' || node.type === 'action' ? node.details || node.summary : undefined,
        branches: (outgoing.get(node.id) ?? []).map((branch) => {
          const target = nodeById.get(branch.toNodeId)
          return {
            label: branch.label || 'Branch',
            meaning: [branch.meaning, branch.conditionNote, target ? `Target: ${target.title}` : 'Target missing.']
              .filter(Boolean)
              .join(' '),
            targetId: branch.toNodeId,
          }
        }),
      })),
    confidenceReminder:
      tree.safetyScopeNote ||
      'Review the tree before using it. Custom trees are local text/data and are never executed.',
  }
}

// ---- Import / export ----

export interface CustomTreeExport {
  schemaVersion: number
  exportedAt: string
  kind: 'single-tree' | 'tree-library'
  warning: string
  trees: CustomDecisionTree[]
}

export function buildTreeExport(tree: CustomDecisionTree): CustomTreeExport {
  return {
    schemaVersion: CUSTOM_TREE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    kind: 'single-tree',
    warning: CUSTOM_TREE_EXPORT_WARNING,
    trees: [tree],
  }
}

export function buildLibraryExport(trees: CustomDecisionTree[]): CustomTreeExport {
  return {
    schemaVersion: CUSTOM_TREE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    kind: 'tree-library',
    warning: CUSTOM_TREE_EXPORT_WARNING,
    trees,
  }
}

export function treeExportFilename(tree?: CustomDecisionTree): string {
  const date = new Date().toISOString().slice(0, 10)
  if (!tree) return `soc-decision-trees-${date}.json`
  const slug =
    tree.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 50) || 'tree'
  return `soc-decision-tree-${slug}-${date}.json`
}

/** Parse and normalize imported JSON. Throws a friendly error on invalid shape. */
export function parseTreeImport(parsed: unknown, opts: { existingIds: Set<string> }): CustomDecisionTree[] {
  if (
    parsed &&
    typeof parsed === 'object' &&
    'schemaVersion' in parsed &&
    typeof (parsed as { schemaVersion?: unknown }).schemaVersion !== 'number'
  ) {
    throw new Error('Decision-tree export is missing a numeric schemaVersion.')
  }

  const rawTrees = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { trees?: unknown }).trees)
      ? (parsed as { trees: unknown[] }).trees
      : isValidTreeShape(parsed)
        ? [parsed]
        : null

  if (!rawTrees) {
    throw new Error('This file does not look like a decision-tree export (no trees found).')
  }

  const imported: CustomDecisionTree[] = []
  const ids = new Set(opts.existingIds)
  for (const raw of rawTrees) {
    const regenerate = isValidTreeShape(raw) && ids.has(raw.id)
    const tree = normalizeImportedTree(raw, { regenerateId: regenerate })
    if (tree) {
      if (ids.has(tree.id)) {
        const regenerated = normalizeImportedTree(tree, { regenerateId: true })
        if (regenerated) imported.push(regenerated)
        if (regenerated) ids.add(regenerated.id)
      } else {
        imported.push(tree)
        ids.add(tree.id)
      }
    }
  }
  if (imported.length === 0) {
    throw new Error('No valid decision trees were found in this file.')
  }
  return imported
}

export function mergeCustomTrees(current: CustomDecisionTree[], imported: CustomDecisionTree[]): CustomDecisionTree[] {
  const normalized = parseTreeImport({ trees: imported }, { existingIds: new Set(current.map((tree) => tree.id)) })
  return [...normalized, ...current]
}
