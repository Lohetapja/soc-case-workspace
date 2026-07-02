/**
 * Core SOC Case Workspace domain model.
 *
 * Design notes:
 * - A `SocCase` is the aggregate root: its child records (entities, evidence,
 *   timeline, questions, findings, MITRE mappings, recommendations) are embedded
 *   arrays, not separate normalized collections. This matches a single-user,
 *   localStorage-backed app where a case is loaded and saved as one JSON object.
 * - Cross-references between child records use string ids (e.g. a timeline event
 *   points at the evidence that supports it via `relatedEvidenceIds`). Ids are
 *   plain strings so they stay human-readable in synthetic data.
 * - Timestamps are ISO 8601 strings (UTC), e.g. "2026-06-18T09:14:00Z".
 * - SYNTHETIC DATA ONLY. No type here is intended to hold real customer data,
 *   real IOCs, or anything fetched from an external service.
 *
 * See docs/PRODUCT_SPEC.md (data model) and docs/DECISIONS.md (ADR-0008).
 */

/** Alert/case severity, lowest to highest. */
export type Severity = 'informational' | 'low' | 'medium' | 'high' | 'critical'

/** Where the case (originating alert) came from. */
export type CaseSource =
  | 'edr'
  | 'siem'
  | 'email_gateway'
  | 'identity_provider'
  | 'firewall'
  | 'cloud'
  | 'user_report'
  | 'threat_intel'
  | 'other'

/** Workflow state of a case. Distinct from the closure verdict. */
export type CaseStatus = 'new' | 'triage' | 'investigating' | 'closed'

/** Analyst confidence in a finding or mapping. */
export type Confidence = 'low' | 'medium' | 'high'

/** Kind of entity involved in a case. */
export type EntityType =
  | 'host'
  | 'user'
  | 'mailbox'
  | 'cloud_account'
  | 'ip_address'
  | 'domain'
  | 'url'
  | 'file'
  | 'file_hash'
  | 'process'
  | 'email'
  | 'other'

/** A person, machine, or indicator involved in the case. Synthetic only. */
export interface Entity {
  id: string
  type: EntityType
  /** Display value, e.g. host name, username, IP (synthetic). */
  value: string
  /** The entity's role in this case, e.g. "Affected workstation". */
  role?: string
  description?: string
}

/** Category of an evidence item. */
export type EvidenceType =
  | 'log'
  | 'process'
  | 'network'
  | 'file'
  | 'email'
  | 'authentication'
  | 'registry'
  | 'command'
  | 'screenshot'
  | 'note'
  | 'other'

/** A single piece of evidence supporting (or refuting) the investigation. */
export interface EvidenceItem {
  id: string
  type: EvidenceType
  /** Short label, e.g. "Outlook spawned PowerShell". */
  title: string
  /** The factual content: log line, command, hash, observation (synthetic). */
  detail: string
  /** Where it was collected from, e.g. "EDR process telemetry". */
  source?: string
  /** When the evidence was observed (ISO 8601). */
  observedAt?: string
  /** Analyst note on why this evidence matters. */
  analystNote?: string
  /** Ids of entities this evidence relates to. */
  relatedEntityIds?: string[]
}

/** Phase/category of a timeline event within the incident. */
export type TimelinePhase =
  | 'detection'
  | 'attacker_activity'
  | 'analyst_action'
  | 'containment'
  | 'other'

/** A single point in the reconstructed sequence of events. */
export interface TimelineEvent {
  id: string
  /** When the event occurred (ISO 8601). */
  timestamp: string
  title: string
  description: string
  /** Optional phase/category of the event. */
  phase?: TimelinePhase
  /** Evidence that supports this event. */
  relatedEvidenceIds?: string[]
}

/** Whether an analyst question is still open, resolved, or ruled out. */
export type QuestionStatus = 'open' | 'answered' | 'not_applicable'

/** An open investigative question and the decision/answer reached. */
export interface AnalystQuestion {
  id: string
  question: string
  status: QuestionStatus
  /** The answer or decision, once reached. */
  answer?: string
  /** Reasoning / evidence behind the answer. */
  rationale?: string
  createdAt: string
  answeredAt?: string
}

