import { AboutPanel } from '../components/AboutPanel'
import { navItems } from '../data/navigation'
import type { SectionId } from '../types'

interface OverviewPageProps {
  onNavigate: (id: SectionId) => void
  /** Opens a specific case in the Cases workspace (used for reviewer shortcuts). */
  onOpenCase?: (id: string) => void
}

/** Landing view: product framing plus quick links into each section. */
export function OverviewPage({ onNavigate, onOpenCase }: OverviewPageProps) {
  const sections = navItems.filter((item) => item.id !== 'overview')

  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">Turn an alert into a defensible SOC case</h1>
        <p className="page__subtitle">
          A local-first workspace for organizing selected or sanitized evidence into a
          timeline, analyst decisions, findings, ATT&amp;CK rationale, closure reasoning, and
          a portable Markdown report.
        </p>
      </header>

      <AboutPanel />

      <section className="card demo-walkthrough">
        <h2 className="demo-walkthrough__title">Recommended reviewer path (~60 seconds)</h2>
        <p className="detail-text">
          For recruiters and security reviewers: no setup, account, backend, or case creation
          required — the sample cases are already loaded.
        </p>
        <ol className="demo-walkthrough__steps">
          <li>Open Sample Cases and open “Phishing to PowerShell Execution”.</li>
          <li>Review the Evidence and Log Source Coverage.</li>
          <li>Open the Query Workbook (KQL / SPL / Elastic examples with false positives).</li>
          <li>Review the Timeline and Findings.</li>
          <li>Check the MITRE / NIST / CIS / ISO framework mapping.</li>
          <li>Read the Business Summary and Remediation with verification.</li>
          <li>Open the read-only viewer for the clean review format.</li>
          <li>Export the Markdown or HTML report.</li>
        </ol>
        <p className="overview-hint">
          For vulnerability management, open “Internet-Facing Critical Vulnerability”.
        </p>
        <div className="form__actions">
          <button type="button" className="btn" onClick={() => onNavigate('samples')}>
            Open Sample Cases
          </button>
          {onOpenCase && (
            <>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => onOpenCase('case-ps-outlook')}
              >
                Open the phishing case →
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => onOpenCase('case-internet-vuln')}
              >
                Open the vulnerability case →
              </button>
            </>
          )}
        </div>
      </section>

      <section className="card">
        <h2 className="about__title">What this project demonstrates</h2>
        <ul>
          <li>Investigation structure — alert intake through defensible report</li>
          <li>Evidence handling and log-source awareness (what each source can prove)</li>
          <li>KQL / Splunk SPL / Elastic query documentation with false positives</li>
          <li>Timeline building and analyst decision journaling</li>
          <li>MITRE ATT&amp;CK plus NIST CSF / CIS / ISO 27001 mapping with rationale</li>
          <li>Vulnerability tracking and remediation verification</li>
          <li>
            Decision Atlas — reusable decision paths for common scenarios such as suspicious
            PowerShell, phishing, and password spraying
          </li>
          <li>Business / stakeholder summaries and report writing</li>
          <li>Local-first safety boundaries — no backend, no live integrations, synthetic data only</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="about__title">Why local-first matters</h2>
        <p className="overview-hint">
          This project intentionally avoids live SIEM, EDR, XDR, SOAR, ticketing, upload,
          and cloud-sync integrations. Keeping the workflow in the browser reduces attack
          surface and makes it safe for synthetic demos, sanitized notes, labs, mentoring,
          portfolio review, and local practice.
        </p>
      </section>

      <section className="card">
        <h2 className="about__title">Workspace sections</h2>
        <p className="overview-hint">
          Work inside a case to build the investigation, or use these workspace-level views to
          review related records across all cases.
        </p>
        <div className="section-grid">
          {sections.map((item) => (
            <button
              key={item.id}
              type="button"
              className="section-card"
              onClick={() => onNavigate(item.id)}
            >
              <div className="section-card__title">{item.label}</div>
              <div className="section-card__desc">{item.description}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
