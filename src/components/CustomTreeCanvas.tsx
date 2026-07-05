import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  CANVAS_NODE_HEIGHT,
  CANVAS_NODE_WIDTH,
  CUSTOM_NODE_TYPE_LABELS,
  layoutCustomTree,
  outcomeTone,
  type CustomDecisionBranch,
  type CustomDecisionTree,
} from '../data/customTrees'

/**
 * Visual, read-and-select canvas for a custom decision tree. Renders a
 * top-to-bottom layered layout: colored node cards with SVG connectors and
 * branch labels. Pure presentation over the tree data (no graph library, no
 * drag/drop, nothing executed). Clicking a node selects it for the inspector.
 */

const PAD = 32
const ZOOM_MIN = 0.5
const ZOOM_MAX = 1.5
/** Fit never shrinks below this, so trees stay readable rather than tiny. */
const FIT_FLOOR = 0.7

function nodeModifier(node: { type: string; title: string }): string {
  if (node.type === 'outcome') return `ctree-node--outcome-${outcomeTone(node.title)}`
  return `ctree-node--${node.type}`
}

export interface CustomTreeCanvasProps {
  tree: CustomDecisionTree
  selectedNodeId: string | null
  onSelectNode: (id: string) => void
  onAddNode?: () => void
  onAddBranch?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
}

export function CustomTreeCanvas({
  tree,
  selectedNodeId,
  onSelectNode,
  onAddNode,
  onAddBranch,
  onDuplicate,
  onDelete,
}: CustomTreeCanvasProps) {
  const layout = useMemo(() => layoutCustomTree(tree), [tree])
  const scrollRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)

  const innerWidth = layout.width + PAD * 2
  const innerHeight = layout.height + PAD * 2

  const clamp = (value: number) => Number(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value)).toFixed(2))

  /**
   * Fit prioritizes readability: small trees stay at 100%, and larger trees only
   * shrink to fit the width, never below FIT_FLOOR (they scroll instead of
   * becoming an unreadable miniature).
   */
  const fit = () => {
    const el = scrollRef.current
    if (!el) return
    const available = el.clientWidth - PAD
    const raw = available / innerWidth
    setZoom(raw >= 1 ? 1 : Number(Math.max(FIT_FLOOR, raw).toFixed(2)))
  }

  // On first mount, fit only if the tree overflows; otherwise keep 100%.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && innerWidth > el.clientWidth) fit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree.id])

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
    <div className="ctree-canvas">
      <div className="ctree-canvas__toolbar">
        <div className="ctree-canvas__tools">
          {onAddNode && (
            <button type="button" className="btn btn--sm" onClick={onAddNode}>+ Node</button>
          )}
          {onAddBranch && (
            <button type="button" className="btn btn--secondary btn--sm" onClick={onAddBranch} disabled={!selectedNodeId}>
              + Branch
            </button>
          )}
          {(onDuplicate || onDelete) && <span className="ctree-canvas__divider" aria-hidden="true" />}
          {onDuplicate && (
            <button type="button" className="btn btn--secondary btn--sm" onClick={onDuplicate}>Duplicate</button>
          )}
          {onDelete && (
            <button type="button" className="btn btn--danger btn--sm" onClick={onDelete}>Delete</button>
          )}
        </div>
        <div className="ctree-canvas__zoom" role="group" aria-label="Canvas zoom">
          <span className="ctree-canvas__count">
            {tree.nodes.length} {tree.nodes.length === 1 ? 'node' : 'nodes'}, {connectors.length}{' '}
            {connectors.length === 1 ? 'link' : 'links'}
          </span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setZoom((z) => clamp(z - 0.1))} aria-label="Zoom out">
            −
          </button>
          <span className="ctree-canvas__zoom-value">{Math.round(zoom * 100)}%</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => setZoom((z) => clamp(z + 0.1))} aria-label="Zoom in">
            +
          </button>
          <button type="button" className="btn btn--secondary btn--sm" onClick={fit}>Fit</button>
        </div>
      </div>

      <div className="ctree-canvas__viewport" ref={scrollRef}>
        <div
          className="ctree-canvas__inner"
          style={{ width: innerWidth * zoom, height: innerHeight * zoom }}
        >
          <div
            className="ctree-canvas__scale"
            style={{ width: innerWidth, height: innerHeight, transform: `scale(${zoom})` }}
          >
            <svg className="ctree-canvas__wires" width={innerWidth} height={innerHeight} aria-hidden="true">
              <defs>
                <marker id="ctree-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" className="ctree-canvas__arrowhead" />
                </marker>
              </defs>
              {connectors.map((edge) => {
                const sx = edge.from.x + CANVAS_NODE_WIDTH / 2 + PAD
                const sy = edge.from.y + CANVAS_NODE_HEIGHT + PAD
                const ex = edge.to.x + CANVAS_NODE_WIDTH / 2 + PAD
                const ey = edge.to.y + PAD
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
              const sx = edge.from.x + CANVAS_NODE_WIDTH / 2 + PAD
              const sy = edge.from.y + CANVAS_NODE_HEIGHT + PAD
              const ex = edge.to.x + CANVAS_NODE_WIDTH / 2 + PAD
              const ey = edge.to.y + PAD
              if (!edge.branch.label) return null
              return (
                <span
                  key={`label-${edge.branch.id}`}
                  className="ctree-canvas__wire-label"
                  style={{ left: (sx + ex) / 2, top: (sy + ey) / 2 }}
                >
                  {edge.branch.label}
                </span>
              )
            })}

            {layout.nodes.map(({ node, x, y }) => {
              const selfBranches = selfBranchesByNode.get(node.id) ?? []
              return (
                <button
                  type="button"
                  key={node.id}
                  className={`ctree-node ${nodeModifier(node)}${selectedNodeId === node.id ? ' ctree-node--selected' : ''}`}
                  style={{ left: x + PAD, top: y + PAD, width: CANVAS_NODE_WIDTH, height: CANVAS_NODE_HEIGHT }}
                  onClick={() => onSelectNode(node.id)}
                  aria-pressed={selectedNodeId === node.id}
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
