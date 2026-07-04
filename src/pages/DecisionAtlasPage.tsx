import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  ATLAS_SKILL_LEVEL_LABELS,
  decisionAtlas,
  type DecisionAtlasEntry,
} from '../data/decisionAtlas'
import {
  ARTIFACT_ATLAS_INTRO,
  ARTIFACT_CATEGORY_ORDER,
  artifactAtlas,
  type ArtifactAtlasEntry,
} from '../data/artifactAtlas'
import {
  CUSTOM_LAB_SAFETY_TEXT,
  CUSTOM_NODE_TYPE_LABELS,
  CUSTOM_TREE_EXPORT_WARNING,
  CUSTOM_TREE_PERSPECTIVE_LABELS,
  buildLibraryExport,
  buildTreeExport,
  createBlankTree,
  createTreeFromAtlasEntry,
  createTreeFromCase,
  customTreeToVisualTree,
  duplicateTree,
  loadCustomTrees,
  newBranchId,
  newNodeId,
  parseTreeImport,
  saveCustomTrees,
  treeExportFilename,
  treeWarnings,
  updateTreeTimestamp,
  type CustomDecisionBranch,
  type CustomDecisionNode,
  type CustomDecisionTree,
  type CustomNodeType,
  type CustomTreePerspective,
} from '../data/customTrees'
import { useCases } from '../hooks/useCases'
import { CopyButton } from '../components/CopyButton'
import { DecisionTreeVisual } from '../components/DecisionTreeVisual'

type AtlasTab = 'trees' | 'artifacts' | 'playbooks' | 'custom'

const TABS: { id: AtlasTab; label: string }[] = [
  { id: 'trees', label: 'Defensive Trees' },
  { id: 'artifacts', label: 'Artifact Atlas' },
  { id: 'playbooks', label: 'Playbooks' },
  { id: 'custom', label: 'Custom / Lab Trees' },
]

const CUSTOM_NODE_TYPES = Object.keys(CUSTOM_NODE_TYPE_LABELS) as CustomNodeType[]
const CUSTOM_PERSPECTIVES = Object.keys(CUSTOM_TREE_PERSPECTIVE_LABELS) as CustomTreePerspective[]

function entriesForTab(tab: AtlasTab): DecisionAtlasEntry[] {
  if (tab === 'playbooks') return decisionAtlas.filter((entry) => entry.kind === 'playbook')
  if (tab === 'trees') return decisionAtlas.filter((entry) => entry.kind === 'tree' && entry.perspective === 'defensive')
  return []
}

interface DecisionAtlasPageProps {
  onOpenCase: (id: string) => void
}

/**
 * Decision Atlas: reusable analyst reasoning paths plus local-only, user-authored
 * custom trees. Nothing is uploaded, executed, shared, or connected to live systems.
 */
