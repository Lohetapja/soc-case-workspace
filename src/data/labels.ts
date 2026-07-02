import type {
  AgentContributionStatus,
  AgentContributionType,
  CaseSource,
  CaseStatus,
  ChecklistGroup,
  ClassificationVerdict,
  ClosureStatus,
  Confidence,
  EntityType,
  EvidenceType,
  FindingCategory,
  FindingStatus,
  LabDisclosureState,
  LogSourceCategory,
  NistCsfFunction,
  LabWriteupStatus,
  QueryLanguage,
  QueryStatus,
  QuestionStatus,
  RecommendationCategory,
  RecommendationPriority,
  RecommendationStatus,
  Severity,
  TimelinePhase,
  VulnerabilityExposure,
  VulnerabilitySeverity,
  VulnerabilityStatus,
} from '../types'

/**
 * Human-readable labels for the model's enum unions, kept separate from the UI
 * so they can be reused (lists, reports, etc.). Using `Record<Union, string>`
 * makes these exhaustive: adding a new union member fails the build until a
 * label is provided here.
 */

export const severityLabels: Record<Severity, string> = {
  informational: 'Informational',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

export const statusLabels: Record<CaseStatus, string> = {
  new: 'New',
  triage: 'Triage',
  investigating: 'Investigating',
  closed: 'Closed',
}

export const sourceLabels: Record<CaseSource, string> = {
  edr: 'EDR',
  siem: 'SIEM',
  email_gateway: 'Email gateway',
  identity_provider: 'Identity provider',
  firewall: 'Firewall',
  cloud: 'Cloud',
  user_report: 'User report',
  threat_intel: 'Threat intel',
  other: 'Other',
}

export const verdictLabels: Record<ClassificationVerdict, string> = {
  true_positive: 'True positive',
  benign_true_positive: 'Benign true positive',
  false_positive: 'False positive',
  suspicious: 'Suspicious',
  undetermined: 'Undetermined',
  inconclusive: 'Inconclusive',
}

export const closureStatusLabels: Record<ClosureStatus, string> = {
  open: 'Open',
  monitoring: 'Monitoring',
  escalated: 'Escalated',
  closed: 'Closed',
}

export const checklistGroupLabels: Record<ChecklistGroup, string> = {
  evidence: 'Evidence to collect',
  timeline: 'Timeline checkpoints',
  findings: 'Findings to validate',
  closure: 'Closure considerations',
}

export const confidenceLabels: Record<Confidence, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const priorityLabels: Record<RecommendationPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const recommendationCategoryLabels: Record<RecommendationCategory, string> = {
  containment: 'Containment',
  eradication: 'Eradication',
  recovery: 'Recovery',
  monitoring: 'Monitoring',
  escalation: 'Escalation',
  prevention: 'Prevention',
  other: 'Other',
}

export const recommendationStatusLabels: Record<RecommendationStatus, string> = {
  proposed: 'Proposed',
  in_progress: 'In progress',
  completed: 'Completed',
  not_applicable: 'Not applicable',
}

export const entityTypeLabels: Record<EntityType, string> = {
  host: 'Host',
  user: 'User',
  mailbox: 'Mailbox',
  cloud_account: 'Cloud account',
  ip_address: 'IP address',
  domain: 'Domain',
  url: 'URL',
  file: 'File',
  file_hash: 'File hash',
  process: 'Process',
  email: 'Email',
  other: 'Other',
}

export const evidenceTypeLabels: Record<EvidenceType, string> = {
  log: 'Log',
  process: 'Process',
  network: 'Network',
  file: 'File',
  email: 'Email',
  authentication: 'Authentication',
  registry: 'Registry',
  command: 'Command',
  screenshot: 'Screenshot',
  note: 'Note',
  other: 'Other',
}

export const timelinePhaseLabels: Record<TimelinePhase, string> = {
  detection: 'Detection',
  attacker_activity: 'Attacker activity',
  analyst_action: 'Analyst action',
  containment: 'Containment',
  other: 'Other',
}

export const questionStatusLabels: Record<QuestionStatus, string> = {
  open: 'Open',
  answered: 'Answered',
  not_applicable: 'Not applicable',
}

export const vulnerabilitySeverityLabels: Record<VulnerabilitySeverity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  informational: 'Informational',
}

export const vulnerabilityExposureLabels: Record<VulnerabilityExposure, string> = {
  internet_facing: 'Internet-facing',
  internal: 'Internal',
  authenticated: 'Authenticated',
  unknown: 'Unknown',
}

export const vulnerabilityStatusLabels: Record<VulnerabilityStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  remediated: 'Remediated',
  accepted_risk: 'Accepted risk',
  false_positive: 'False positive',
}

export const logSourceCategoryLabels: Record<LogSourceCategory, string> = {
  endpoint: 'Endpoint / process',
  identity: 'Identity / sign-in',
  firewall: 'Firewall',
  proxy_dns: 'Proxy / DNS',
  windows_event: 'Windows event log',
  email_gateway: 'Email gateway',
  cloud_audit: 'Cloud audit',
  vulnerability_scanner: 'Vulnerability scanner',
  other: 'Other',
}

export const nistCsfLabels: Record<NistCsfFunction, string> = {
  identify: 'Identify',
  protect: 'Protect',
  detect: 'Detect',
  respond: 'Respond',
  recover: 'Recover',
}

export const queryLanguageLabels: Record<QueryLanguage, string> = {
  kql: 'KQL',
  spl: 'Splunk SPL',
  elastic: 'Elastic',
}

export const queryStatusLabels: Record<QueryStatus, string> = {
  draft: 'Draft',
  educational_example: 'Educational example',
  validated_sample: 'Validated on sample data',
}

export const findingCategoryLabels: Record<FindingCategory, string> = {
  malicious_activity: 'Malicious activity',
  suspicious_activity: 'Suspicious activity',
  misconfiguration: 'Misconfiguration',
  policy_violation: 'Policy violation',
  benign: 'Benign',
  other: 'Other',
}

export const findingStatusLabels: Record<FindingStatus, string> = {
  draft: 'Draft',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
}

export const labWriteupStatusLabels: Record<LabWriteupStatus, string> = {
  not_started: 'Not started',
  draft: 'Draft',
  complete: 'Complete',
}

export const labDisclosureStateLabels: Record<LabDisclosureState, string> = {
  yes: 'Yes',
  no: 'No',
  unknown: 'Unknown',
}

export const agentContributionTypeLabels: Record<AgentContributionType, string> = {
  summary: 'Summary',
  finding_suggestion: 'Finding suggestion',
  mitre_suggestion: 'MITRE suggestion',
  recommendation_suggestion: 'Recommendation suggestion',
  other: 'Other',
}

export const agentContributionStatusLabels: Record<AgentContributionStatus, string> = {
  unreviewed: 'Unreviewed',
  reviewed: 'Reviewed',
  accepted: 'Accepted',
  rejected: 'Rejected',
}