/** Category/type of a finding. */
export type FindingCategory =
  | 'malicious_activity'
  | 'suspicious_activity'
  | 'misconfiguration'
  | 'policy_violation'
  | 'benign'
  | 'other'

/** Review status of a finding. */
export type FindingStatus = 'draft' | 'confirmed' | 'rejected'

/** A conclusion the analyst has drawn from the evidence. */
export interface Finding {
  id: string
  title: string
  description: string
  confidence: Confidence
  /** Optional category/type of the finding. */
  category?: FindingCategory
  /** Optional severity/impact (reuses the case severity scale). */
  severity?: Severity
  /** Optional review status. */
  status?: FindingStatus
  /** Evidence that supports this finding. */
  relatedEvidenceIds?: string[]
  /** Timeline events related to this finding. */
  relatedTimelineEventIds?: string[]
}

/** NIST Cybersecurity Framework core function. */
export type NistCsfFunction = 'identify' | 'protect' | 'detect' | 'respond' | 'recover'

/**
 * A mapping from a case finding to a MITRE ATT&CK technique, optionally tagged
 * with additional framework context (NIST CSF / CIS / ISO 27001) so the case
 * demonstrates framework thinking beyond ATT&CK.
 */
export interface MitreMapping {
  id: string
  /** ATT&CK tactic name, e.g. "Execution". */
  tactic: string
  /** Technique or sub-technique id, e.g. "T1059.001". */
  techniqueId: string
  /** Technique or sub-technique name. */
  techniqueName: string
  /** Why this technique applies to the case (analyst-authored). */
  rationale: string
  confidence: Confidence
  /** Optional NIST CSF function this activity relates to. */
  nistCsf?: NistCsfFunction
  /** Optional CIS Control (free text, e.g. "Account Management"). */
  cisControl?: string
  /** Optional ISO 27001 concept (free text, e.g. "logging and monitoring"). */
  iso27001?: string
  /** Findings supporting the mapping. */
  relatedFindingIds?: string[]
  /** Evidence supporting the mapping. */
  relatedEvidenceIds?: string[]
}

/** Category of a log/data source. */
export type LogSourceCategory =
  | 'endpoint'
  | 'identity'
  | 'firewall'
  | 'proxy_dns'
  | 'windows_event'
  | 'email_gateway'
  | 'cloud_audit'
  | 'vulnerability_scanner'
  | 'other'

/**
 * A log/data source used (or that should be used) in the investigation. Records
 * what the source can prove and where its visibility ends — demonstrating that an
 * analyst understands where evidence comes from and its limits.
 */
export interface LogSource {
  id: string
  /** Source name, e.g. "DeviceProcessEvents (MDE)" or "Entra ID sign-in logs". */
  name: string
  category: LogSourceCategory
  /** What this source helps prove. */
  proves: string
  /** Limitations / missing visibility. */
  limitations: string
  /** Optional example fields, e.g. "InitiatingProcessFileName, ProcessCommandLine". */
  exampleFields?: string
  /** Evidence that came from this source. */
  relatedEvidenceIds?: string[]
}

/** Priority of a recommended action. */
export type RecommendationPriority = 'low' | 'medium' | 'high'

/** Operational category for a recommended response action. */
export type RecommendationCategory =
  | 'containment'
  | 'eradication'
  | 'recovery'
  | 'monitoring'
  | 'escalation'
  | 'prevention'
  | 'other'

/** Progress state of a recommended response action. */
export type RecommendationStatus =
  | 'proposed'
  | 'in_progress'
  | 'completed'
  | 'not_applicable'

/** A recommended remediation or follow-up action. */
export interface Recommendation {
  id: string
  title: string
  description: string
  priority: RecommendationPriority
  category?: RecommendationCategory
  status?: RecommendationStatus
  /** Who owns the action. */
  owner?: string
  /** Risk / impact if the action is not taken. */
  risk?: string
  /** How completion of the action will be verified. */
  verificationStep?: string
  /** Result / notes from verifying the action. */
  verificationNotes?: string
}

