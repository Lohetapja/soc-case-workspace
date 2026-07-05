# SOC Case Workspace

> Turn messy alerts into structured SOC cases.

**SOC Case Workspace** is a local-first, browser-based cybersecurity portfolio
workbench. It turns synthetic or sanitized alert details into structured SOC
cases with evidence, a timeline, analyst reasoning, MITRE ATT&CK and framework
mapping, remediation, and report export. It models how a SOC analyst works a case
from alert intake to an evidence-backed, reviewable report.

This is a learning, training, and portfolio project, not a production tool. It
runs entirely in your browser, uses only synthetic data, and makes no live
connections. Start with the **[live demo](https://lohetapja.github.io/SOC-Case-Workspace/)**
and the reviewer path below.

## Live demo

**[Open SOC Case Workspace](https://lohetapja.github.io/SOC-Case-Workspace/)**

The app is deployed on **GitHub Pages** and runs entirely in the browser. It has
no backend, no account system, no database, no telemetry, and no external
investigation APIs. Workspace data is stored locally in browser `localStorage`.

All bundled cases, entities, evidence, indicators, hostnames, identities, and
incident narratives are **synthetic** and for learning / portfolio demonstration
only.

## What this project is

- A portfolio-friendly SOC investigation workspace for practising structured
  case analysis from alert intake to report export.
- A local-first React + TypeScript app focused on analyst workflow, not backend
  infrastructure.
- A demonstration of how evidence, timelines, decisions, findings, mappings,
  closure rationale, and report output can stay connected inside one case.
- A safe educational tool using only synthetic data.

## Who this helps

- **Junior analysts** practising how to move from alert notes to evidence-backed
  findings.
- **Senior analysts and mentors** reviewing whether a case has enough support to
  close or report.
- **Hiring managers and portfolio reviewers** looking for clear SOC / Blue Team
  reasoning, not just UI polish.
- **Lab learners** structuring sanitized BTLO / TryHackMe / CyberDefenders /
  LetsDefend-style investigations without publishing restricted answers.
- **Non-technical reviewers** who need a clean read-only case summary and
  Markdown report.

## Why local-first matters

SOC Case Workspace intentionally avoids direct SIEM, EDR, XDR, SOAR, ticketing,
cloud-sync, upload, OAuth, API-key, and automated-response integrations. The
project is about analyst reasoning and case structure, so the safer default is a
browser-only workflow with localStorage persistence.

This keeps the demo lower risk, easy to run, and suitable for synthetic data,
sanitized notes, labs, mentoring, portfolio review, and local practice.

## What this project demonstrates

- Structured SOC investigation workflow, from alert intake to a defensible report.
- Evidence handling and log-source awareness (what each source can and cannot prove).
- Timeline building to reconstruct the order of activity.
- Analyst decision journaling for questions, assumptions, and rationale.
- KQL / Splunk SPL / Elastic-style query documentation.
- False-positive reasoning and how benign explanations were ruled out.
- MITRE ATT&CK mapping plus NIST CSF / CIS Controls / ISO 27001 awareness.
- Vulnerability tracking and remediation verification.
- Business and stakeholder summary writing.
- Local-first security boundaries with synthetic data only.
- Report handoff via Markdown and a static read-only HTML export.

## Job-market aligned analyst skills demonstrated

The workbench is structured to reflect what SOC / security operations, detection,
junior IR / DFIR, and technical security roles commonly ask for. In a single case
you can show:

- **Investigation structure** — alert intake through to a defensible report.
- **Evidence handling** — concrete artifacts with analyst notes, not loose text.
- **Local query documentation** — KQL / Splunk SPL / Elastic examples with what
  they look for, expected true positives, and false positives.
- **Log-source awareness** — which data sources back the case and what each can or
  cannot prove (endpoint, Entra ID sign-in, firewall, proxy/DNS, cloud audit…).
- **Timeline building** — reconstructing the order of activity.
- **Finding and risk explanation** — conclusions traced back to evidence.
- **Framework mapping** — MITRE ATT&CK plus NIST CSF / CIS Controls / ISO 27001
  context, each with a short rationale.
- **Business-readable summaries** — translating technical findings for
  non-technical stakeholders.
- **Remediation planning** — recommendations with priority and next actions.
- **Vulnerability tracking and remediation verification** — scanner-style items with
  severity, exposure, ownership, status, and verification notes.
- **Report writing** — a clean Markdown report and a static read-only HTML export.
- **Local-first safety boundaries** — no backend, accounts, cloud sync, or live
  integrations; synthetic data only.

This is a learning and portfolio workbench. It is **not production-ready**, does
not replace real SOC tooling, and makes no live connections.

## Deliberately out of scope

The following are intentionally left out:

- No backend.
- No login or user accounts.
- No OAuth.
- No cloud sync.
- No live SIEM / EDR / SOAR integrations.
- No real log ingestion.
- No automated response actions.
- No AI auto-investigation.
- No offensive playbooks.
- No production or real incident data.

This is on purpose. The project demonstrates analyst reasoning and safe local
training, not production tooling. All analysis stays human-authored, and the app
makes no live connections.

## Recommended reviewer path (~60 seconds)

A focused walkthrough for a recruiter, hiring manager, or security reviewer:

1. Open **Sample Cases** and open **“Phishing to PowerShell Execution”**.
2. Review the **Evidence** and **Log Source Coverage** (what each source proves).
3. Open the **Query Workbook** — KQL / Splunk SPL / Elastic examples with
   expected true positives and false positives.
4. Review the **Timeline** and **Findings**.
5. Check the **MITRE / NIST / CIS / ISO framework mapping** with rationale.
6. Read the **Business Summary** and **Remediation** with verification steps.
7. Open the **read-only viewer** for a clean case review format.
8. Export the **Markdown or HTML report**.

For vulnerability management, open **“Internet-Facing Critical Vulnerability”**.
The **Skills Matrix** on the Sample Cases page shows how each skill maps to the
app and to analyst roles.

Tip: the app is local-first. You can freely edit a sample case and use
**Settings → Reset demo data** to return to a clean synthetic workspace.

## Visual walkthrough

A guided tour of how SOC Case Workspace makes investigation structure visible.
All screenshots use synthetic data.

### 1. Overview and reviewer path

![SOC Case Workspace overview and reviewer path.](assets/screenshots/overview.jpg)

The starting point. It explains what the app is and offers a short reviewer path
so a recruiter or analyst can explore a full case in about a minute.

### 2. Sample case library

![Synthetic sample-case library.](assets/screenshots/sample-cases.jpg)

The app ships with fully populated synthetic cases across common scenarios
(phishing to PowerShell, impossible travel, malware/EDR, and more), each with a
skills matrix mapping it to analyst roles.

### 3. Case workspace

![Local case list and workspace.](assets/screenshots/cases.jpg)

Cases are stored locally in the browser and can be opened for investigation. You
can edit any sample case or create your own, and reset to clean demo data at any
time.

### 4. Evidence handling

![Evidence tracking tied back to the case.](assets/screenshots/evidence.jpg)

Evidence is recorded as concrete, factual artifacts and observations, each linked
back to the case rather than kept as loose notes.

### 5. Timeline and analyst reasoning

![Timeline of activity.](assets/screenshots/timeline.jpg)

![Decision journal of analyst questions and rationale.](assets/screenshots/decision-journal.jpg)

The project deliberately separates the sequence of events (Timeline) from analyst
questions, uncertainty, and rationale (Decision Journal), so the reasoning behind
a conclusion stays visible.

### 6. ATT&CK and framework rationale

![MITRE ATT&CK mapping with rationale.](assets/screenshots/mitre-attack-mapping.jpg)

Mappings are analyst-authored against a curated educational ATT&CK subset. Each is
meant to be tied to evidence with a short rationale and a confidence level, not
just a technique label.

### 7. Investigation visuals

![Artifact Map showing relationships and gaps.](assets/screenshots/artifact-map.jpg)

The Artifact Map helps a reviewer see how entities and evidence relate, and where
the investigation still has gaps.

### 8. Report output

![Markdown report export.](assets/screenshots/reports.jpg)

A structured case exports to a clean Markdown report, with a static read-only HTML
export for sharing a case summary.

### 9. Decision Atlas

![Decision Atlas reusable reasoning library.](assets/screenshots/decision-atlas.jpg)

Decision Atlas is a reusable reasoning aid, not automation: defensive decision
paths, an artifact reference, and analyst checklists that link back to the sample
cases.

### 10. Custom / Lab Trees visual editor

![Custom / Lab Trees visual canvas editor.](assets/screenshots/custom-tree-editor.jpg)

A local-only visual canvas for user-authored reasoning templates. Trees render
top-to-bottom with colored nodes and connectors, and stay in browser storage
unless you export them.

### 11. Local-first settings and data controls

![Local-first settings and data controls.](assets/screenshots/settings.jpg)

Everything lives in browser `localStorage`. Settings cover JSON import/export,
appearance, and demo-data reset, reinforcing the synthetic-data, local-first
safety boundaries.

## Key features

- Structured case intake with editable metadata, affected entities, and case
  templates.
- Synthetic sample-case library and investigation checklists for common learning
  scenarios such as phishing-to-PowerShell execution, impossible travel,
  malware / EDR alerts, suspicious admin activity, and cloud data
  sharing / exfiltration.
- Editable evidence, chronological timeline events, analyst questions, findings,
  recommendations, and analyst-authored MITRE mappings.
- Evidence and timeline references that show what supports each conclusion.
- Case Quality Review with pass, warning, and missing checks for investigation
  readiness.
- Guided Analyst Mode with static local tips for evidence, timelines, decisions,
  findings, ATT&CK mapping, closure, and reports.
- Optional lab / training mode metadata and a short local Analyst Guide for
  ethical practice investigations.
- Artifact Map and Case Graph views for exploring relationships and
  investigation flow.
- Decision Atlas: defensive decision trees, an Artifact Atlas reference,
  playbook checklists, and a local-only visual editor for Custom / Lab Trees.
- Workspace-level Evidence, Timeline, Decision Journal, and MITRE views across
  all cases.
- Optional human-reviewed Agent Contributions for pasted external analysis;
  agent output remains separate from evidence.
- Read-only case viewer for clean review.
- Live Markdown report preview with copy and `.md` download.
- JSON backup/import, documented import schema, and demo-data reset controls.
- Responsive layout with a mobile navigation drawer.
- Browser `localStorage` persistence with no accounts or server.

## Sample case pack

The bundled sample cases are fully synthetic and form an industry-aligned case
pack — each targets a different analyst skill area:

- **Phishing to PowerShell Execution** — SOC triage, email-to-endpoint
  investigation, KQL/SPL/Elastic examples, MITRE mapping, report writing.
- **Impossible Travel / Suspicious Login** — identity security, Entra ID sign-in
  analysis, MFA / Conditional Access thinking, false-positive analysis.
- **Malware / EDR Alert** — endpoint investigation, process/file evidence, hash
  scoping, containment and reimage decision-making.
- **Suspicious Admin Activity** — privileged activity review, audit logs, change
  approval, access control, risk explanation.
- **Data Exfiltration / Cloud Sharing** — cloud security basics, cloud audit
  logs, data exposure, business impact, remediation planning.
- **Internet-Facing Critical Vulnerability** — vulnerability management,
  exposure analysis, severity vs business risk, remediation tracking,
  verification.

Each sample case carries portfolio metadata (skills demonstrated, role
alignment, frameworks covered), shown on the Sample Cases page and in exports.

## How this maps to analyst roles

- **SOC Analyst / Security Operations Analyst** — triage, log analysis,
  evidence-backed findings, identity and cloud alert handling.
- **Detection Analyst** — query reasoning (KQL/SPL/Elastic), false-positive
  notes, MITRE mapping with rationale.
- **Junior Incident Response / DFIR** — timelines, containment reasoning,
  decision journaling, verification.
- **Vulnerability Management Analyst** — severity/exposure rating, ownership,
  remediation tracking, re-scan verification.
- **Technical Security Analyst / Junior Consultant** — NIST CSF / CIS / ISO
  context, business summaries, stakeholder-ready reports.

An in-app **Skills Matrix** (Sample Cases page) maps each skill to where it is
demonstrated and which case shows it.

## Decision Atlas

**Decision Atlas** is a local library of reusable analyst reasoning. It is a
thinking aid, not an automated decision engine, and entries link back to the
synthetic sample cases where the reasoning can be applied. It has four tabs:

- **Defensive Trees** — reusable decision paths for common defensive scenarios
  (Suspicious PowerShell, Phishing Email Triage, Password Spray / Suspicious
  Sign-ins), rendered as visual top-to-bottom decision trees.
- **Artifact Atlas** — a defensive reference for common security artifacts: where
  they appear, what fields to inspect, what looks suspicious, what benign
  explanations exist, and what an artifact can and cannot prove on its own.
- **Playbooks** — local checklists for analyst reasoning on recurring scenarios.
- **Custom / Lab Trees** — local-only, user-authored visual reasoning templates,
  including blank canvases, editable copies of the seeded defensive trees, and
  drafts generated from analysed cases.

Everything stays in browser `localStorage` unless you export it. The project ships
**no offensive procedures, no payloads, no exploit steps, and no bypass
instructions**, and nothing is uploaded, executed, or shared.

## Core workflow

A case moves through a structured investigation path:

**alert intake → evidence → timeline → decision journal → findings → MITRE
mapping → closure → quality review → Markdown report**

The goal is not to automate the analyst. The goal is to make the analyst's
reasoning visible, reviewable, and exportable.

## Safety / synthetic data note

- All bundled cases, entities, evidence, identities, hostnames, indicators, and
  incident narratives are synthetic.
- The app makes no investigation API calls and sends no telemetry.
- There is no authentication, account system, backend, or database.
- External agent/tool text is treated as an unverified suggestion, never as
  evidence or an automatic conclusion.
- This is an educational portfolio project, not a production
  incident-management system.

## Architecture and security boundaries

- The persisted `SocCase` object is the source of truth for evidence, timeline,
  decisions, findings, MITRE mappings, closure, recommendations, and report
  export.
- Data stays in browser `localStorage`; JSON export/import is file-based and
  user-controlled.
- Visuals, workspace pages, the read-only viewer, and Markdown reports are
  projections of the same local case data.
- The app does not collect telemetry or send investigation data to a server.
- External agent/tool text can be pasted for human review, but it is not evidence
  and never auto-closes a case.

## Roadmap

Practical next items:

- More report polish, including clearer executive-summary wording and optional
  formatting refinements.
- Accessibility pass for keyboard flow, focus states, contrast, and screen-reader
  labels.
- Continued Artifact Map polish for small screens, touch interaction, and
  relationship highlighting clarity.
- Layout presets or customizable dashboard panels for the Custom / Lab Trees
  editor.

## Current limitations

- Data is stored per browser in `localStorage`; there is no device sync,
  collaboration, or server-side recovery.
- Navigation uses local React state, so sections and cases do not have
  shareable deep links or browser-history routing.
- ATT&CK mappings are manually authored against a small educational subset, not
  generated or validated by a live MITRE service.
- Integrations with SIEM, EDR, email, identity, and threat-intelligence
  platforms are intentionally out of scope.
- The app does not perform automated containment, malware analysis, AI
  investigation, or PDF export.

## Tech stack

| Concern | Implementation |
| --- | --- |
| Build tool | Vite |
| UI | React |
| Language | TypeScript |
| Persistence | Browser localStorage |
| Graph | `react-force-graph-2d` |
| Tests | Vitest |
| Deployment | GitHub Pages + GitHub Actions |
| Backend / APIs | None |

## Run locally

Requires Node.js 18+ with npm.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

## Project documentation

- [Product specification](docs/PRODUCT_SPEC.md)
- [Build plan](docs/BUILD_PLAN.md)
- [Architecture decisions](docs/DECISIONS.md)
- [Import schema](docs/IMPORT_SCHEMA.md)
- [Integration guide](docs/INTEGRATION_GUIDE.md)
- [AI-assisted development guidance](AGENTS.md)

## Author

Built by **Riivo Maadla**.

- [LinkedIn](https://www.linkedin.com/in/riivo-m-43530a154/)
- [GitHub](https://github.com/Lohetapja)

## License and attribution

Educational portfolio project. Not affiliated with MITRE. "MITRE ATT&CK®" is a
registered trademark of The MITRE Corporation; this project references the
framework for educational mapping only.
