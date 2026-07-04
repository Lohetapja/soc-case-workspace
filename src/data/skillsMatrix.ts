/**
 * Static skills matrix: how SOC Case Workspace maps to job-market analyst
 * skills. Presentation data only — concise and screenshot-friendly.
 */

export interface SkillsMatrixRow {
  skill: string
  whyItMatters: string
  whereDemonstrated: string
  exampleCase: string
  roles: string
}

export const skillsMatrix: SkillsMatrixRow[] = [
  {
    skill: 'SOC triage',
    whyItMatters: 'Turning a raw alert into a scoped, prioritized investigation.',
    whereDemonstrated: 'Case context, checklist, Decision Journal',
    exampleCase: 'Phishing to PowerShell Execution',
    roles: 'SOC Analyst',
  },
  {
    skill: 'Log analysis & source awareness',
    whyItMatters: 'Knowing what each data source can and cannot prove.',
    whereDemonstrated: 'Log Source Coverage, Evidence',
    exampleCase: 'Malware / EDR Alert',
    roles: 'SOC / Security Operations Analyst',
  },
  {
    skill: 'KQL / SPL / Elastic reasoning',
    whyItMatters: 'SIEM-style hunting and validation is asked for in most analyst roles.',
    whereDemonstrated: 'Query Workbook (goal, true positive, false positives)',
    exampleCase: 'Phishing to PowerShell Execution',
    roles: 'Detection Analyst, SOC Analyst',
  },
  {
    skill: 'Evidence handling',
    whyItMatters: 'Conclusions must trace back to concrete artifacts.',
    whereDemonstrated: 'Evidence section, links from findings/timeline',
    exampleCase: 'All sample cases',
    roles: 'SOC Analyst, Junior IR',
  },
  {
    skill: 'Timeline building',
    whyItMatters: 'Explains the order of activity to reviewers and responders.',
    whereDemonstrated: 'Timeline section, read-only viewer',
    exampleCase: 'Malware / EDR Alert',
    roles: 'Junior Incident Response',
  },
  {
    skill: 'MITRE ATT&CK mapping',
    whyItMatters: 'Shared vocabulary for attacker behavior — with rationale, not labels.',
    whereDemonstrated: 'MITRE ATT&CK mappings with confidence + rationale',
    exampleCase: 'Phishing to PowerShell Execution',
    roles: 'Detection Analyst, SOC Analyst',
  },
  {
    skill: 'NIST / CIS / ISO mapping',
    whyItMatters: 'Control-framework context beyond ATT&CK, common in consulting/GRC-adjacent work.',
    whereDemonstrated: 'Framework tags on mappings',
    exampleCase: 'Internet-Facing Critical Vulnerability',
    roles: 'Technical Security Analyst, Junior Consultant',
  },
  {
    skill: 'Identity security',
    whyItMatters: 'Entra ID sign-in triage and MFA reasoning appear in most modern SOC roles.',
    whereDemonstrated: 'Sign-in evidence, false-positive analysis, queries',
    exampleCase: 'Impossible Travel / Suspicious Login',
    roles: 'SOC / Security Operations Analyst',
  },
  {
    skill: 'Cloud security basics',
    whyItMatters: 'Cloud audit-log review and exposure assessment are now core analyst work.',
    whereDemonstrated: 'Cloud audit evidence, exposure reasoning',
    exampleCase: 'Data Exfiltration / Cloud Sharing',
    roles: 'Security Operations Analyst',
  },
  {
    skill: 'Vulnerability management',
    whyItMatters: 'Severity vs exposure vs business risk, ownership, and tracking to done.',
    whereDemonstrated: 'Vulnerability tracker (severity, exposure, owner, status)',
    exampleCase: 'Internet-Facing Critical Vulnerability',
    roles: 'Vulnerability Management Analyst',
  },
  {
    skill: 'Remediation verification',
    whyItMatters: 'A fix is not done until it is verified — reviewers look for this.',
    whereDemonstrated: 'Recommendation verification fields, vulnerability verification notes',
    exampleCase: 'Internet-Facing Critical Vulnerability',
    roles: 'Technical Security Analyst',
  },
  {
    skill: 'Reusable analyst decision-making',
    whyItMatters: 'Repeatable reasoning paths — evidence, questions, outcomes, documentation — beat ad-hoc triage.',
    whereDemonstrated: 'Decision Atlas (defensive trees, custom/lab trees, playbooks)',
    exampleCase: 'Suspicious PowerShell tree',
    roles: 'SOC Analyst, Detection Analyst',
  },
  {
    skill: 'Business / executive reporting',
    whyItMatters: 'Translating technical findings into plain language for stakeholders.',
    whereDemonstrated: 'Business summary, Markdown report, read-only + HTML export',
    exampleCase: 'Data Exfiltration / Cloud Sharing',
    roles: 'All analyst roles',
  },
]