/** Severity of a tracked vulnerability. */
export type VulnerabilitySeverity = 'critical' | 'high' | 'medium' | 'low' | 'informational'

/** Exposure of a vulnerable asset. */
export type VulnerabilityExposure = 'internet_facing' | 'internal' | 'authenticated' | 'unknown'

/** Remediation lifecycle state of a tracked vulnerability. */
export type VulnerabilityStatus =
  | 'open'
  | 'in_progress'
  | 'remediated'
  | 'accepted_risk'
  | 'false_positive'

/**
 * A tracked vulnerability (from a scanner-style finding). Local documentation of
 * risk, ownership, remediation, and verification — not a live scanner integration.
 */
export interface Vulnerability {
  id: string
  /** Affected asset (host/service/app). */
  asset: string
  /** Vulnerability name / title. */
  name: string
  /** CVE id if applicable (synthetic or a safe public reference). */
  cve?: string
  severity: VulnerabilitySeverity
  exposure: VulnerabilityExposure
  /** Business impact if exploited. */
  businessImpact: string
  /** Recommended remediation. */
  remediation: string
  /** Who owns the remediation. */
  owner: string
  status: VulnerabilityStatus
  /** Target remediation date (ISO 8601, date only is fine). */
  dueDate?: string
  /** How/whether the fix was verified. */
  verificationNotes: string
  /** Evidence supporting the vulnerability. */
  relatedEvidenceIds?: string[]
  /** Findings supporting the vulnerability. */
  relatedFindingIds?: string[]
}

/** Query language for a documented (not executed) investigation query. */
export type QueryLanguage = 'kql' | 'spl' | 'elastic'

/** Maturity of a documented query. Educational only — never a live detection. */
export type QueryStatus = 'draft' | 'educational_example' | 'validated_sample'

/**
 * A documented, educational investigation query (KQL / Splunk SPL / Elastic).
 * This is NOT executed and is not a production detection — it is a synthetic
 * example that records how an analyst would hunt/validate, with reasoning.
 */
export interface QueryEntry {
  id: string
  title: string
  language: QueryLanguage
  /** The data source / table the query runs against, e.g. "DeviceProcessEvents". */
  dataSource: string
  /** The query text itself (synthetic, illustrative). */
  query: string
  /** What the query is trying to find. */
  goal: string
  /** The signal that would indicate a true positive. */
  truePositive: string
  /** Benign patterns that could also match (false positives). */
  falsePositives: string
  /** Analyst interpretation of what a match means for the case. */
  interpretation: string
  status: QueryStatus
  /** Evidence this query supports or was validated against. */
  relatedEvidenceIds?: string[]
  /** Findings this query supports. */
  relatedFindingIds?: string[]
}

/** Kind of analysis pasted from an external agent or analyst tool. */
export type AgentContributionType =
  | 'summary'
  | 'finding_suggestion'
  | 'mitre_suggestion'
  | 'recommendation_suggestion'
  | 'other'

/** Human review state for external analysis. */
export type AgentContributionStatus = 'unreviewed' | 'reviewed' | 'accepted' | 'rejected'

/**
 * Optional external analysis attached to a case. This is never evidence and is
 * never promoted into findings, mappings, recommendations, closure, or reports
 * automatically.
 */
export interface AgentContribution {
  id: string
  agentName: string
  type: AgentContributionType
  output: string
  confidence?: Confidence
  status: AgentContributionStatus
  relatedEvidenceIds?: string[]
  createdAt: string
  reviewedAt?: string
}

/** Final classification verdict for a case. */
export type ClassificationVerdict =
  | 'true_positive'
  | 'benign_true_positive'
  | 'false_positive'
  | 'suspicious'
  | 'undetermined'
  | 'inconclusive'

/** Where the case sits in the response lifecycle. */
export type ClosureStatus = 'open' | 'monitoring' | 'escalated' | 'closed'

/** Progress state for optional public/private lab writeups. */
export type LabWriteupStatus = 'not_started' | 'draft' | 'complete'

/** Three-state answer for lab sharing/sensitivity questions. */
export type LabDisclosureState = 'yes' | 'no' | 'unknown'

