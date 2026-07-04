/**
 * Decision Atlas: a curated, static library of reusable analyst reasoning paths.
 * For recurring scenarios it shows what evidence matters, which questions to ask,
 * what outcomes are plausible, and what should be documented.
 *
 * SAFETY BOUNDARY: entries are defender-centered. "Adversary View" entries
 * describe behavior patterns only so defenders can recognize telemetry and make
 * response decisions. No payloads, commands, tooling instructions, or offensive
 * procedures are included, ever. Static seeded data — no user authoring in v1.
 */

export type AtlasKind = 'tree' | 'playbook'
export type AtlasPerspective = 'defensive' | 'adversary-view' | 'hybrid'
export type AtlasSkillLevel = 'beginner' | 'intermediate' | 'advanced'

export interface AtlasEvidenceItem {
  name: string
  whyItMatters: string
  exampleSource?: string
}

export interface AtlasDecisionPoint {
  question: string
  whyItMatters: string
  yesPath?: string
  noPath?: string
  evidenceToCheck?: string
}

export interface AtlasOutcome {
  outcome: string
  meaning: string
  recommendedNextAction: string
  reportLanguage?: string
}

export interface AtlasVisualBranch {
  /** Branch label, e.g. "Yes", "No", "Unknown", or a custom label. */
  label: string
  /** What taking this branch means / what to do next. */
  meaning: string
  /** Optional pointer to a follow-up node (not used by the v1 renderer). */
  targetId?: string
}

export interface AtlasVisualNode {
  id: string
  type: 'question' | 'check' | 'outcome' | 'action'
  title: string
  description?: string
  evidenceToCheck?: string[]
  branches?: AtlasVisualBranch[]
  /** Outcome nodes: the recommended next action. */
  nextAction?: string
}

/**
 * Static, linear-main-path visual representation of a defensive decision tree:
 * start → evidence-first → question nodes with branches → outcome cards.
 * Deliberately not a recursive graph — a readable summary of the same logic
 * documented in the entry's detail sections.
 */
export interface AtlasVisualTree {
  start: { label: string; summary: string }
  evidence: { title: string; items: string[] }
  nodes: AtlasVisualNode[]
  defaultPathNote?: string
  confidenceReminder: string
}

export interface DecisionAtlasEntry {
  id: string
  title: string
  kind: AtlasKind
  perspective: AtlasPerspective
  summary: string
  scenario: string
  roleAlignment: string[]
  skillLevel: AtlasSkillLevel
  certMapping: string[]
  /** Tactic/technique labels (framework vocabulary, not procedures). */
  mitre: string[]
  frameworkTags?: string[]
  evidenceNeeded: AtlasEvidenceItem[]
  decisionPoints?: AtlasDecisionPoint[]
  /** Adversary View: telemetry-level detection ideas (no procedures). */
  detectionIdeas?: string[]
  /** Response / remediation decisions to consider. */
  responseDecisions?: string[]
  falsePositives?: string[]
  /** What the evidence in this tree can establish on its own. */
  canProve?: string[]
  /** What still needs corroboration before a confident conclusion. */
  cannotProveYet?: string[]
  outcomes: AtlasOutcome[]
  commonMistakes: string[]
  reportNote: string
  relatedCaseIds?: string[]
  relatedQueryHints?: string[]
  relatedSkills?: string[]
  /** Optional visual decision-path summary (defensive trees). */
  visualTree?: AtlasVisualTree
}

export const ATLAS_SKILL_LEVEL_LABELS: Record<AtlasSkillLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

/** Shown near the Adversary View tab. */
export const ADVERSARY_VIEW_SAFETY_NOTE =
  'This section explains attacker behavior from a defender visibility and response perspective. It does not provide payloads, commands, or offensive procedures.'