export function DecisionAtlasPage({ onOpenCase }: DecisionAtlasPageProps) {
  const { cases } = useCases()
  const [tab, setTab] = useState<AtlasTab>('trees')
  const [openId, setOpenId] = useState<string | null>(null)
  const [customTrees, setCustomTrees] = useState<CustomDecisionTree[]>(() => loadCustomTrees())
  const [selectedCustomId, setSelectedCustomId] = useState<string | null>(null)
  const [customMessage, setCustomMessage] = useState<string | null>(null)
  const [openArtifactId, setOpenArtifactId] = useState<string | null>(null)

  const caseTitleById = useMemo(() => new Map(cases.map((socCase) => [socCase.id, socCase.title])), [cases])
  const entries = entriesForTab(tab)
  const openEntry = openId ? decisionAtlas.find((entry) => entry.id === openId) ?? null : null
  const openArtifact = openArtifactId ? artifactAtlas.find((entry) => entry.id === openArtifactId) ?? null : null

  function commitCustomTrees(next: CustomDecisionTree[], message?: string) {
    setCustomTrees(next)
    saveCustomTrees(next)
    if (message) setCustomMessage(message)
  }

  function addCustomTree(tree: CustomDecisionTree, message: string) {
    const next = [tree, ...customTrees]
    commitCustomTrees(next, message)
    setSelectedCustomId(tree.id)
    setOpenId(null)
    setTab('custom')
  }

  function handleDuplicateSeeded(entry: DecisionAtlasEntry) {
    addCustomTree(createTreeFromAtlasEntry(entry), `Created editable local copy of "${entry.title}".`)
  }

  if (openArtifact) {
    return (
      <ArtifactDetail
        entry={openArtifact}
        caseTitleById={caseTitleById}
        onBack={() => setOpenArtifactId(null)}
        onOpenCase={onOpenCase}
      />
    )
  }

  if (openEntry) {
    return (
      <AtlasDetail
        entry={openEntry}
        caseTitleById={caseTitleById}
        onBack={() => setOpenId(null)}
        onOpenCase={onOpenCase}
        onDuplicateToCustom={
          openEntry.kind === 'tree' && openEntry.perspective === 'defensive'
            ? () => handleDuplicateSeeded(openEntry)
            : undefined
        }
      />
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Decision Atlas</h1>
        <p className="page__subtitle">
          Reusable analyst reasoning paths and local-only decision canvases. Use them to structure
          evidence, questions, outcomes, and report notes without connecting to live systems.
        </p>
      </header>

      <p className="cases-note">
        Decision Atlas is a thinking aid and notebook surface. It is not a SOAR engine, not an
        offensive guide, and not an automated investigation system. Nothing is uploaded, executed,
        or shared.
      </p>

      <div className="viz-tabs" role="tablist" aria-label="Decision Atlas sections">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={tab === entry.id}
            className={`viz-tab${tab === entry.id ? ' viz-tab--active' : ''}`}
            onClick={() => {
              setTab(entry.id)
              setOpenId(null)
            }}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {tab === 'custom' ? (
        <CustomTreesTab
          cases={cases}
          caseTitleById={caseTitleById}
          trees={customTrees}
          selectedId={selectedCustomId}
          message={customMessage}
          onSelect={setSelectedCustomId}
          onMessage={setCustomMessage}
          onChange={(next, message) => commitCustomTrees(next, message)}
        />
      ) : tab === 'artifacts' ? (
        <ArtifactAtlasTab caseTitleById={caseTitleById} onOpen={setOpenArtifactId} onOpenCase={onOpenCase} />
      ) : (
        <>
          {tab === 'playbooks' && (
            <p className="atlas-safety">
              Playbooks are local documentation checklists for analyst reasoning. They do not run
              actions, automate response, connect to tools, or execute user content.
            </p>
          )}
          {tab === 'trees' && (
            <p className="atlas-safety atlas-safety--plain">
              Each tree reads top to bottom: alert, evidence, decision questions, branches, and
              outcomes. Open one for the full reasoning and report wording.
            </p>
          )}
          <div className="atlas-list">
            {entries.map((entry) => {
              const relatedCase = (entry.relatedCaseIds ?? []).find((id) => caseTitleById.has(id))
              return (
                <article key={entry.id} className="card atlas-card">
                  <div className="atlas-card__head">
                    <h2 className="atlas-card__title">{entry.title}</h2>
                    <span className="chip">{entry.kind === 'playbook' ? 'Playbook' : 'Defensive tree'}</span>
                    <span className="chip">{ATLAS_SKILL_LEVEL_LABELS[entry.skillLevel]}</span>
                  </div>
                  <p className="atlas-card__summary">{entry.summary}</p>
                  <div className="atlas-card__chips">
                    {entry.roleAlignment.map((role) => (
                      <span key={role} className="chip chip--skill">{role}</span>
                    ))}
                  </div>
                  {entry.mitre.length > 0 && (
                    <p className="sample-card__meta">MITRE: {entry.mitre.join(' | ')}</p>
                  )}
                  <TrainingRelevance labels={entry.certMapping} />
                  <div className="atlas-card__actions">
                    <button type="button" className="btn btn--sm" onClick={() => setOpenId(entry.id)}>
                      Open
                    </button>
                    {entry.kind === 'tree' && entry.perspective === 'defensive' && (
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => handleDuplicateSeeded(entry)}
                      >
                        Duplicate to Custom
                      </button>
                    )}
                    {relatedCase && (
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => onOpenCase(relatedCase)}
                      >
                        Related sample case: {caseTitleById.get(relatedCase)} →
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

function CustomTreesTab({
  cases,
  caseTitleById,
  trees,
  selectedId,
  message,
  onSelect,
  onMessage,
  onChange,
}: {
  cases: ReturnType<typeof useCases>['cases']
  caseTitleById: Map<string, string>
  trees: CustomDecisionTree[]
  selectedId: string | null
  message: string | null
  onSelect: (id: string | null) => void
  onMessage: (message: string | null) => void
  onChange: (trees: CustomDecisionTree[], message?: string) => void
}) {
  const importRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [sourceCaseId, setSourceCaseId] = useState(() => cases[0]?.id ?? '')
  const selectedTree = trees.find((tree) => tree.id === selectedId) ?? trees[0] ?? null

  function updateTree(tree: CustomDecisionTree) {
    onChange(trees.map((entry) => (entry.id === tree.id ? updateTreeTimestamp(tree) : entry)))
  }

  function addTree(tree: CustomDecisionTree, feedback: string) {
    onChange([tree, ...trees], feedback)
    onSelect(tree.id)
    setError(null)
  }

  function handleCreateBlank() {
    addTree(createBlankTree(), 'Created a blank local decision tree.')
  }

  function handleCreateFromCase() {
    const socCase = cases.find((entry) => entry.id === sourceCaseId)
    if (!socCase) {
      setError('Choose a case before creating a draft tree.')
      return
    }
    addTree(createTreeFromCase(socCase), `Created draft from case "${socCase.title}". Review before using.`)
  }

  function handleDuplicate(tree: CustomDecisionTree) {
    addTree(duplicateTree(tree), `Duplicated "${tree.title}" into a new local tree.`)
  }

  function handleDelete(tree: CustomDecisionTree) {
    const ok = window.confirm(`Delete custom decision tree "${tree.title}"? This cannot be undone.`)
    if (!ok) return
    const next = trees.filter((entry) => entry.id !== tree.id)
    onChange(next, `Deleted "${tree.title}".`)
    onSelect(next[0]?.id ?? null)
  }

  function handleExportTree(tree: CustomDecisionTree) {
    downloadJson(buildTreeExport(tree), treeExportFilename(tree))
    onMessage(`Export started for "${tree.title}". ${CUSTOM_TREE_EXPORT_WARNING}`)
  }

  function handleExportAll() {
    if (trees.length === 0) {
      setError('There are no custom decision trees to export yet.')
      return
    }
    downloadJson(buildLibraryExport(trees), treeExportFilename())
    onMessage(`Export started for ${trees.length} custom decision tree(s). ${CUSTOM_TREE_EXPORT_WARNING}`)
  }

  function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    setError(null)
    onMessage(null)
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        let parsed: unknown
        try {
          parsed = JSON.parse(String(reader.result))
        } catch {
          throw new Error('The selected file is not valid JSON.')
        }
        const imported = parseTreeImport(parsed, { existingIds: new Set(trees.map((tree) => tree.id)) })
        const ok = window.confirm(
          `Import ${imported.length} custom decision tree(s) from "${file.name}"? Imported content is treated as local text/data only and will not be executed.`,
        )
        if (!ok) {
          onMessage('Import canceled. Your custom tree library was not changed.')
          return
        }
        onChange([...imported, ...trees], `Imported ${imported.length} custom decision tree(s) from "${file.name}".`)
        onSelect(imported[0]?.id ?? selectedId)
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not import this decision-tree file.')
      }
    }
    reader.onerror = () => setError('Could not read the selected file.')
    reader.readAsText(file)
  }

  return (
    <div className="atlas-custom">
      <p className="atlas-safety">{CUSTOM_LAB_SAFETY_TEXT}</p>
      <p className="atlas-safety atlas-safety--plain">
        Store only synthetic, sanitized, or intentionally private notes you understand are kept in
        this browser's localStorage. Do not create or share unauthorized offensive procedures.
      </p>

      {message && <p className="action-feedback" role="status">{message}</p>}
      {error && <p className="form__error data-action__error" role="alert">Action failed: {error}</p>}

      <section className="card atlas-custom__actions" aria-label="Custom tree actions">
        <div>
          <h2 className="detail-section__title">Custom / Lab Trees</h2>
          <p className="atlas-card__summary">
            Local tree library for private reasoning templates. Create blank trees, draft from
            analysed cases, duplicate safe defensive examples, and import/export JSON backups.
          </p>
        </div>
        <div className="atlas-custom__toolbar">
          <button type="button" className="btn btn--sm" onClick={handleCreateBlank}>
            Create new tree
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleExportAll}>
            Export all
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => importRef.current?.click()}>
            Import library
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={handleImportFile} />
        </div>
      </section>

      <section className="card atlas-create-from-case" aria-label="Create tree from case">
        <div>
          <h2 className="detail-section__title">Create tree from case</h2>
          <p className="atlas-card__summary">
            Creates an editable draft from existing case data. It is generated structure based on
            case fields, not automatic truth. Analyst must validate before using.
          </p>
        </div>
        <label className="form__label">
          Case
          <select
            value={sourceCaseId}
            onChange={(event) => setSourceCaseId(event.target.value)}
            disabled={cases.length === 0}
          >
            {cases.map((socCase) => (
              <option key={socCase.id} value={socCase.id}>
                {socCase.title}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--sm" onClick={handleCreateFromCase} disabled={cases.length === 0}>
          Create draft from case
        </button>
      </section>

      <div className="atlas-custom__layout">
        <section className="card atlas-custom__library" aria-label="Custom decision tree library">
          <div className="detail-section__head">
            <h2 className="detail-section__title">
              Local library
              <span className="detail-section__count">{trees.length}</span>
            </h2>
          </div>
          {trees.length === 0 ? (
            <p className="cases-note">
              No custom trees yet. Start with a blank investigation template or create a draft from
              an analysed case.
            </p>
          ) : (
            <ul className="custom-tree-list">
              {trees.map((tree) => (
                <li key={tree.id}>
                  <button
                    type="button"
                    className={`custom-tree-list__item${selectedTree?.id === tree.id ? ' custom-tree-list__item--active' : ''}`}
                    onClick={() => onSelect(tree.id)}
                  >
                    <span className="custom-tree-list__title">{tree.title}</span>
                    <span className="custom-tree-list__meta">
                      {tree.source === 'case-derived' ? 'Case-derived Decision Tree' : 'Custom Decision Tree'}
                    </span>
                    {tree.sourceCaseId && caseTitleById.has(tree.sourceCaseId) && (
                      <span className="custom-tree-list__case">From: {caseTitleById.get(tree.sourceCaseId)}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {selectedTree ? (
          <CustomTreeEditor
            tree={selectedTree}
            caseTitleById={caseTitleById}
            onChange={updateTree}
            onDuplicate={() => handleDuplicate(selectedTree)}
            onDelete={() => handleDelete(selectedTree)}
            onExport={() => handleExportTree(selectedTree)}
          />
        ) : (
          <section className="card custom-tree-editor">
            <h2 className="detail-section__title">Blank investigation template</h2>
            <p className="cases-note">
              Create a new tree to begin building your local decision-tree library.
            </p>
          </section>
        )}
      </div>
    </div>
  )
}

function CustomTreeEditor({
  tree,
  caseTitleById,
  onChange,
  onDuplicate,
  onDelete,
  onExport,
}: {
  tree: CustomDecisionTree
  caseTitleById: Map<string, string>
  onChange: (tree: CustomDecisionTree) => void
  onDuplicate: () => void
  onDelete: () => void
  onExport: () => void
}) {
  const warnings = treeWarnings(tree)

  function patchTree(patch: Partial<CustomDecisionTree>) {
    onChange({ ...tree, ...patch })
  }

  function replaceNode(node: CustomDecisionNode) {
    patchTree({ nodes: tree.nodes.map((entry) => (entry.id === node.id ? node : entry)) })
  }

  function addNode() {
    patchTree({
      nodes: [
        ...tree.nodes,
        {
          id: newNodeId(),
          type: 'decision',
          title: 'New decision point',
          summary: '',
          details: '',
        },
      ],
    })
  }

  function deleteNode(nodeId: string) {
    const node = tree.nodes.find((entry) => entry.id === nodeId)
    const ok = window.confirm(`Delete node "${node?.title ?? nodeId}" and any connected branches?`)
    if (!ok) return
    patchTree({
      nodes: tree.nodes.filter((entry) => entry.id !== nodeId),
      branches: tree.branches.filter((branch) => branch.fromNodeId !== nodeId && branch.toNodeId !== nodeId),
    })
  }

  function replaceBranch(branch: CustomDecisionBranch) {
    patchTree({ branches: tree.branches.map((entry) => (entry.id === branch.id ? branch : entry)) })
  }

  function addBranch() {
    if (tree.nodes.length < 2) return
    const fromNodeId = tree.nodes.find((node) => node.type === 'root')?.id ?? tree.nodes[0].id
    const toNodeId = tree.nodes.find((node) => node.id !== fromNodeId)?.id ?? tree.nodes[0].id
    patchTree({
      branches: [
        ...tree.branches,
        {
          id: newBranchId(),
          fromNodeId,
          toNodeId,
          label: 'Evidence supports this',
          meaning: '',
          conditionNote: '',
        },
      ],
    })
  }

  function deleteBranch(branchId: string) {
    const branch = tree.branches.find((entry) => entry.id === branchId)
    const ok = window.confirm(`Delete branch "${branch?.label ?? branchId}"?`)
    if (!ok) return
    patchTree({ branches: tree.branches.filter((entry) => entry.id !== branchId) })
  }

  return (
    <section className="card custom-tree-editor" aria-label="Custom decision tree editor">
      <div className="detail-section__head">
        <div>
          <h2 className="detail-section__title">Editor</h2>
          <p className="atlas-card__summary">
            {tree.source === 'case-derived' ? 'Draft from case — review before using.' : 'Local user-authored decision tree.'}
          </p>
        </div>
        <div className="atlas-custom__toolbar">
          <button type="button" className="btn btn--secondary btn--sm" onClick={onDuplicate}>
            Duplicate
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onExport}>
            Export selected
          </button>
          <button type="button" className="btn btn--danger btn--sm" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="custom-tree-warnings" role="status">
          <strong>Tree warnings</strong>
          <ul>
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="custom-tree-form">
        <label className="form__label">
          Title
          <input className="form__input" value={tree.title} onChange={(event) => patchTree({ title: event.target.value })} />
        </label>
        <label className="form__label">
          Perspective
          <select
            value={tree.perspective}
            onChange={(event) => patchTree({ perspective: event.target.value as CustomTreePerspective })}
          >
            {CUSTOM_PERSPECTIVES.map((perspective) => (
              <option key={perspective} value={perspective}>
                {CUSTOM_TREE_PERSPECTIVE_LABELS[perspective]}
              </option>
            ))}
          </select>
        </label>
        <label className="form__label custom-tree-form__wide">
          Description
          <textarea
            className="form__textarea"
            rows={3}
            value={tree.description}
            onChange={(event) => patchTree({ description: event.target.value })}
          />
        </label>
        <label className="form__label custom-tree-form__wide">
          Safety / scope note
          <textarea
            className="form__textarea"
            rows={3}
            value={tree.safetyScopeNote}
            onChange={(event) => patchTree({ safetyScopeNote: event.target.value })}
          />
        </label>
        <ArrayField label="Tags" value={tree.tags} onChange={(tags) => patchTree({ tags })} />
        <ArrayField label="Role alignment" value={tree.roleAlignment} onChange={(roleAlignment) => patchTree({ roleAlignment })} />
        <ArrayField label="Cert mapping" value={tree.certMapping} onChange={(certMapping) => patchTree({ certMapping })} />
        <ArrayField label="MITRE mapping" value={tree.mitreMapping} onChange={(mitreMapping) => patchTree({ mitreMapping })} />
        <label className="form__label custom-tree-form__wide">
          Report note
          <textarea
            className="form__textarea"
            rows={3}
            value={tree.reportNote}
            onChange={(event) => patchTree({ reportNote: event.target.value })}
          />
        </label>
        <label className="form__label custom-tree-form__wide">
          Notes
          <textarea
            className="form__textarea"
            rows={4}
            value={tree.notes}
            onChange={(event) => patchTree({ notes: event.target.value })}
          />
        </label>
      </div>

      {tree.sourceCaseId && caseTitleById.has(tree.sourceCaseId) && (
        <p className="cases-note">Related case: {caseTitleById.get(tree.sourceCaseId)}</p>
      )}

      <section className="custom-tree-editor__section">
        <div className="detail-section__head">
          <h3 className="quality-group__title">Nodes</h3>
          <button type="button" className="btn btn--secondary btn--sm" onClick={addNode}>
            Add node
          </button>
        </div>
        <div className="custom-tree-items">
          {tree.nodes.map((node) => (
            <NodeEditor
              key={node.id}
              node={node}
              onChange={replaceNode}
              onDelete={() => deleteNode(node.id)}
            />
          ))}
        </div>
      </section>

      <section className="custom-tree-editor__section">
        <div className="detail-section__head">
          <h3 className="quality-group__title">Branches</h3>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={addBranch}
            disabled={tree.nodes.length < 2}
          >
            Add branch
          </button>
        </div>
        {tree.nodes.length < 2 && <p className="cases-note">Add at least two nodes before creating a branch.</p>}
        <div className="custom-tree-items">
          {tree.branches.map((branch) => (
            <BranchEditor
              key={branch.id}
              branch={branch}
              nodes={tree.nodes}
              onChange={replaceBranch}
              onDelete={() => deleteBranch(branch.id)}
            />
          ))}
        </div>
      </section>

      <section className="custom-tree-editor__section">
        <h3 className="quality-group__title">Visual decision path</h3>
        <DecisionTreeVisual tree={customTreeToVisualTree(tree)} />
      </section>
    </section>
  )
}

function ArrayField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string[]
  onChange: (value: string[]) => void
}) {
  return (
    <label className="form__label">
      {label}
      <input
        className="form__input"
        value={value.join(', ')}
        onChange={(event) => onChange(parseCsv(event.target.value))}
        placeholder="Comma-separated"
      />
    </label>
  )
}

function NodeEditor({
  node,
  onChange,
  onDelete,
}: {
  node: CustomDecisionNode
  onChange: (node: CustomDecisionNode) => void
  onDelete: () => void
}) {
  return (
    <article className="custom-tree-item">
      <div className="custom-tree-item__head">
        <strong>{node.title || 'Untitled node'}</strong>
        <button type="button" className="btn-link" onClick={onDelete}>
          Delete node
        </button>
      </div>
      <div className="custom-tree-form custom-tree-form--compact">
        <label className="form__label">
          Type
          <select value={node.type} onChange={(event) => onChange({ ...node, type: event.target.value as CustomNodeType })}>
            {CUSTOM_NODE_TYPES.map((type) => (
              <option key={type} value={type}>
                {CUSTOM_NODE_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <label className="form__label">
          Title
          <input className="form__input" value={node.title} onChange={(event) => onChange({ ...node, title: event.target.value })} />
        </label>
        <label className="form__label custom-tree-form__wide">
          Summary
          <textarea
            className="form__textarea"
            rows={2}
            value={node.summary ?? ''}
            onChange={(event) => onChange({ ...node, summary: event.target.value })}
          />
        </label>
        <label className="form__label custom-tree-form__wide">
          Details
          <textarea
            className="form__textarea"
            rows={3}
            value={node.details ?? ''}
            onChange={(event) => onChange({ ...node, details: event.target.value })}
          />
        </label>
      </div>
    </article>
  )
}

function BranchEditor({
  branch,
  nodes,
  onChange,
  onDelete,
}: {
  branch: CustomDecisionBranch
  nodes: CustomDecisionNode[]
  onChange: (branch: CustomDecisionBranch) => void
  onDelete: () => void
}) {
  return (
    <article className="custom-tree-item">
      <div className="custom-tree-item__head">
        <strong>{branch.label || 'Untitled branch'}</strong>
        <button type="button" className="btn-link" onClick={onDelete}>
          Delete branch
        </button>
      </div>
      <div className="custom-tree-form custom-tree-form--compact">
        <label className="form__label">
          From node
          <select value={branch.fromNodeId} onChange={(event) => onChange({ ...branch, fromNodeId: event.target.value })}>
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.title || node.id}
              </option>
            ))}
          </select>
        </label>
        <label className="form__label">
          To node
          <select value={branch.toNodeId} onChange={(event) => onChange({ ...branch, toNodeId: event.target.value })}>
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.title || node.id}
              </option>
            ))}
          </select>
        </label>
        <label className="form__label">
          Label
          <input
            className="form__input"
            value={branch.label}
            onChange={(event) => onChange({ ...branch, label: event.target.value })}
          />
        </label>
        <label className="form__label custom-tree-form__wide">
          Meaning
          <textarea
            className="form__textarea"
            rows={2}
            value={branch.meaning ?? ''}
            onChange={(event) => onChange({ ...branch, meaning: event.target.value })}
          />
        </label>
        <label className="form__label custom-tree-form__wide">
          Condition note
          <textarea
            className="form__textarea"
            rows={2}
            value={branch.conditionNote ?? ''}
            onChange={(event) => onChange({ ...branch, conditionNote: event.target.value })}
          />
        </label>
      </div>
    </article>
  )
}

function AtlasDetail({
  entry,
  caseTitleById,
  onBack,
  onOpenCase,
  onDuplicateToCustom,
}: {
  entry: DecisionAtlasEntry
  caseTitleById: Map<string, string>
  onBack: () => void
  onOpenCase: (id: string) => void
  onDuplicateToCustom?: () => void
}) {
  const relatedCases = (entry.relatedCaseIds ?? []).filter((id) => caseTitleById.has(id))
  const evidenceChecklist = entry.evidenceNeeded.map((item) => `- ${item.name}`).join('\n')
  const decisionSummary = (entry.decisionPoints ?? []).map((point) => `- ${point.question}`).join('\n')
  const checksLabel = entry.kind === 'playbook' ? 'Investigation checks' : 'Decision path'

  return (
    <div className="page">
      <div className="detail__back-row">
        <button type="button" className="btn btn--secondary detail__back" onClick={onBack}>
          Back to Decision Atlas
        </button>
        {onDuplicateToCustom && (
          <button type="button" className="btn btn--secondary detail__back" onClick={onDuplicateToCustom}>
            Duplicate to Custom
          </button>
        )}
      </div>

      <header className="page__header">
        <h1 className="page__title">{entry.title}</h1>
        <p className="page__subtitle">{entry.summary}</p>
      </header>

      <section className="card detail-section">
        <h2 className="detail-section__title">Scenario</h2>
        <p className="detail-text">{entry.scenario}</p>
        <div className="atlas-card__chips">
          {entry.roleAlignment.map((role) => (
            <span key={role} className="chip chip--skill">{role}</span>
          ))}
          <span className="chip">{ATLAS_SKILL_LEVEL_LABELS[entry.skillLevel]}</span>
        </div>
      </section>

      {entry.visualTree && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Visual decision path</h2>
          <p className="detail-section__help">
            A visual summary of the same decision logic documented in the sections below: alert,
            evidence, questions, branches, outcome, and next action.
          </p>
          <DecisionTreeVisual tree={entry.visualTree} />
        </section>
      )}

      <section className="card detail-section">
        <div className="detail-section__head">
          <h2 className="detail-section__title">
            Evidence needed
            <span className="detail-section__count">{entry.evidenceNeeded.length}</span>
          </h2>
          <CopyButton value={evidenceChecklist} label="Copy evidence checklist" />
        </div>
        <ul className="detail-list">
          {entry.evidenceNeeded.map((item) => (
            <li key={item.name} className="detail-item">
              <div className="detail-item__head"><strong>{item.name}</strong></div>
              <p className="detail-text">{item.whyItMatters}</p>
              {item.exampleSource && <p className="detail-item__meta">Example source: {item.exampleSource}</p>}
            </li>
          ))}
        </ul>
      </section>

      {(entry.decisionPoints ?? []).length > 0 && (
        <section className="card detail-section">
          <div className="detail-section__head">
            <h2 className="detail-section__title">
              {checksLabel}
              <span className="detail-section__count">{entry.decisionPoints!.length}</span>
            </h2>
            <CopyButton value={decisionSummary} label="Copy decision summary" />
          </div>
          <ol className="detail-list atlas-decisions">
            {entry.decisionPoints!.map((point) => (
              <li key={point.question} className="detail-item">
                <div className="detail-item__head"><strong>{point.question}</strong></div>
                <p className="detail-text">{point.whyItMatters}</p>
                {point.yesPath && <p className="detail-item__meta">If yes: {point.yesPath}</p>}
                {point.noPath && <p className="detail-item__meta">If no: {point.noPath}</p>}
                {point.evidenceToCheck && <p className="detail-item__meta">Evidence to check: {point.evidenceToCheck}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {(entry.detectionIdeas ?? []).length > 0 && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Detection ideas</h2>
          <ul className="amap__gaps-list atlas-plain-list">
            {entry.detectionIdeas!.map((idea) => <li key={idea}>{idea}</li>)}
          </ul>
        </section>
      )}

      {(entry.falsePositives ?? []).length > 0 && (
        <section className="card detail-section">
          <h2 className="detail-section__title">False positives / benign explanations</h2>
          <ul className="atlas-plain-list">
            {entry.falsePositives!.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      )}

      {((entry.canProve ?? []).length > 0 || (entry.cannotProveYet ?? []).length > 0) && (
        <section className="card detail-section">
          <h2 className="detail-section__title">What you can and cannot prove</h2>
          <div className="artifact-detail__grid">
            {(entry.canProve ?? []).length > 0 && (
              <div className="artifact-detail__block">
                <h3 className="artifact-detail__block-title">What you can prove</h3>
                <ul className="atlas-plain-list">
                  {entry.canProve!.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
            {(entry.cannotProveYet ?? []).length > 0 && (
              <div className="artifact-detail__block">
                <h3 className="artifact-detail__block-title">What you cannot prove yet</h3>
                <ul className="atlas-plain-list">
                  {entry.cannotProveYet!.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="card detail-section">
        <h2 className="detail-section__title">Possible outcomes</h2>
        <ul className="detail-list">
          {entry.outcomes.map((outcome) => (
            <li key={outcome.outcome} className="detail-item">
              <div className="detail-item__head"><strong>{outcome.outcome}</strong></div>
              <p className="detail-text">{outcome.meaning}</p>
              <p className="detail-item__meta">Next action: {outcome.recommendedNextAction}</p>
              {outcome.reportLanguage && <p className="detail-item__meta">Report language: "{outcome.reportLanguage}"</p>}
            </li>
          ))}
        </ul>
      </section>

      {(entry.responseDecisions ?? []).length > 0 && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Response / remediation decisions</h2>
          <ul className="atlas-plain-list">
            {entry.responseDecisions!.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      )}

      <section className="card detail-section">
        <h2 className="detail-section__title">Common mistakes</h2>
        <ul className="atlas-plain-list">
          {entry.commonMistakes.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>

      <section className="card detail-section">
        <h2 className="detail-section__title">MITRE, framework, and training relevance</h2>
        <p className="detail-item__meta">MITRE: {entry.mitre.join(' | ') || '—'}</p>
        {entry.frameworkTags && <p className="detail-item__meta">Frameworks: {entry.frameworkTags.join(' | ')}</p>}
        <TrainingRelevance labels={entry.certMapping} />
      </section>

      {(relatedCases.length > 0 || (entry.relatedQueryHints ?? []).length > 0) && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Apply it in the workspace</h2>
          {relatedCases.map((id) => (
            <p key={id} className="detail-text">
              <button type="button" className="btn-link" onClick={() => onOpenCase(id)}>
                Open related sample case: {caseTitleById.get(id)} →
              </button>
            </p>
          ))}
          {(entry.relatedQueryHints ?? []).map((hint) => (
            <p key={hint} className="detail-item__meta">{hint}</p>
          ))}
        </section>
      )}

      <section className="card detail-section">
        <div className="detail-section__head">
          <h2 className="detail-section__title">Report note</h2>
          <CopyButton value={entry.reportNote} label="Copy report note" />
        </div>
        <p className="detail-text">{entry.reportNote}</p>
      </section>
    </div>
  )
}

/**
 * Compact "Training relevance" chips. These show which learning paths or
 * certifications a scenario helps practice — not a claim of certification
 * coverage. Rendered as small chips with a helper tooltip.
 */
function TrainingRelevance({ labels }: { labels: string[] }) {
  if (labels.length === 0) return null
  return (
    <div className="training-relevance">
      <span
        className="training-relevance__label"
        title="Learning paths or certifications this scenario helps you practice. Not a claim of certification coverage."
      >
        Training relevance
      </span>
      <span className="training-relevance__chips">
        {labels.map((label) => (
          <span key={label} className="chip chip--training">{label}</span>
        ))}
      </span>
    </div>
  )
}

function ArtifactAtlasTab({
  caseTitleById,
  onOpen,
  onOpenCase,
}: {
  caseTitleById: Map<string, string>
  onOpen: (id: string) => void
  onOpenCase: (id: string) => void
}) {
  return (
    <div className="atlas-artifacts">
      <p className="atlas-safety atlas-safety--plain">{ARTIFACT_ATLAS_INTRO}</p>
      {ARTIFACT_CATEGORY_ORDER.map((category) => {
        const entries = artifactAtlas.filter((entry) => entry.category === category)
        if (entries.length === 0) return null
        return (
          <section key={category} className="atlas-artifacts__group">
            <h2 className="atlas-artifacts__category">{category}</h2>
            <div className="atlas-list">
              {entries.map((entry) => {
                const relatedCase = (entry.relatedCaseIds ?? []).find((id) => caseTitleById.has(id))
                return (
                  <article key={entry.id} className="card atlas-card">
                    <div className="atlas-card__head">
                      <h3 className="atlas-card__title">{entry.title}</h3>
                      <span className="chip">{entry.category}</span>
                    </div>
                    <p className="atlas-card__summary">{entry.helpsAnswer}</p>
                    <div className="atlas-card__actions">
                      <button type="button" className="btn btn--sm" onClick={() => onOpen(entry.id)}>
                        Open
                      </button>
                      {relatedCase && (
                        <button type="button" className="btn-link" onClick={() => onOpenCase(relatedCase)}>
                          Related sample case: {caseTitleById.get(relatedCase)} →
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function ArtifactList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div className="artifact-detail__block">
      <h3 className="artifact-detail__block-title">{title}</h3>
      <ul className="atlas-plain-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function ArtifactDetail({
  entry,
  caseTitleById,
  onBack,
  onOpenCase,
}: {
  entry: ArtifactAtlasEntry
  caseTitleById: Map<string, string>
  onBack: () => void
  onOpenCase: (id: string) => void
}) {
  const relatedCases = (entry.relatedCaseIds ?? []).filter((id) => caseTitleById.has(id))
  return (
    <div className="page">
      <div className="detail__back-row">
        <button type="button" className="btn btn--secondary detail__back" onClick={onBack}>
          Back to Artifact Atlas
        </button>
      </div>

      <header className="page__header">
        <h1 className="page__title">{entry.title}</h1>
        <p className="page__subtitle">{entry.helpsAnswer}</p>
      </header>

      <section className="card detail-section">
        <div className="atlas-card__chips">
          <span className="chip">{entry.category}</span>
        </div>
        <div className="artifact-detail__grid">
          <ArtifactList title="Where to see it" items={entry.whereToSee} />
          <ArtifactList title="Tools and logs" items={entry.toolsLogs} />
          <ArtifactList title="Fields to inspect" items={entry.fieldsToInspect} />
          <ArtifactList title="Suspicious signs" items={entry.suspiciousSigns} />
          <ArtifactList title="Benign explanations" items={entry.benignExplanations} />
          <ArtifactList title="What to check next" items={entry.nextChecks} />
          <ArtifactList title="What you can prove" items={entry.canProve} />
          <ArtifactList title="What you cannot prove yet" items={entry.cannotProveYet} />
        </div>
      </section>

      <section className="card detail-section">
        <h2 className="detail-section__title">Interview note</h2>
        <p className="detail-text">{entry.interviewNote}</p>
      </section>

      <section className="card detail-section">
        <div className="detail-section__head">
          <h2 className="detail-section__title">Report wording</h2>
          <CopyButton value={entry.reportWording} label="Copy report wording" />
        </div>
        <p className="detail-text">{entry.reportWording}</p>
      </section>

      <section className="card detail-section dtree__card--confidence">
        <h2 className="detail-section__title">Confidence reminder</h2>
        <p className="detail-text">{entry.confidenceReminder}</p>
      </section>

      {(entry.mitre?.length || entry.frameworkTags?.length || entry.trainingRelevance?.length) && (
        <section className="card detail-section">
          <h2 className="detail-section__title">MITRE, framework, and training relevance</h2>
          {entry.mitre?.length ? <p className="detail-item__meta">MITRE: {entry.mitre.join(' | ')}</p> : null}
          {entry.frameworkTags?.length ? (
            <p className="detail-item__meta">Frameworks: {entry.frameworkTags.join(' | ')}</p>
          ) : null}
          <TrainingRelevance labels={entry.trainingRelevance ?? []} />
        </section>
      )}

      {(relatedCases.length > 0 || (entry.relatedQueryHints ?? []).length > 0) && (
        <section className="card detail-section">
          <h2 className="detail-section__title">Apply it in the workspace</h2>
          {relatedCases.map((id) => (
            <p key={id} className="detail-text">
              <button type="button" className="btn-link" onClick={() => onOpenCase(id)}>
                Open related sample case: {caseTitleById.get(id)} →
              </button>
            </p>
          ))}
          {(entry.relatedQueryHints ?? []).map((hint) => (
            <p key={hint} className="detail-item__meta">{hint}</p>
          ))}
        </section>
      )}
    </div>
  )
}

function parseCsv(value: string): string[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function downloadJson(data: unknown, filename: string) {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}