/**
 * Classification & closure assessment. All fields are optional so an analyst can
 * fill it in progressively — a case does not have to be closed to classify it.
 */
export interface CaseClosure {
  verdict?: ClassificationVerdict
  closureStatus?: ClosureStatus
  /** Justification for the classification / closure. */
  rationale?: string
  recommendedAction?: string
  /** Business / security impact summary. */
  impactSummary?: string
  closedAt?: string
  closedBy?: string
}

/** Optional metadata for training/lab investigations. */
export interface LabMetadata {
  enabled: boolean
  platform?: string
  labName?: string
  scenarioSummary?: string
  toolsUsed?: string
  learningNotes?: string
  writeupStatus?: LabWriteupStatus
  publicWriteupAllowed?: LabDisclosureState
  spoilerSensitive?: LabDisclosureState
}

/**
 * Optional portfolio metadata: which job-market skills a case demonstrates.
 * Simple string arrays by design — not a taxonomy. Mostly used by the bundled
 * sample case pack; personal cases can omit it entirely.
 */
export interface PortfolioMeta {
  /** e.g. "SOC triage", "KQL reasoning", "vulnerability management". */
  skillsDemonstrated: string[]
  /** e.g. "SOC Analyst", "Detection Analyst". */
  roleAlignment: string[]
  /** e.g. "Entra ID sign-in logs", "EDR telemetry". */
  toolsAndConcepts?: string[]
  /** e.g. "MITRE ATT&CK", "NIST CSF", "CIS Controls", "ISO 27001". */
  frameworksCovered?: string[]
  /** One reviewer-facing sentence on why the case is worth opening. */
  portfolioValue?: string
}

/** Metadata attached to an exported report (used by the report export feature). */
export interface ReportMetadata {
  /** Who prepared the report. */
  preparedBy: string
  /** When the report was generated (ISO 8601). */
  preparedAt: string
  /** Handling/distribution label, e.g. "TLP:CLEAR". */
  distribution: string
  /** Report schema/format version. */
  version: string
}

/** Which part of the investigation a checklist item belongs to. */
export type ChecklistGroup = 'evidence' | 'timeline' | 'findings' | 'closure'

/** A single, checkable investigation-checklist item (seeded from a template). */
export interface ChecklistItem {
  id: string
  group: ChecklistGroup
  label: string
  done: boolean
}

/**
 * The aggregate root: one investigation, with all of its child records embedded.
 */
export interface SocCase {
  id: string
  title: string
  summary: string
  source: CaseSource
  /** Specific detecting product/tool, e.g. "Microsoft Defender for Endpoint". */
  sourceDetail?: string
  severity: Severity
  status: CaseStatus
  /** Analyst who owns the case. */
  owner: string
  affectedEntities: Entity[]
  evidence: EvidenceItem[]
  timeline: TimelineEvent[]
  analystQuestions: AnalystQuestion[]
  findings: Finding[]
  mitreMappings: MitreMapping[]
  recommendations: Recommendation[]
  /** Optional tracked vulnerabilities (risk / ownership / remediation / verification). */
  vulnerabilities?: Vulnerability[]
  /** Optional log/data sources used in the investigation. */
  logSources?: LogSource[]
  /** Optional plain-language summary for non-technical stakeholders. */
  businessSummary?: string
  /** Optional portfolio metadata (skills the case demonstrates). */
  portfolio?: PortfolioMeta
  /** Optional documented, educational investigation queries (never executed). */
  queries?: QueryEntry[]
  /** Optional, human-reviewed external analysis. Not evidence. */
  agentContributions?: AgentContribution[]
  /** Present once the case has been classified and closed. */
  closure?: CaseClosure
  /** Present once a report has been generated for the case. */
  reportMetadata?: ReportMetadata
  /** Optional training/lab context for sanctioned practice investigations. */
  lab?: LabMetadata
  /** Id of the template the case was created from, if any. */
  templateId?: string
  /** Investigation checklist seeded from a template. */
  checklist?: ChecklistItem[]
  createdAt: string
  updatedAt: string
}
