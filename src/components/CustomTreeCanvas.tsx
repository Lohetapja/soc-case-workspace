import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import {
  CANVAS_NODE_HEIGHT,
  CANVAS_NODE_WIDTH,
  CUSTOM_NODE_TYPE_LABELS,
  layoutCustomTree,
  outcomeTone,
  snapToGrid,
  type CustomDecisionBranch,
  type CustomDecisionTree,
} from '../data/customTrees'

/**
 * Visual canvas for a decision tree: a top-to-bottom layered layout of colored
 * node cards with SVG connectors and branch labels. Pure React + CSS, no graph
 * library, nothing executed.
 *
 * Two modes:
 * - editable (default): click to select, and in unlocked mode drag nodes with
 *   snap-to-grid (positions saved back to the tree via onMoveNode).
 * - read-only (`readOnly`): the shared renderer for seeded defensive trees.
 */

const PAD = 40

function nodeModifier(node: { type: string; title: string }): string {
  if (node.type === 'outcome') return `ctree-node--outcome-${outcomeTone(node.title)}`
  return `ctree-node--${node.type}`
}

export interface CustomTreeCanvasProps {
  tree: CustomDecisionTree
  selectedNodeId?: string | null
  onSelectNode?: (id: string) => void
  onAddNode?: () => void
  onAddBranch?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
  /** Persist a dragged node position (already snapped to grid). */
  onMoveNode?: (id: string, x: number, y: number) => void
  /** Clear all manual positions and restore the deterministic auto-layout. */
  onAutoLayout?: () => void
  /** Read-only render for seeded defensive trees: no editing, no drag. */
  readOnly?: boolean
}

interface DragState {
  id: string
  x: number
  y: number
}

