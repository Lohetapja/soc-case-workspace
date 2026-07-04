import type { AtlasVisualNode, AtlasVisualTree } from '../data/decisionAtlas'

/**
 * Visual decision path for a defensive decision tree: a vertical main path
 * (start → evidence → questions with branch cards → outcomes → confidence
 * reminder). Pure React + CSS — no graph library, no editing, static data only.
 * Branch semantics are conveyed by text labels, never color alone.
 */

function Connector() {
  return (
    <div className="dtree__connector" aria-hidden="true">
      <span className="dtree__connector-line" />
      <span className="dtree__connector-arrow">▼</span>
    </div>
  )
}

function QuestionNode({ node, index }: { node: AtlasVisualNode; index: number }) {
  return (
    <div className="dtree__node">
      <div className="dtree__card dtree__card--question">
        <span className="dtree__tag dtree__tag--decision">Decision {index}</span>
        <h3 className="dtree__title">{node.title}</h3>
        {node.description && <p className="dtree__text">{node.description}</p>}
        {(node.evidenceToCheck ?? []).length > 0 && (
          <p className="dtree__meta">Evidence to check: {node.evidenceToCheck!.join(' · ')}</p>
        )}
      </div>
      {(node.branches ?? []).length > 0 && (
        <ul className="dtree__branches">
          {node.branches!.map((branch) => (
            <li key={branch.label} className="dtree__branch">
              <span className="dtree__branch-label">{branch.label}</span>
              <span className="dtree__branch-meaning">{branch.meaning}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface DecisionTreeVisualProps {
  tree: AtlasVisualTree
}

export function DecisionTreeVisual({ tree }: DecisionTreeVisualProps) {
  const questions = tree.nodes.filter((node) => node.type === 'question' || node.type === 'check')
  const outcomes = tree.nodes.filter((node) => node.type === 'outcome' || node.type === 'action')

  return (
    <div className="dtree">
      <div className="dtree__card dtree__card--start">
        <span className="dtree__tag dtree__tag--start">Start</span>
        <h3 className="dtree__title">{tree.start.label}</h3>
        <p className="dtree__text">{tree.start.summary}</p>
      </div>

      <Connector />

      <div className="dtree__card dtree__card--evidence">
        <span className="dtree__tag dtree__tag--evidence">Evidence</span>
        <h3 className="dtree__title">{tree.evidence.title}</h3>
        <ul className="dtree__evidence-list">
          {tree.evidence.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {questions.map((node, index) => (
        <div key={node.id} className="dtree__step">
          <Connector />
          <QuestionNode node={node} index={index + 1} />
        </div>
      ))}

      {outcomes.length > 0 && (
        <>
          <Connector />
          <div className="dtree__outcomes-wrap">
            <span className="dtree__tag dtree__tag--outcome">Outcomes</span>
            <ul className="dtree__outcomes">
              {outcomes.map((node) => (
                <li key={node.id} className="dtree__card dtree__card--outcome">
                  <h3 className="dtree__title">{node.title}</h3>
                  {node.description && <p className="dtree__text">{node.description}</p>}
                  {node.nextAction && <p className="dtree__meta">Next action: {node.nextAction}</p>}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tree.defaultPathNote && <p className="dtree__meta">{tree.defaultPathNote}</p>}

      <div className="dtree__card dtree__card--confidence">
        <span className="dtree__tag dtree__tag--confidence">Confidence</span>
        <p className="dtree__text">{tree.confidenceReminder}</p>
      </div>
    </div>
  )
}
