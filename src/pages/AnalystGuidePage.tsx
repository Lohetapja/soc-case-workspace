const guideCards = [
  {
    title: 'How to structure a SOC case',
    body:
      'Start with the alert, affected subject, severity, owner, and short summary. Then connect evidence, timeline, decisions, findings, ATT&CK mapping, closure, and report output.',
  },
  {
    title: 'How to write evidence notes',
    body:
      'Keep evidence factual: what was observed, where it came from, when it was observed, and why it matters. Save conclusions for Findings.',
  },
  {
    title: 'How to build a timeline',
    body:
      'Use the timeline to explain sequence. Include detection, suspected activity, analyst actions, containment, and closure checkpoints.',
  },
  {
    title: 'How to use the Decision Journal',
    body:
      'Record the questions you asked, the answer or decision, and the rationale. Leave unresolved questions visible instead of hiding uncertainty.',
  },
  {
    title: 'How to write findings',
    body:
      'A finding is a conclusion backed by evidence. Link supporting artifacts, set confidence, and explain what the observations mean.',
  },
  {
    title: 'How to map MITRE ATT&CK with rationale',
    body:
      'Map behavior you can explain. Include technique ID, tactic, confidence, and a rationale tied to evidence or a finding.',
  },
  {
    title: 'Why log sources matter',
    body:
      'Evidence comes from somewhere. Recording which log sources you used, and what each can and cannot prove, shows you understand coverage, blind spots, and retention limits, not just the alerts you were handed.',
  },
  {
    title: 'Why query examples matter',
    body:
      'Documenting the KQL / Splunk SPL / Elastic queries you would run shows how you investigate and validate, not just what you concluded. Explain what each query looks for and what a match means.',
  },
  {
    title: 'Why false positives matter',
    body:
      'A query or alert that fires is not a finding. Always note the benign explanations (VPN, travel, automation, stale credentials) that could produce the same signal, and how you ruled them out.',
  },
  {
    title: 'Why framework mapping should include rationale',
    body:
      'Companies often think in NIST CSF, CIS Controls, and ISO 27001 as well as MITRE ATT&CK. Tag mappings with a short reason so the control context is defensible, not just a label.',
  },
  {
    title: 'Why business summaries matter',
    body:
      'Translate the technical finding into plain language a manager or stakeholder can act on. "Outlook launched an encoded PowerShell command" becomes "a phishing email may have triggered suspicious code, review before closure."',
  },
  {
    title: 'Why remediation needs verification',
    body:
      'A recommendation is not done until it is verified. For each action, note the owner, status, and how you would confirm it actually worked. That is what turns analysis into improvement.',
  },
  {
    title: 'How to use Decision Atlas',
    body:
      'Decision Atlas shows reusable reasoning paths. Start with a scenario, review the evidence checklist, follow the decision questions, compare possible outcomes, note false positives, then document the result in the case. It is a thinking aid, not an automated decision engine.',
  },
  {
    title: 'How to use this as a portfolio case',
    body:
      'Choose a case type, document synthetic evidence, explain the queries you would run (with false positives), map findings to MITRE and NIST/CIS/ISO, write a plain-language business summary, add remediation with verification, then export the Markdown or HTML report and screenshot the read-only view.',
  },
  {
    title: 'How vulnerability management works',
    body:
      'Track each vulnerability with an asset, severity, and exposure. Internet-facing versus internal changes the real risk a lot, so severity and business risk are not the same thing. Explain the business impact, assign an owner, set a status, and record verification (a re-scan or test that confirms the fix). Use "Accepted risk" (a deliberate business decision) and "False positive" (not actually vulnerable) on purpose, each with a reason.',
  },
  {
    title: 'How to write closure rationale',
    body:
      'Closure should state the classification, supporting evidence, remaining uncertainty, impact, and recommended next action.',
  },
  {
    title: 'How to use this for labs ethically',
    body:
      'Use lab mode for sanctioned training and personal learning. Do not publish restricted answers, copyrighted material, or spoiler-sensitive content without permission.',
  },
  {
    title: 'Why local-first matters',
    body:
      'The app stores data in your browser and avoids live integrations. That keeps the demo simple, offline-friendly, and lower risk for synthetic or sanitized practice data.',
  },
  {
    title: 'What this tool is not',
    body:
      'It is not a SIEM, EDR, SOAR, ticketing system, live connector, or production incident platform. It is a human-led case structuring and reporting workspace.',
  },
]

export function AnalystGuidePage() {
  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Analyst Guide</h1>
        <p className="page__subtitle">
          Short local guidance for turning messy alerts into evidence-backed SOC case writeups.
        </p>
      </header>

      <section className="card guide-intro">
        <h2 className="guide-intro__title">Use this as a checklist, not a script.</h2>
        <p className="detail-text">
          SOC Case Workspace is designed for synthetic, sanitized, or training data. It
          helps structure analyst reasoning; it does not replace analyst judgment.
        </p>
      </section>

      <div className="guide-grid">
        {guideCards.map((card) => (
          <article key={card.title} className="card guide-card">
            <h2 className="guide-card__title">{card.title}</h2>
            <p className="guide-card__body">{card.body}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