export const decisionAtlas: DecisionAtlasEntry[] = [
  // ===== Defensive Decision Trees =====
  {
    id: 'atlas-tree-powershell',
    title: 'Suspicious PowerShell',
    kind: 'tree',
    perspective: 'defensive',
    summary:
      'Decide whether PowerShell activity is benign administration, suspicious activity, or likely malicious execution.',
    scenario:
      'An alert or hunt surfaces PowerShell activity on an endpoint. You must classify it using parent process, command context, user context, and follow-on activity — without treating every script as an incident.',
    roleAlignment: ['SOC Analyst', 'Detection Analyst', 'Junior Incident Response', 'Technical Security Analyst'],
    skillLevel: 'beginner',
    certMapping: ['Security+', 'BTL1', 'CySA+', 'SC-200'],
    mitre: ['T1059 Command and Scripting Interpreter', 'T1059.001 PowerShell', 'T1204 User Execution'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Malware Defenses'],
    evidenceNeeded: [
      { name: 'Parent process', whyItMatters: 'Office/browser parents are far more suspicious than admin tooling.', exampleSource: 'EDR process events' },
      { name: 'Command line', whyItMatters: 'Encoding, hidden windows, and download-style arguments raise risk.', exampleSource: 'Process creation logs' },
      { name: 'User account and device', whyItMatters: 'Admin activity on a server differs from a finance workstation.', exampleSource: 'Process events / sign-in context' },
      { name: 'PowerShell / script-block logs', whyItMatters: 'Shows what actually ran, not just that it ran.', exampleSource: 'Windows event logs' },
      { name: 'Network connections', whyItMatters: 'Outbound connections after execution suggest staging or C2.', exampleSource: 'Firewall / proxy / DNS logs' },
      { name: 'File writes and persistence indicators', whyItMatters: 'Dropped files or autoruns move the case beyond one-off execution.', exampleSource: 'EDR file / registry events' },
      { name: 'Related email or browser activity', whyItMatters: 'Ties execution back to a delivery vector.', exampleSource: 'Email gateway / proxy logs' },
    ],
    decisionPoints: [
      { question: 'Who launched PowerShell, and is that expected for this user and device?', whyItMatters: 'Expected admin context explains most benign activity.', yesPath: 'Lower suspicion; verify the task is sanctioned.', noPath: 'Raise suspicion; continue down the tree.', evidenceToCheck: 'User account, device role' },
      { question: 'What was the parent process?', whyItMatters: 'Office, browsers, or mail clients spawning PowerShell is a classic malicious pattern.', yesPath: 'Office/browser parent → treat as likely malicious pending evidence.', noPath: 'Admin/deployment parent → lean benign, keep checking.', evidenceToCheck: 'EDR parent/child chain' },
      { question: 'Was the command encoded or obfuscated?', whyItMatters: 'Obfuscation is rarely needed for legitimate administration.', yesPath: 'Decode and document; suspicion increases.', noPath: 'Readable admin commands lean benign.', evidenceToCheck: 'Command line, script-block logs' },
      { question: 'Did it connect to the network?', whyItMatters: 'Download or beacon behavior indicates staging.', yesPath: 'Pivot on the destination; check reputation and other hosts.', noPath: 'Local-only execution limits scope.', evidenceToCheck: 'Proxy/DNS/firewall logs' },
      { question: 'Did it write files or create persistence?', whyItMatters: 'Persistence turns one execution into a foothold.', yesPath: 'Treat as likely malicious; consider containment.', noPath: 'Absence reduces severity but does not clear it.', evidenceToCheck: 'File writes, Run keys, scheduled tasks' },
      { question: 'Is this linked to email, browser, or document activity?', whyItMatters: 'A delivery chain supports intent and scoping.', yesPath: 'Investigate the delivery vector and other recipients.', noPath: 'Standalone activity; classify on endpoint evidence.', evidenceToCheck: 'Email gateway, proxy history' },
    ],
    falsePositives: [
      'Legitimate admin script',
      'Software deployment tooling',
      'Endpoint management agent',
      'Backup or monitoring script',
      'Security tool activity',
    ],
    canProve: [
      'That PowerShell ran, with which command line and parent process',
      'The user and device context of the execution',
      'Whether the command was obfuscated and whether it touched the network or disk',
    ],
    cannotProveYet: [
      'The full intent behind the script without decoding and correlation',
      'Whether execution succeeded or was blocked, from the launch event alone',
      'Whether other hosts are affected until you pivot on the indicators',
    ],
    outcomes: [
      { outcome: 'Benign admin activity', meaning: 'Expected user, expected parent, readable command, sanctioned task.', recommendedNextAction: 'Document the benign explanation and close.', reportLanguage: 'PowerShell activity was consistent with sanctioned administration; no malicious indicators were found.' },
      { outcome: 'Suspicious — needs more evidence', meaning: 'Some risk factors present but no confirming follow-on activity.', recommendedNextAction: 'Collect script-block logs, network and file evidence; keep the case open.', reportLanguage: 'Activity is suspicious but not confirmed; the following evidence gaps remain.' },
      { outcome: 'Likely malicious execution', meaning: 'High-risk parent, obfuscation, or network/file follow-on supports malicious intent.', recommendedNextAction: 'Contain the host, preserve evidence, and escalate.', reportLanguage: 'Evidence supports likely malicious script execution; containment was initiated.' },
      { outcome: 'Confirmed malicious', meaning: 'Multiple independent evidence points (delivery, execution, persistence, or C2) align.', recommendedNextAction: 'Full IR workflow: scope, eradicate, verify, report.', reportLanguage: 'Malicious execution was confirmed by multiple corroborating evidence sources.' },
    ],
    commonMistakes: [
      'Treating all PowerShell as malicious',
      'Ignoring the parent process',
      'Ignoring user and device context',
      'Closing without checking network and file activity',
      'Failing to document uncertainty',
    ],
    reportNote:
      'Classify PowerShell activity using parent process, command context, user context, and follow-on network/file/persistence evidence. State the benign explanations that were tested and any evidence gaps that remain.',
    relatedCaseIds: ['case-ps-outlook'],
    relatedQueryHints: [
      'Review the “Office application spawning PowerShell” query (KQL/SPL/Elastic) in the phishing sample case.',
    ],
    relatedSkills: ['SOC triage', 'endpoint investigation', 'false-positive analysis'],
    visualTree: {
      start: {
        label: 'Suspicious PowerShell alert',
        summary: 'Classify script activity using context and follow-on evidence — not the alert alone.',
      },
      evidence: {
        title: 'Collect first evidence',
        items: [
          'Parent process',
          'Full command line',
          'User account',
          'Device name',
          'PowerShell / script-block logs',
          'Process creation logs',
          'File writes',
          'Network connections',
          'Persistence indicators',
        ],
      },
      nodes: [
        {
          id: 'ps-q1',
          type: 'question',
          title: 'Who launched PowerShell?',
          description: 'Launch context filters most benign activity quickly.',
          evidenceToCheck: ['Parent process', 'User account', 'Device role'],
          branches: [
            { label: 'Expected admin / tooling', meaning: 'Continue checking behavior.' },
            { label: 'Office / browser / user app', meaning: 'Higher suspicion — continue with priority.' },
            { label: 'Unknown', meaning: 'Collect more process evidence.' },
          ],
        },
        {
          id: 'ps-q2',
          type: 'question',
          title: 'Is the command encoded, hidden, or obfuscated?',
          description: 'Obfuscation is rarely needed for legitimate administration.',
          evidenceToCheck: ['Command line', 'Script-block logs'],
          branches: [
            { label: 'Yes', meaning: 'Suspicious — inspect safely and correlate with behavior.' },
            { label: 'No', meaning: 'Continue with parent / behavior / context checks.' },
            { label: 'Unknown', meaning: 'Collect full command line and script-block logs.' },
          ],
        },
        {
          id: 'ps-q3',
          type: 'question',
          title: 'Did PowerShell connect to the network or download content?',
          description: 'Download or beacon behavior indicates staging.',
          evidenceToCheck: ['DNS / proxy logs', 'Firewall logs', 'EDR network events'],
          branches: [
            { label: 'Yes', meaning: 'Check destination, DNS/proxy, file writes, related alerts.' },
            { label: 'No', meaning: 'Continue checking local activity.' },
            { label: 'Unknown', meaning: 'Collect network / proxy / EDR telemetry.' },
          ],
        },
        {
          id: 'ps-q4',
          type: 'question',
          title: 'Did it write files or create persistence?',
          description: 'Persistence turns one execution into a foothold.',
          evidenceToCheck: ['File writes', 'Autoruns / scheduled tasks', 'Registry changes'],
          branches: [
            { label: 'Yes', meaning: 'Check file path, signature, hash, and the persistence mechanism.' },
            { label: 'No', meaning: 'Lower confidence — check whether execution was blocked.' },
            { label: 'Unknown', meaning: 'Collect file and persistence telemetry.' },
          ],
        },
        {
          id: 'ps-out-benign',
          type: 'outcome',
          title: 'Benign admin activity',
          description: 'Expected user, parent, and readable sanctioned command.',
          nextAction: 'Document the benign explanation and close.',
        },
        {
          id: 'ps-out-suspicious',
          type: 'outcome',
          title: 'Suspicious — needs more evidence',
          description: 'Risk factors present without confirming follow-on activity.',
          nextAction: 'Keep the case open with named evidence gaps.',
        },
        {
          id: 'ps-out-likely',
          type: 'outcome',
          title: 'Likely malicious execution',
          description: 'High-risk parent, obfuscation, or network/file follow-on.',
          nextAction: 'Contain the host, preserve evidence, escalate.',
        },
        {
          id: 'ps-out-confirmed',
          type: 'outcome',
          title: 'Confirmed malicious',
          description: 'Only when multiple independent evidence points support it.',
          nextAction: 'Full IR workflow: scope, eradicate, verify, report.',
        },
      ],
      confidenceReminder:
        'Do not conclude from PowerShell alone. Correlate parent process, command line, user context, network, file, and persistence evidence.',
    },
  },
  {
    id: 'atlas-tree-phishing',
    title: 'Phishing Email Triage',
    kind: 'tree',
    perspective: 'defensive',
    summary:
      'Decide whether a suspicious email was only delivered, clicked, credential-harvesting related, or led to endpoint execution.',
    scenario:
      'A user or gateway flags a suspicious email. You must determine how far the interaction went — delivery, click, credential entry, or execution — and whether other users are affected.',
    roleAlignment: ['SOC Analyst', 'Security Operations Analyst', 'Junior Incident Response'],
    skillLevel: 'beginner',
    certMapping: ['Security+', 'BTL1', 'CySA+'],
    mitre: ['T1566 Phishing', 'T1204 User Execution', 'T1059 Command and Scripting Interpreter'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Email and Web Browser Protections'],
    evidenceNeeded: [
      { name: 'Sender address and domain', whyItMatters: 'Spoofed or look-alike senders shape intent.', exampleSource: 'Email headers' },
      { name: 'Email headers', whyItMatters: 'Authentication results and routing reveal spoofing.', exampleSource: 'Email gateway' },
      { name: 'URL and attachment name/hash', whyItMatters: 'The delivery vehicle drives the follow-up checks.', exampleSource: 'Gateway logs / message trace' },
      { name: 'Proxy / DNS logs', whyItMatters: 'Shows whether the link was actually visited.', exampleSource: 'Proxy / DNS' },
      { name: 'Endpoint process events', whyItMatters: 'Confirms or rules out execution after the click.', exampleSource: 'EDR telemetry' },
      { name: 'Sign-in logs', whyItMatters: 'Credential phishing shows up as new sign-in activity.', exampleSource: 'Entra ID sign-in logs' },
      { name: 'Other recipients', whyItMatters: 'Campaigns rarely target one mailbox.', exampleSource: 'Gateway search' },
    ],
    decisionPoints: [
      { question: 'Did the email contain a link, an attachment, or both?', whyItMatters: 'Determines which follow-up path applies.', evidenceToCheck: 'Message content, gateway verdict' },
      { question: 'Did the user click or open it?', whyItMatters: 'Delivery alone is low severity; interaction changes everything.', yesPath: 'Follow endpoint and identity checks below.', noPath: 'Classify as attempt; still check other recipients.', evidenceToCheck: 'Proxy/DNS logs, user statement' },
      { question: 'Was anything downloaded or executed?', whyItMatters: 'Execution turns phishing into an endpoint incident.', yesPath: 'Switch to the Suspicious PowerShell / endpoint tree.', noPath: 'Continue with credential checks.', evidenceToCheck: 'EDR process and file events' },
      { question: 'Were credentials submitted?', whyItMatters: 'Credential exposure requires resets and sign-in review.', yesPath: 'Reset credentials, review sign-ins and MFA prompts.', noPath: 'Document that credential exposure was tested and not supported.', evidenceToCheck: 'Sign-in logs, user statement' },
      { question: 'Did the same message reach other users?', whyItMatters: 'Scoping prevents a single-mailbox blind spot.', yesPath: 'Purge/quarantine campaign-wide and notify.', noPath: 'Single-target; document the search.', evidenceToCheck: 'Gateway campaign search' },
      { question: 'Is there follow-on sign-in or endpoint activity?', whyItMatters: 'Post-click activity is the difference between attempt and compromise.', yesPath: 'Escalate to incident handling.', noPath: 'Close as attempt with monitoring.', evidenceToCheck: 'Sign-in logs, EDR timeline' },
    ],
    falsePositives: [
      'Marketing or tracking links',
      'Internal awareness simulation',
      'Legitimate file-sharing notification',
      'Automated email security link rewriting',
    ],
    canProve: [
      'That the message was delivered, its sender, and whether the link or attachment was malicious',
      'Whether a security control rewrote, blocked, or detonated the link',
      'Whether the recipient clicked, from gateway and proxy telemetry',
    ],
    cannotProveYet: [
      'Whether the user entered credentials without sign-in evidence or their statement',
      'Whether follow-on execution occurred until endpoint telemetry is reviewed',
      'The full recipient list until you search for other copies',
    ],
    outcomes: [
      { outcome: 'Benign / spam', meaning: 'No malicious intent supported.', recommendedNextAction: 'Close with the benign explanation documented.', reportLanguage: 'The message was assessed as non-malicious; no user interaction of concern occurred.' },
      { outcome: 'Phishing attempt blocked', meaning: 'Malicious but stopped at delivery or click time.', recommendedNextAction: 'Purge remaining copies, check other recipients.', reportLanguage: 'A phishing attempt was identified and blocked before user impact.' },
      { outcome: 'Clicked, no confirmed compromise', meaning: 'Interaction occurred; endpoint and identity checks are clean so far.', recommendedNextAction: 'Monitor the user and host; document evidence limits.', reportLanguage: 'The user interacted with the message; follow-up checks found no compromise, with the following limitations.' },
      { outcome: 'Credential exposure suspected', meaning: 'Sign-in evidence or user statement supports credential entry.', recommendedNextAction: 'Reset credentials, enforce MFA review, monitor sign-ins.', reportLanguage: 'Credential exposure is suspected; credentials were reset and sign-in activity is under review.' },
      { outcome: 'Execution / compromise suspected', meaning: 'Endpoint follow-on activity supports compromise.', recommendedNextAction: 'Contain the host and escalate to incident response.', reportLanguage: 'Post-delivery execution is supported by endpoint evidence; containment and IR were initiated.' },
    ],
    commonMistakes: [
      'Stopping at email review only',
      'Not checking endpoint activity after a click',
      'Not checking sign-in logs for credential phishing',
      'Not checking whether other users received the same message',
    ],
    reportNote:
      'State how far the interaction went (delivered, clicked, credentials, execution), what evidence supports that boundary, how campaign scope was checked, and what remains uncertain.',
    relatedCaseIds: ['case-ps-outlook'],
    relatedQueryHints: [
      'Review the “Office application spawning PowerShell” query for post-click execution.',
    ],
    relatedSkills: ['email-to-endpoint investigation', 'identity security', 'report writing'],
    visualTree: {
      start: {
        label: 'Suspicious email alert',
        summary: 'Determine how far the interaction went: delivery, click, credentials, or execution.',
      },
      evidence: {
        title: 'Collect first evidence',
        items: [
          'Sender',
          'Headers',
          'URL',
          'Attachment / hash',
          'Recipient list',
          'Email gateway result',
          'Click / proxy logs',
          'Endpoint events',
          'Sign-in logs',
        ],
      },
      nodes: [
        {
          id: 'ph-q1',
          type: 'question',
          title: 'Did the email contain a link or attachment?',
          description: 'The delivery vehicle decides which follow-up path applies.',
          evidenceToCheck: ['Message content', 'Gateway verdict'],
          branches: [
            { label: 'Link', meaning: 'Check click / proxy / DNS / sign-in activity.' },
            { label: 'Attachment', meaning: 'Check file hash, sandbox result, endpoint execution.' },
            { label: 'Neither', meaning: 'Classify as spam / social engineering if no other evidence.' },
          ],
        },
        {
          id: 'ph-q2',
          type: 'question',
          title: 'Did the user interact?',
          description: 'Delivery alone is low severity; interaction changes everything.',
          evidenceToCheck: ['Proxy / DNS logs', 'User statement'],
          branches: [
            { label: 'Clicked / opened', meaning: 'Check endpoint and identity follow-up.' },
            { label: 'No interaction', meaning: 'Check whether it was delivered to others.' },
            { label: 'Unknown', meaning: 'Collect email gateway / proxy telemetry.' },
          ],
        },
        {
          id: 'ph-q3',
          type: 'question',
          title: 'Did execution or credential exposure occur?',
          description: 'Post-click activity separates attempt from compromise.',
          evidenceToCheck: ['EDR process events', 'Sign-in logs'],
          branches: [
            { label: 'Endpoint execution', meaning: 'Investigate process tree / file / network activity.' },
            { label: 'Suspicious sign-in', meaning: 'Investigate identity compromise.' },
            { label: 'No evidence', meaning: 'Document attempted phishing — blocked or no confirmed impact.' },
          ],
        },
        {
          id: 'ph-q4',
          type: 'question',
          title: 'Did other users receive the same email?',
          description: 'Campaigns rarely target one mailbox.',
          evidenceToCheck: ['Message trace', 'Gateway campaign search'],
          branches: [
            { label: 'Yes', meaning: 'Scope the incident and search recipients.' },
            { label: 'No', meaning: 'Single-user triage.' },
            { label: 'Unknown', meaning: 'Search message trace / email gateway logs.' },
          ],
        },
        {
          id: 'ph-out-benign',
          type: 'outcome',
          title: 'Benign / spam',
          description: 'No malicious intent supported.',
          nextAction: 'Close with the benign explanation documented.',
        },
        {
          id: 'ph-out-blocked',
          type: 'outcome',
          title: 'Phishing attempt blocked',
          description: 'Malicious but stopped before impact.',
          nextAction: 'Purge remaining copies; check other recipients.',
        },
        {
          id: 'ph-out-clicked',
          type: 'outcome',
          title: 'Clicked, no confirmed compromise',
          description: 'Interaction occurred; follow-up checks clean so far.',
          nextAction: 'Monitor the user and host; document evidence limits.',
        },
        {
          id: 'ph-out-creds',
          type: 'outcome',
          title: 'Credential exposure suspected',
          description: 'Sign-in evidence or user statement supports entry.',
          nextAction: 'Reset credentials, review MFA, monitor sign-ins.',
        },
        {
          id: 'ph-out-exec',
          type: 'outcome',
          title: 'Endpoint execution suspected',
          description: 'Endpoint follow-on activity supports compromise.',
          nextAction: 'Contain the host and escalate to incident response.',
        },
      ],
      confidenceReminder:
        'Email evidence alone is rarely enough. Check endpoint, identity, and scope before closing.',
    },
  },
  {
    id: 'atlas-tree-password-spray',
    title: 'Password Spray / Suspicious Sign-ins',
    kind: 'tree',
    perspective: 'defensive',
    summary:
      'Decide whether repeated failed logins are benign authentication noise, password spraying, or likely compromised credentials.',
    scenario:
      'Sign-in monitoring shows clusters of failed logins, possibly followed by a success. You must separate VPN/travel/stale-credential noise from deliberate credential attacks.',
    roleAlignment: ['SOC Analyst', 'Detection Analyst', 'Identity Security', 'Technical Security Analyst'],
    skillLevel: 'intermediate',
    certMapping: ['Security+', 'SC-200', 'CySA+'],
    mitre: ['T1110 Brute Force', 'T1110.003 Password Spraying', 'T1078 Valid Accounts'],
    frameworkTags: ['NIST CSF: Protect', 'CIS: Account Management'],
    evidenceNeeded: [
      { name: 'Entra ID sign-in logs', whyItMatters: 'The primary record of failures, successes, and context.', exampleSource: 'SigninLogs' },
      { name: 'Failed login counts per user and source', whyItMatters: 'Spray pattern = few passwords across many users.', exampleSource: 'Sign-in log aggregation' },
      { name: 'Success after failures', whyItMatters: 'The single most important pivot — a landed attempt.', exampleSource: 'Sign-in logs' },
      { name: 'Source IP / ASN / country', whyItMatters: 'Shared infrastructure across users indicates a campaign.', exampleSource: 'Sign-in logs enrichment' },
      { name: 'MFA and Conditional Access results', whyItMatters: 'Held MFA reduces immediate impact; uncovered legacy paths raise it.', exampleSource: 'Entra ID sign-in / audit logs' },
      { name: 'Privileged account involvement', whyItMatters: 'Privileged targets change priority immediately.', exampleSource: 'Directory role membership' },
      { name: 'Device / user agent', whyItMatters: 'Legacy protocols and odd agents point at spray tooling paths.', exampleSource: 'Sign-in logs' },
    ],
    decisionPoints: [
      { question: 'Are many users failing from the same source or range?', whyItMatters: 'The defining spray pattern.', yesPath: 'Treat as suspected spray; move to success checks.', noPath: 'Single-user failures lean toward user error or stale credentials.', evidenceToCheck: 'Failure counts grouped by source' },
      { question: 'Did any account succeed after the failure cluster?', whyItMatters: 'Separates noisy attempts from a live incident.', yesPath: 'Treat that account as potentially compromised; check follow-on activity.', noPath: 'Suspected spray without success; block/monitor the source.', evidenceToCheck: 'Success events per source window' },
      { question: 'Did MFA or Conditional Access hold?', whyItMatters: 'Controls that held reduce impact but still warrant hardening review.', yesPath: 'Impact limited; verify no MFA fatigue or legacy path.', noPath: 'Escalate: a success without MFA is high risk.', evidenceToCheck: 'MFA detail, CA result' },
      { question: 'Is a privileged account involved?', whyItMatters: 'Privileged access multiplies impact.', yesPath: 'Prioritize immediately; consider session revocation.', noPath: 'Standard priority; continue triage.', evidenceToCheck: 'Role membership' },
      { question: 'Is the source expected (VPN egress, corporate range, known traveler)?', whyItMatters: 'Most impossible-travel and location alerts have benign explanations.', yesPath: 'Document the benign explanation with evidence.', noPath: 'Unexplained source raises confidence in attack.', evidenceToCheck: 'VPN logs, travel context, ASN' },
      { question: 'Is legacy authentication involved?', whyItMatters: 'Legacy protocols can sidestep modern controls.', yesPath: 'Review and restrict legacy auth exposure.', noPath: 'Modern-auth-only reduces this vector.', evidenceToCheck: 'Client app field in sign-in logs' },
      { question: 'Are there follow-on actions after a successful login?', whyItMatters: 'Inbox rules, MFA changes, or unusual access confirm compromise.', yesPath: 'Treat as confirmed compromise; start IR.', noPath: 'Suspected-only; reset and monitor.', evidenceToCheck: 'Audit logs, mailbox rules, access patterns' },
    ],
    falsePositives: [
      'VPN routing',
      'Travel',
      'Stale saved password',
      'Password manager retry',
      'Service account misconfiguration',
      'Legacy app retry behavior',
    ],
    canProve: [
      'The failure pattern: how many accounts, from which sources, over what window',
      'Whether any attempt succeeded and whether MFA was satisfied',
      'Whether legacy authentication was involved',
    ],
    cannotProveYet: [
      'Whether the legitimate user was present, from a successful sign-in alone',
      'Whether a success led to misuse until you review post-sign-in activity',
      'Attribution of the source beyond IP and ASN reputation',
    ],
    outcomes: [
      { outcome: 'Benign authentication noise', meaning: 'Failures explained by user error, VPN, or stale credentials.', recommendedNextAction: 'Document the tested benign explanations and close.', reportLanguage: 'Sign-in failures were consistent with benign authentication noise; no attack pattern was supported.' },
      { outcome: 'Suspected password spray', meaning: 'Multi-user failure pattern from shared source, no confirmed success.', recommendedNextAction: 'Block or investigate the source, monitor targeted accounts.', reportLanguage: 'The failure pattern is consistent with password spraying; no successful authentication was identified.' },
      { outcome: 'Confirmed account compromise', meaning: 'Success after failures plus supporting follow-on activity.', recommendedNextAction: 'Reset credentials, revoke sessions, review MFA/CA, investigate scope.', reportLanguage: 'A successful sign-in following the failure cluster, with corroborating follow-on activity, supports account compromise.' },
      { outcome: 'Needs monitoring / additional evidence', meaning: 'Ambiguous pattern that neither confirms nor clears.', recommendedNextAction: 'Keep the case open with explicit evidence gaps.', reportLanguage: 'The activity remains ambiguous; the following evidence is required before classification.' },
    ],
    commonMistakes: [
      'Treating every impossible-travel alert as compromise',
      'Ignoring VPN context',
      'Not checking for a success after the failure cluster',
      'Not checking privileged accounts first',
    ],
    reportNote:
      'Describe the failure pattern (users, source, window), whether any success followed, how MFA/Conditional Access behaved, which benign explanations were tested, and what action was taken on affected accounts.',
    relatedCaseIds: ['case-impossible-travel'],
    relatedQueryHints: [
      'Review the “Failed sign-ins followed by a success” query in the identity sample case.',
    ],
    relatedSkills: ['identity security', 'sign-in log analysis', 'false-positive analysis'],
    visualTree: {
      start: {
        label: 'Suspicious sign-in or failed login cluster',
        summary: 'Separate authentication noise from password spraying and compromised credentials.',
      },
      evidence: {
        title: 'Collect first evidence',
        items: [
          'Entra ID sign-in logs',
          'Failed login counts',
          'Source IP / country / ASN',
          'Successful login after failures',
          'MFA result',
          'Conditional Access result',
          'User risk',
          'Privileged account involvement',
          'Device / browser / user agent',
        ],
      },
      nodes: [
        {
          id: 'spray-q1',
          type: 'question',
          title: 'Are many users failing from the same source?',
          description: 'Breadth across accounts is the defining spray pattern.',
          evidenceToCheck: ['Failure counts grouped by source', 'Time window'],
          branches: [
            { label: 'Yes', meaning: 'Possible password spray pattern.' },
            { label: 'No', meaning: 'Check single-account issue or normal authentication noise.' },
            { label: 'Unknown', meaning: 'Group by source IP / user / time window.' },
          ],
        },
        {
          id: 'spray-q2',
          type: 'question',
          title: 'Was there a successful login after failures?',
          description: 'A success inside the cluster is the moment it becomes an incident.',
          evidenceToCheck: ['Sign-in timeline per source'],
          branches: [
            { label: 'Yes', meaning: 'Prioritize account compromise investigation.' },
            { label: 'No', meaning: 'Possible blocked spray or noise.' },
            { label: 'Unknown', meaning: 'Collect the sign-in timeline.' },
          ],
        },
        {
          id: 'spray-q3',
          type: 'question',
          title: 'Was MFA challenged, failed, or approved?',
          description: 'Control results change both severity and next steps.',
          evidenceToCheck: ['MFA detail', 'Conditional Access result', 'Client app (legacy auth)'],
          branches: [
            { label: 'Suspicious MFA behavior', meaning: 'Check MFA fatigue / compromise risk.' },
            { label: 'MFA blocked / failed', meaning: 'Document prevented access.' },
            { label: 'No MFA / legacy auth', meaning: 'Higher risk — review controls.' },
          ],
        },
        {
          id: 'spray-q4',
          type: 'question',
          title: 'Are privileged accounts involved?',
          description: 'Privileged access multiplies impact.',
          evidenceToCheck: ['Directory roles / group membership'],
          branches: [
            { label: 'Yes', meaning: 'Escalate priority.' },
            { label: 'No', meaning: 'Continue user impact assessment.' },
            { label: 'Unknown', meaning: 'Identify account roles and groups.' },
          ],
        },
        {
          id: 'spray-out-noise',
          type: 'outcome',
          title: 'Benign authentication noise',
          description: 'Explained by VPN, travel, or stale credentials.',
          nextAction: 'Document the tested benign explanations and close.',
        },
        {
          id: 'spray-out-suspected',
          type: 'outcome',
          title: 'Suspected password spray',
          description: 'Multi-user pattern from a shared source.',
          nextAction: 'Block or investigate the source; monitor targets.',
        },
        {
          id: 'spray-out-blocked',
          type: 'outcome',
          title: 'Blocked password spray attempt',
          description: 'Pattern confirmed with controls holding.',
          nextAction: 'Document prevented access; verify control coverage.',
        },
        {
          id: 'spray-out-possible',
          type: 'outcome',
          title: 'Possible compromised account',
          description: 'Success after failures without confirmed follow-on yet.',
          nextAction: 'Reset credentials, revoke sessions, monitor.',
        },
        {
          id: 'spray-out-confirmed',
          type: 'outcome',
          title: 'Confirmed compromise',
          description: 'Only when follow-on activity supports it.',
          nextAction: 'Full IR: reset, revoke, scope, report.',
        },
      ],
      confidenceReminder:
        'Do not treat every failed login spike as compromise. Correlate source, success, MFA, user role, device, and follow-on activity.',
    },
  },

  // ===== Adversary View (defender-centered) =====
  {
    id: 'atlas-adv-password-spray',
    title: 'Password Spraying from Defender View',
    kind: 'tree',
    perspective: 'adversary-view',
    summary:
      'What password spraying looks like in defender telemetry, and the response decisions it should trigger.',
    scenario:
      'Attacker behavior pattern (high level only): try a small number of common passwords across many accounts to avoid obvious lockouts. This entry maps that behavior to defender visibility and response reasoning — it contains no commands, tools, or procedures.',
    roleAlignment: ['SOC Analyst', 'Detection Analyst', 'Identity Security'],
    skillLevel: 'intermediate',
    certMapping: ['Security+', 'SC-200', 'CySA+'],
    mitre: ['T1110.003 Password Spraying', 'T1078 Valid Accounts'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Account Management'],
    evidenceNeeded: [
      { name: 'Failed sign-ins across many users', whyItMatters: 'The core spray signature is breadth, not depth.', exampleSource: 'Entra ID sign-in logs' },
      { name: 'Shared source IP or range', whyItMatters: 'Common infrastructure across victims links the cluster.', exampleSource: 'Sign-in log enrichment' },
      { name: 'Occasional success after repeated failures', whyItMatters: 'The moment a spray becomes an incident.', exampleSource: 'Sign-in logs' },
      { name: 'MFA challenges and Conditional Access failures', whyItMatters: 'Shows which controls engaged and held.', exampleSource: 'Entra ID logs' },
      { name: 'Unusual country / ASN', whyItMatters: 'Deviates from the org baseline.', exampleSource: 'Sign-in logs' },
      { name: 'Privileged account targeting', whyItMatters: 'Raises priority regardless of success.', exampleSource: 'Directory roles' },
    ],
    detectionIdeas: [
      'Repeated failures across multiple accounts from the same source in a short window.',
      'A failure cluster followed by a success for any account in the cluster.',
      'Privileged accounts appearing inside a multi-user failure cluster.',
    ],
    responseDecisions: [
      'Block or investigate the shared source.',
      'Review every successful login near the cluster.',
      'Reset affected credentials where success or exposure is suspected.',
      'Enforce or verify MFA on targeted accounts.',
      'Review Conditional Access coverage and legacy authentication exposure.',
      'Document remaining uncertainty explicitly.',
    ],
    outcomes: [
      { outcome: 'Recognized and contained early', meaning: 'Cluster detected, no success, source blocked.', recommendedNextAction: 'Monitor for source rotation; verify control coverage.' },
      { outcome: 'Landed attempt identified', meaning: 'A success inside the cluster was caught and handled.', recommendedNextAction: 'Reset, revoke sessions, and scope follow-on activity.' },
    ],
    commonMistakes: [
      'Focusing on one user instead of the cross-account pattern',
      'Ignoring a successful login after a failed cluster',
      'Ignoring source reputation and context',
      'Assuming all failures are malicious without a baseline',
    ],
    reportNote:
      'Frame the finding as a behavior pattern: breadth of accounts, shared source, window, control results, and any success. Recommend identity hardening in defender terms.',
    relatedCaseIds: ['case-impossible-travel'],
    relatedQueryHints: ['Review the “Failed sign-ins followed by a success” query in the identity sample case.'],
    relatedSkills: ['identity security', 'detection reasoning'],
  },
  {
    id: 'atlas-adv-web-scanning',
    title: 'Web Scanning / Intrusion Attempts from Defender View',
    kind: 'tree',
    perspective: 'adversary-view',
    summary:
      'What web probing against public services looks like in logs, and how to decide between noise, attempted intrusion, and suspected compromise.',
    scenario:
      'Attacker behavior pattern (high level only): probe public web services for exposed paths, vulnerable components, or misconfigurations. This entry maps that behavior to defender visibility and response reasoning — it contains no target lists, techniques, or procedures.',
    roleAlignment: ['SOC Analyst', 'Security Operations Analyst', 'Vulnerability Management Analyst'],
    skillLevel: 'intermediate',
    certMapping: ['Security+', 'CySA+'],
    mitre: ['T1595 Active Scanning', 'T1190 Public-Facing Application'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Vulnerability Management'],
    evidenceNeeded: [
      { name: 'Unusual URL paths and error spikes', whyItMatters: 'Repeated 404/403/500 responses show probing breadth.', exampleSource: 'Web server logs' },
      { name: 'WAF events', whyItMatters: 'Rule hits summarize what was attempted and blocked.', exampleSource: 'WAF logs' },
      { name: 'Request spikes from one IP or ASN', whyItMatters: 'Rate and concentration separate scanners from users.', exampleSource: 'Web / firewall logs' },
      { name: 'Suspicious user agent patterns', whyItMatters: 'Automation often self-identifies or looks anomalous.', exampleSource: 'Web server logs' },
      { name: 'File upload attempts', whyItMatters: 'Upload probing is a higher-intent signal.', exampleSource: 'Web / WAF logs' },
      { name: 'New process spawned by the web service', whyItMatters: 'Server-side execution suggests the attempt landed.', exampleSource: 'EDR on the server' },
      { name: 'Outbound connections from the server', whyItMatters: 'A web server initiating unusual egress is a compromise signal.', exampleSource: 'Firewall / proxy logs' },
    ],
    detectionIdeas: [
      'High-rate probing against uncommon paths from a single source.',
      'A WAF alert combined with a suspicious server-side process or file write.',
      'A web error spike followed by an endpoint or network anomaly on the same server.',
    ],
    responseDecisions: [
      'Classify as scanning noise when there are no success indicators.',
      'Investigate as attempted intrusion when targeted, suspicious requests appear.',
      'Escalate when process, file, or outbound-network evidence suggests compromise.',
      'Review patch and exposure status of the targeted service.',
      'Document visibility limitations (e.g. encrypted traffic, missing server telemetry).',
    ],
    outcomes: [
      { outcome: 'Background scanning noise', meaning: 'Breadth without success indicators; internet baseline.', recommendedNextAction: 'No incident; consider rate controls and keep the baseline documented.' },
      { outcome: 'Attempted intrusion, no success evidence', meaning: 'Targeted requests observed, server-side telemetry clean.', recommendedNextAction: 'Verify patch status and monitoring coverage; document limits.' },
      { outcome: 'Suspected compromise', meaning: 'Server-side execution or unusual egress follows the probing.', recommendedNextAction: 'Contain, preserve evidence, and open incident response.' },
    ],
    commonMistakes: [
      'Overcalling every scan as compromise',
      'Ignoring server-side evidence',
      'Not checking outbound traffic from the server',
      'Not checking whether the targeted component is even present or patched',
    ],
    reportNote:
      'Separate probing volume from success evidence. State what server-side and egress telemetry was checked, the patch/exposure status of the target, and the classification with its confidence.',
    relatedCaseIds: ['case-internet-vuln'],
    relatedQueryHints: ['Review the “Confirm public exposure of the affected host” query in the vulnerability sample case.'],
    relatedSkills: ['log analysis', 'vulnerability management', 'detection reasoning'],
  },

  // ===== Playbooks =====
  {
    id: 'atlas-pb-powershell',
    title: 'Suspicious PowerShell Investigation Playbook',
    kind: 'playbook',
    perspective: 'defensive',
    summary: 'A reusable, practical investigation flow for PowerShell-related alerts.',
    scenario:
      'Use when an alert, hunt, or user report involves PowerShell or script-interpreter execution and you need a repeatable path from alert to defensible classification.',
    roleAlignment: ['SOC Analyst', 'Detection Analyst', 'Junior Incident Response'],
    skillLevel: 'beginner',
    certMapping: ['Security+', 'BTL1', 'SC-200'],
    mitre: ['T1059.001 PowerShell', 'T1204 User Execution'],
    evidenceNeeded: [
      { name: 'Process chain (parent → PowerShell → children)', whyItMatters: 'Establishes origin and follow-on activity.', exampleSource: 'EDR process events' },
      { name: 'Full command line and script-block logs', whyItMatters: 'Shows what actually executed.', exampleSource: 'Windows event logs' },
      { name: 'Network destinations after execution', whyItMatters: 'Staging/C2 check.', exampleSource: 'Proxy / DNS / firewall' },
      { name: 'File writes and persistence artifacts', whyItMatters: 'Foothold check.', exampleSource: 'EDR file / registry events' },
    ],
    decisionPoints: [
      { question: 'First check: who ran it, from what parent, on which device?', whyItMatters: 'Context filters most benign activity in minutes.' },
      { question: 'Decode any encoded command and preserve both forms.', whyItMatters: 'The decoded intent drives classification; preservation keeps it defensible.' },
      { question: 'Check network, file, and persistence follow-on in that order.', whyItMatters: 'Each adds independent confirmation and scoping leads.' },
      { question: 'Test the false-positive list before classifying.', whyItMatters: 'Admin tooling and deployment scripts are the most common explanations.' },
    ],
    falsePositives: [
      'Deployment and configuration-management tooling',
      'Sanctioned admin scripts and scheduled maintenance',
      'Security or backup agents invoking PowerShell',
    ],
    responseDecisions: [
      'Isolate the host if malicious execution is likely and business impact allows.',
      'Block identified network destinations at the proxy/firewall.',
      'Reset credentials used in the session if credential access is plausible.',
      'Verify remediation with a follow-up EDR/timeline review.',
    ],
    outcomes: [
      { outcome: 'Benign', meaning: 'Sanctioned context confirmed.', recommendedNextAction: 'Close with the benign explanation documented.' },
      { outcome: 'Suspicious, open', meaning: 'Risk factors without confirmation.', recommendedNextAction: 'Keep open with named evidence gaps.' },
      { outcome: 'Malicious', meaning: 'Corroborated by follow-on evidence.', recommendedNextAction: 'Contain, scope, remediate, verify.' },
    ],
    commonMistakes: [
      'Skipping script-block logs when the command line looks empty',
      'Containing before preserving volatile evidence',
      'Not writing down which false positives were tested',
    ],
    reportNote:
      'Record the process chain, decoded command intent, follow-on evidence checked (network/file/persistence), false positives tested, classification, and verification of any containment.',
    relatedCaseIds: ['case-ps-outlook'],
    relatedQueryHints: [
      'Review the “Office application spawning PowerShell” query (KQL/SPL/Elastic variants) in the phishing sample case.',
    ],
    relatedSkills: ['SOC triage', 'endpoint investigation'],
  },
  {
    id: 'atlas-pb-phishing',
    title: 'Phishing-to-Execution Investigation Playbook',
    kind: 'playbook',
    perspective: 'defensive',
    summary: 'A reusable flow from suspicious email to endpoint and identity follow-up.',
    scenario:
      'Use when a reported or detected phishing email may have progressed beyond delivery — to a click, credential entry, or endpoint execution.',
    roleAlignment: ['SOC Analyst', 'Security Operations Analyst', 'Junior Incident Response'],
    skillLevel: 'beginner',
    certMapping: ['Security+', 'BTL1', 'CySA+'],
    mitre: ['T1566 Phishing', 'T1204 User Execution'],
    evidenceNeeded: [
      { name: 'Email evidence (headers, sender, URL/attachment)', whyItMatters: 'Establishes the vector and campaign fingerprint.', exampleSource: 'Email gateway' },
      { name: 'User interaction evidence', whyItMatters: 'Click and open events bound the blast radius.', exampleSource: 'Proxy/DNS, user statement' },
      { name: 'Endpoint follow-up', whyItMatters: 'Execution check on the recipient host.', exampleSource: 'EDR telemetry' },
      { name: 'Identity follow-up', whyItMatters: 'Credential-entry check.', exampleSource: 'Entra ID sign-in logs' },
      { name: 'Other recipients of the same message', whyItMatters: 'Campaign scope.', exampleSource: 'Gateway campaign search' },
    ],
    decisionPoints: [
      { question: 'Confirm the vector: link, attachment, or credential-harvest page?', whyItMatters: 'Sets which follow-up path matters most.' },
      { question: 'Check user interaction before deep-diving the endpoint.', whyItMatters: 'No interaction usually means attempt-only.' },
      { question: 'Run endpoint follow-up on interaction hosts.', whyItMatters: 'Execution changes classification and response.' },
      { question: 'Run identity follow-up for credential entry.', whyItMatters: 'Credential exposure needs resets even without endpoint impact.' },
      { question: 'Scope: search for the same message across all mailboxes.', whyItMatters: 'Campaigns are rarely single-recipient.' },
    ],
    falsePositives: [
      'Awareness-simulation campaigns',
      'Legitimate notification services with tracking links',
    ],
    responseDecisions: [
      'Quarantine or purge the campaign across mailboxes.',
      'Reset credentials and revoke sessions where entry is suspected.',
      'Isolate endpoints with confirmed execution.',
      'Block sender/URL indicators at gateway and proxy.',
    ],
    outcomes: [
      { outcome: 'Attempt only', meaning: 'Delivered but no interaction.', recommendedNextAction: 'Purge, block, document scope search.' },
      { outcome: 'Clicked, clean follow-up', meaning: 'Interaction without confirmed impact.', recommendedNextAction: 'Monitor; document limits.' },
      { outcome: 'Credential exposure', meaning: 'Entry supported by evidence.', recommendedNextAction: 'Reset, revoke, review sign-ins.' },
      { outcome: 'Execution / compromise', meaning: 'Endpoint evidence confirms follow-on.', recommendedNextAction: 'Contain and escalate to IR.' },
    ],
    commonMistakes: [
      'Treating email triage as complete without endpoint and identity checks',
      'Forgetting the campaign-scope search',
      'Not preserving the original message before purge',
    ],
    reportNote:
      'Document the vector, interaction boundary, endpoint and identity results, campaign scope, actions taken (purge/reset/isolate), and remaining uncertainty.',
    relatedCaseIds: ['case-ps-outlook'],
    relatedQueryHints: ['Review the phishing sample case Query Workbook for post-click execution queries.'],
    relatedSkills: ['email-to-endpoint investigation', 'report writing'],
  },
  {
    id: 'atlas-pb-password-spray',
    title: 'Password Spray / Suspicious Sign-in Investigation Playbook',
    kind: 'playbook',
    perspective: 'defensive',
    summary: 'A reusable flow for suspicious login clusters and possible password spray.',
    scenario:
      'Use when sign-in monitoring shows failure clusters, impossible travel, or unfamiliar-location alerts that may represent password spraying or compromised credentials.',
    roleAlignment: ['SOC Analyst', 'Identity Security', 'Detection Analyst'],
    skillLevel: 'intermediate',
    certMapping: ['Security+', 'SC-200'],
    mitre: ['T1110.003 Password Spraying', 'T1078 Valid Accounts'],
    evidenceNeeded: [
      { name: 'Sign-in evidence (failures, successes, timestamps)', whyItMatters: 'Core pattern data.', exampleSource: 'Entra ID sign-in logs' },
      { name: 'Source/IP/user clustering', whyItMatters: 'Separates spray from isolated user error.', exampleSource: 'Log aggregation' },
      { name: 'MFA / Conditional Access results', whyItMatters: 'Shows whether controls held.', exampleSource: 'Entra ID logs' },
      { name: 'Privileged account list', whyItMatters: 'Priority routing.', exampleSource: 'Directory roles' },
    ],
    decisionPoints: [
      { question: 'Cluster the failures: many users / one source, or one user / many attempts?', whyItMatters: 'Distinguishes spray from targeted guessing or noise.' },
      { question: 'Hunt for any success inside or near the cluster.', whyItMatters: 'The success is the incident.' },
      { question: 'Check MFA / Conditional Access outcomes on successes.', whyItMatters: 'Held controls change severity and next steps.' },
      { question: 'Check privileged accounts against the target list first.', whyItMatters: 'Impact prioritization.' },
      { question: 'Test false positives: VPN, travel, stale credentials, service accounts.', whyItMatters: 'Most sign-in alerts have benign explanations.' },
    ],
    falsePositives: [
      'VPN egress making users appear foreign',
      'Travel and time-zone artifacts',
      'Stale saved passwords and password-manager retries',
      'Misconfigured service accounts',
    ],
    responseDecisions: [
      'Block or challenge the shared source where supported.',
      'Reset credentials and revoke sessions for suspected-compromised accounts.',
      'Enforce/verify MFA and review Conditional Access coverage.',
      'Restrict legacy authentication where it contributed.',
    ],
    outcomes: [
      { outcome: 'Benign noise', meaning: 'Explained by tested false positives.', recommendedNextAction: 'Close with explanations documented.' },
      { outcome: 'Spray without success', meaning: 'Pattern confirmed, no landed attempt.', recommendedNextAction: 'Block source, monitor targets, verify controls.' },
      { outcome: 'Compromise', meaning: 'Success plus follow-on activity.', recommendedNextAction: 'Reset, revoke, scope, and report.' },
    ],
    commonMistakes: [
      'Closing on the alert user without checking the wider cluster',
      'Skipping the success-after-failures hunt',
      'No verification step after resets (re-check sign-ins)',
    ],
    reportNote:
      'Document the cluster shape, success analysis, control outcomes, false positives tested, actions taken, and the verification that resets/blocks were effective.',
    relatedCaseIds: ['case-impossible-travel'],
    relatedQueryHints: ['Review the “Failed sign-ins followed by a success” query in the identity sample case.'],
    relatedSkills: ['identity security', 'remediation verification'],
  },
]