export function CustomTreeCanvas({
  tree,
  selectedNodeId = null,
  onSelectNode,
  onAddNode,
  onAddBranch,
  onDuplicate,
  onDelete,
  onMoveNode,
  onAutoLayout,
  readOnly = false,
}: CustomTreeCanvasProps) {
  const layout = useMemo(() => layoutCustomTree(tree), [tree])
  const scrollRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [locked, setLocked] = useState(true)
  const [drag, setDrag] = useState<DragState | null>(null)
  const dragRef = useRef<{ id: string; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null)
  const suppressClickRef = useRef(false)

  const canDrag = !readOnly && !locked && Boolean(onMoveNode)

  const innerWidth = layout.width + PAD * 2
  const innerHeight = layout.height + PAD * 2

  const clamp = (value: number) => Number(Math.min(1.5, Math.max(0.4, value)).toFixed(2))

  const fit = () => {
    const el = scrollRef.current
    if (!el) return
    const raw = (el.clientWidth - PAD) / innerWidth
    setZoom(raw >= 1 ? 1 : Number(Math.max(0.5, raw).toFixed(2)))
  }

  const recenter = () => {
    const el = scrollRef.current
    if (!el) return
    el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2)
    el.scrollTop = 0
  }

  // On open / tree change: fit if the tree overflows, then frame it centered.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (innerWidth > el.clientWidth) fit()
    requestAnimationFrame(recenter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree.id])

  const posOf = (id: string, baseX: number, baseY: number) =>
    drag && drag.id === id ? { x: drag.x, y: drag.y } : { x: baseX, y: baseY }

  function handlePointerDown(event: ReactPointerEvent<HTMLButtonElement>, id: string, baseX: number, baseY: number) {
    if (!canDrag) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { id, sx: event.clientX, sy: event.clientY, ox: baseX, oy: baseY, moved: false }
    setDrag({ id, x: baseX, y: baseY })
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const d = dragRef.current
    if (!d) return
    const dx = (event.clientX - d.sx) / zoom
    const dy = (event.clientY - d.sy) / zoom
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) d.moved = true
    setDrag({ id: d.id, x: Math.max(0, d.ox + dx), y: Math.max(0, d.oy + dy) })
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLButtonElement>, id: string) {
    const d = dragRef.current
    dragRef.current = null
    setDrag(null)
    if (d && d.moved && onMoveNode) {
      const nx = snapToGrid(Math.max(0, d.ox + (event.clientX - d.sx) / zoom))
      const ny = snapToGrid(Math.max(0, d.oy + (event.clientY - d.sy) / zoom))
      onMoveNode(id, nx, ny)
      suppressClickRef.current = true
    }
  }

  function handleClick(id: string) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (!readOnly && onSelectNode) onSelectNode(id)
  }

  const selfBranchesByNode = useMemo(() => {
    const map = new Map<string, CustomDecisionBranch[]>()
    for (const edge of layout.edges) {
      if (!edge.selfLoop) continue
      map.set(edge.branch.fromNodeId, [...(map.get(edge.branch.fromNodeId) ?? []), edge.branch])
    }
    return map
  }, [layout.edges])

  const connectors = layout.edges.filter((edge) => !edge.selfLoop)

  return (
    <div className={`ctree-canvas${readOnly ? ' ctree-canvas--readonly' : ''}`}>
      <div className="ctree-canvas__toolbar">
        {!readOnly && (
          <div className="ctree-canvas__tools">
            {onAddNode && <button type="button" className="btn btn--sm" onClick={onAddNode}>+ Node</button>}
            {onAddBranch && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={onAddBranch} disabled={!selectedNodeId}>
                + Branch
              </button>
            )}
            {(onDuplicate || onDelete) && <span className="ctree-canvas__divider" aria-hidden="true" />}
            {onDuplicate && <button type="button" className="btn btn--secondary btn--sm" onClick={onDuplicate}>Duplicate</button>}
            {onDelete && <button type="button" className="btn btn--danger btn--sm" onClick={onDelete}>Delete</button>}
            {onMoveNode && (
              <>
                <span className="ctree-canvas__divider" aria-hidden="true" />
                <button
                  type="button"
                  className={`btn btn--sm ${locked ? 'btn--secondary' : 'ctree-canvas__unlocked'}`}
                  onClick={() => setLocked((value) => !value)}
                  aria-pressed={!locked}
                  title={locked ? 'Unlock to drag nodes' : 'Lock the layout'}
                >
                  {locked ? '🔒 Locked' : '🔓 Unlocked'}
                </button>
                {onAutoLayout && (
                  <button type="button" className="btn btn--secondary btn--sm" onClick={onAutoLayout} title="Restore the automatic arrangement">
                    Auto-layout
                  </button>
                )}
              </>
            )}
          </div>
        )}
        <div className="ctree-canvas__zoom" role="group" aria-label="Canvas zoom">
          <span className="ctree-canvas__count">
            {tree.nodes.length} {tree.nodes.length === 1 ? 'node' : 'nodes'}, {connectors.length}{' '}
            {connectors.length === 1 ? 'link' : 'links'}
          </span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setZoom((z) => clamp(z - 0.1))} aria-label="Zoom out">−</button>
          <span className="ctree-canvas__zoom-value">{Math.round(zoom * 100)}%</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setZoom((z) => clamp(z + 0.1))} aria-label="Zoom in">+</button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={fit}>Fit</button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={recenter}>Re-center</button>
        </div>
      </div>

      {!readOnly && !locked && (
        <p className="ctree-canvas__hint">Drag nodes to reposition them. They snap to the grid and save automatically.</p>
      )}

      <div className="ctree-canvas__viewport" ref={scrollRef}>
        <div className="ctree-canvas__inner" style={{ width: innerWidth * zoom, height: innerHeight * zoom }}>
          <div className="ctree-canvas__scale" style={{ width: innerWidth, height: innerHeight, transform: `scale(${zoom})` }}>
            <svg className="ctree-canvas__wires" width={innerWidth} height={innerHeight} aria-hidden="true">
              <defs>
                <marker id="ctree-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" className="ctree-canvas__arrowhead" />
                </marker>
              </defs>
              {connectors.map((edge) => {
                const from = posOf(edge.branch.fromNodeId, edge.from.x, edge.from.y)
                const to = posOf(edge.branch.toNodeId, edge.to.x, edge.to.y)
                const sx = from.x + CANVAS_NODE_WIDTH / 2 + PAD
                const sy = from.y + CANVAS_NODE_HEIGHT + PAD
                const ex = to.x + CANVAS_NODE_WIDTH / 2 + PAD
                const ey = to.y + PAD
                const dy = Math.max(24, (ey - sy) / 2)
                return (
                  <path
                    key={edge.branch.id}
                    className="ctree-canvas__wire"
                    d={`M ${sx} ${sy} C ${sx} ${sy + dy}, ${ex} ${ey - dy}, ${ex} ${ey}`}
                    markerEnd="url(#ctree-arrow)"
                  />
                )
              })}
            </svg>

            {connectors.map((edge) => {
              if (!edge.branch.label) return null
              const from = posOf(edge.branch.fromNodeId, edge.from.x, edge.from.y)
              const to = posOf(edge.branch.toNodeId, edge.to.x, edge.to.y)
              const sx = from.x + CANVAS_NODE_WIDTH / 2 + PAD
              const sy = from.y + CANVAS_NODE_HEIGHT + PAD
              const ex = to.x + CANVAS_NODE_WIDTH / 2 + PAD
              const ey = to.y + PAD
              return (
                <span key={`label-${edge.branch.id}`} className="ctree-canvas__wire-label" style={{ left: (sx + ex) / 2, top: (sy + ey) / 2 }}>
                  {edge.branch.label}
                </span>
              )
            })}

            {layout.nodes.map(({ node, x, y }) => {
              const pos = posOf(node.id, x, y)
              const selfBranches = selfBranchesByNode.get(node.id) ?? []
              const isDragging = drag?.id === node.id
              return (
                <button
                  type="button"
                  key={node.id}
                  className={`ctree-node ${nodeModifier(node)}${selectedNodeId === node.id ? ' ctree-node--selected' : ''}${canDrag ? ' ctree-node--draggable' : ''}${isDragging ? ' ctree-node--dragging' : ''}${readOnly ? ' ctree-node--static' : ''}`}
                  style={{ left: pos.x + PAD, top: pos.y + PAD, width: CANVAS_NODE_WIDTH, height: CANVAS_NODE_HEIGHT }}
                  onPointerDown={(event) => handlePointerDown(event, node.id, x, y)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(event) => handlePointerUp(event, node.id)}
                  onClick={() => handleClick(node.id)}
                  aria-pressed={selectedNodeId === node.id}
                  tabIndex={readOnly ? -1 : 0}
                >
                  <span className="ctree-node__head">
                    <span className="ctree-node__dot" aria-hidden="true" />
                    <span className="ctree-node__type">{CUSTOM_NODE_TYPE_LABELS[node.type]}</span>
                  </span>
                  <span className="ctree-node__title">{node.title || 'Untitled'}</span>
                  {node.summary && <span className="ctree-node__summary">{node.summary}</span>}
                  {selfBranches.length > 0 && (
                    <span className="ctree-node__branches">
                      {selfBranches.slice(0, 3).map((branch) => (
                        <span key={branch.id} className="ctree-node__branch-chip">{branch.label}</span>
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
