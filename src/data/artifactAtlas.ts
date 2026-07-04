/**
 * Artifact Atlas: a defensive analyst / threat-hunter reference library.
 *
 * For each common security artifact it answers the interview-style questions:
 * where do I see it, what fields matter, what looks suspicious, what benign
 * explanations exist, what do I check next, what can I prove, and what can I not
 * prove yet.
 *
 * SAFETY BOUNDARY: this is a defender reference. It describes where artifacts
 * appear and how to reason about them. It contains no payloads, no commands, no
 * exploit steps, and no bypass instructions. Static seeded data.
 */

export type ArtifactCategory = 'Endpoint' | 'Identity' | 'Network' | 'Vulnerability'

export interface ArtifactAtlasEntry {
  id: string
  title: string
  category: ArtifactCategory
  /** One line: what question this artifact helps an analyst answer. */
  helpsAnswer: string
  whereToSee: string[]
  toolsLogs: string[]
  fieldsToInspect: string[]
  suspiciousSigns: string[]
  benignExplanations: string[]
  nextChecks: string[]
  /** What this artifact alone can establish. */
  canProve: string[]
  /** What it cannot establish on its own — needs corroboration. */
  cannotProveYet: string[]
  interviewNote: string
  reportWording: string
  confidenceReminder: string
  relatedCaseIds?: string[]
  relatedQueryHints?: string[]
  mitre?: string[]
  frameworkTags?: string[]
  /** Learning paths this artifact helps practice — not a certification claim. */
  trainingRelevance?: string[]
}

export const ARTIFACT_ATLAS_INTRO =
  'A defensive reference for reading common security artifacts. For each one: where it appears, which fields to inspect, what looks suspicious, what could be benign, and what to check next. It describes how to reason about artifacts — it contains no payloads, commands, or exploit steps.'

export const ARTIFACT_CATEGORY_ORDER: ArtifactCategory[] = ['Endpoint', 'Identity', 'Network', 'Vulnerability']

export const artifactAtlas: ArtifactAtlasEntry[] = [
  {
    id: 'artifact-file-location',
    title: 'Suspicious file location',
    category: 'Endpoint',
    helpsAnswer: 'Is this file living somewhere a legitimate program normally would?',
    whereToSee: ['EDR file and process events', 'Alert file path field', 'Endpoint directory listings'],
    toolsLogs: ['EDR / XDR console', 'Sysmon Event ID 11 (file create)', 'Windows Security event logs'],
    fieldsToInspect: ['Full path', 'Parent folder', 'File name and extension', 'Owner / creating process', 'Creation time'],
    suspiciousSigns: [
      'Executables running from user-writable temp, Downloads, or public folders',
      'Program pretending to be a system binary but not in a system path',
      'Random or look-alike file names near real system tools',
    ],
    benignExplanations: [
      'Installers and updaters stage files in temp during setup',
      'Developer, admin, or portable tools legitimately run from user folders',
      'Backup and sync clients touch many locations',
    ],
    nextChecks: ['Confirm the signing publisher', 'Check the parent-child process chain', 'Compare the hash against reputation'],
    canProve: ['Where the file is and which process created it', 'When it appeared on disk'],
    cannotProveYet: ['Whether the file is actually malicious', 'How it arrived on the host'],
    interviewNote: 'Location is a prompt to look closer, not a verdict. Pair it with signer, hash, and parent process before you conclude.',
    reportWording: 'Executable observed running from a user-writable path, which is unusual for a legitimate system component. Validated against signer and hash before classification.',
    confidenceReminder: 'Path alone is weak evidence. It raises or lowers suspicion but does not prove intent.',
    relatedCaseIds: ['case-malware-edr', 'case-ps-outlook'],
    relatedQueryHints: ['Filter process creation where the image path is under a user-writable directory.'],
    mitre: ['T1036 Masquerading', 'T1074 Data Staged'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Malware Defenses'],
    trainingRelevance: ['Security+', 'BTL1', 'CySA+'],
  },
  {
    id: 'artifact-file-metadata',
    title: 'File properties and metadata',
    category: 'Endpoint',
    helpsAnswer: 'Does this file describe itself honestly?',
    whereToSee: ['File properties / details tab', 'EDR file metadata', 'Threat-intel enrichment fields'],
    toolsLogs: ['EDR / XDR file view', 'File metadata in the SIEM', 'Sandbox report metadata'],
    fieldsToInspect: ['Original file name', 'Company / product name', 'Version info', 'Compile timestamp', 'File size vs expectation'],
    suspiciousSigns: [
      'Original file name that does not match the current file name',
      'Blank or copied version info impersonating a known vendor',
      'Compile time that is very recent or clearly falsified',
    ],
    benignExplanations: [
      'Legitimate software is sometimes renamed by admins or packagers',
      'Small utilities often ship with sparse metadata',
      'Internal or custom tools may have no version info at all',
    ],
    nextChecks: ['Cross-check original name against the signer', 'Pivot on the hash', 'Look for the same metadata across other hosts'],
    canProve: ['What the file claims about itself', 'Whether the stated identity is internally consistent'],
    cannotProveYet: ['Whether the metadata is truthful', 'Whether the file behaves as it claims'],
    interviewNote: 'Metadata is attacker-controllable. Treat mismatches as leads, and lean on the signature and behavior to decide.',
    reportWording: 'File metadata showed a mismatch between the original and on-disk names; corroborated with signer and behavioral telemetry before reaching a conclusion.',
    confidenceReminder: 'Metadata can be forged. Consistency is reassuring; inconsistency is a lead, not proof.',
    relatedCaseIds: ['case-malware-edr'],
    relatedQueryHints: ['Compare declared original file name against the observed process name.'],
    mitre: ['T1036 Masquerading', 'T1588 Obtain Capabilities'],
    frameworkTags: ['NIST CSF: Detect'],
    trainingRelevance: ['Security+', 'CySA+', 'BTL1'],
  },
  {
    id: 'artifact-process-chain',
    title: 'Parent-child process chain',
    category: 'Endpoint',
    helpsAnswer: 'Did the right kind of program start this process?',
    whereToSee: ['EDR process tree', 'Sysmon Event ID 1 (process create)', 'Alert process lineage'],
    toolsLogs: ['EDR / XDR process tree', 'Sysmon process events', 'Windows Security 4688'],
    fieldsToInspect: ['Parent process', 'Grandparent process', 'Child process', 'User context', 'Integrity / privilege level'],
    suspiciousSigns: [
      'Office apps, browsers, or mail clients spawning script or shell interpreters',
      'Service or system processes launching interactive tools unexpectedly',
      'A long chain that ends in a scripting engine or living-off-the-land binary',
    ],
    benignExplanations: [
      'Management and deployment tools legitimately spawn scripts',
      'Developer workflows launch shells from editors and terminals',
      'Login scripts and scheduled maintenance create predictable chains',
    ],
    nextChecks: ['Read the child command line', 'Check what the child did next (files, network)', 'Confirm the user and device role'],
    canProve: ['Which process started which', 'The user and privilege context of the chain'],
    cannotProveYet: ['Whether the activity was authorized', 'Whether the parent itself was compromised'],
    interviewNote: 'The classic tell is a document or browser parenting a shell. State the expected parent for that program and explain why this one deviates.',
    reportWording: 'Process lineage showed a productivity application spawning a scripting interpreter, a pattern inconsistent with normal use of that application on this device.',
    confidenceReminder: 'A suspicious parent raises priority but still needs command-line and follow-on evidence to classify.',
    relatedCaseIds: ['case-ps-outlook'],
    relatedQueryHints: ['Surface script interpreters whose parent is an office or browser process.'],
    mitre: ['T1059 Command and Scripting Interpreter', 'T1204 User Execution'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Malware Defenses'],
    trainingRelevance: ['Security+', 'BTL1', 'CySA+', 'SC-200'],
  },
  {
    id: 'artifact-powershell-cmdline',
    title: 'PowerShell command line',
    category: 'Endpoint',
    helpsAnswer: 'Is this command doing normal administration or hiding what it does?',
    whereToSee: ['Process creation command line', 'PowerShell script-block logs', 'EDR command-line field'],
    toolsLogs: ['Windows PowerShell / Script Block logging (4104)', 'Sysmon / 4688 command line', 'EDR process detail'],
    fieldsToInspect: ['Execution flags', 'Encoding or hidden-window indicators', 'Download or remote-fetch style arguments', 'Referenced paths and URLs'],
    suspiciousSigns: [
      'Encoded or heavily obfuscated command content',
      'Hidden-window flags combined with execution-policy override indicators',
      'Commands that fetch and run remote content',
    ],
    benignExplanations: [
      'Admins and installers legitimately use encoded arguments for quoting',
      'Configuration management runs long non-interactive commands routinely',
      'Some vendor agents wrap PowerShell for setup tasks',
    ],
    nextChecks: ['Decode and document what actually ran', 'Check for resulting network or file activity', 'Confirm whether the account is an admin/automation identity'],
    canProve: ['What text was passed to the interpreter', 'Whether obfuscation was used'],
    cannotProveYet: ['The full intent behind the command', 'Whether execution succeeded or was blocked'],
    interviewNote: 'Say plainly: obfuscation is rarely needed for legitimate admin work. Decode it, then judge by what it does, not just that it is encoded.',
    reportWording: 'Recovered and documented the executed PowerShell content; command used obfuscation consistent with an attempt to hinder review, corroborated by follow-on telemetry.',
    confidenceReminder: 'Encoding raises suspicion but is not proof. Decode and correlate before classifying.',
    relatedCaseIds: ['case-ps-outlook'],
    relatedQueryHints: ['Flag interpreter launches with encoding or execution-policy override indicators.'],
    mitre: ['T1059.001 PowerShell', 'T1027 Obfuscated Files or Information'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Malware Defenses'],
    trainingRelevance: ['BTL1', 'CySA+', 'SC-200'],
  },
  {
    id: 'artifact-persistence-location',
    title: 'Persistence location',
    category: 'Endpoint',
    helpsAnswer: 'Is something arranging to run again after reboot or logon?',
    whereToSee: ['Autorun locations', 'EDR persistence / autoruns view', 'Registry and startup folder events'],
    toolsLogs: ['EDR autoruns inventory', 'Sysmon registry events (12-14)', 'Windows event logs'],
    fieldsToInspect: ['Autorun entry name', 'Referenced binary or script', 'Trigger (logon, boot, event)', 'Creating user and time'],
    suspiciousSigns: [
      'A new autorun pointing at a user-writable or unusual path',
      'Persistence created shortly after a suspicious execution',
      'Entry name that imitates a legitimate service or update task',
    ],
    benignExplanations: [
      'Software legitimately registers updaters and helpers at install time',
      'Admins deploy startup scripts through management tools',
      'Vendor agents create scheduled or logon persistence by design',
    ],
    nextChecks: ['Trace the referenced binary (signer, hash, path)', 'Correlate creation time with other activity', 'Check whether the same persistence appears fleet-wide'],
    canProve: ['That a mechanism exists to re-run something', 'What it points at and when it was created'],
    cannotProveYet: ['Whether the persistence is malicious', 'Whether it has executed since creation'],
    interviewNote: 'Persistence is a stage, not a verdict. Tie it to what created it and what it launches before you escalate.',
    reportWording: 'Identified a newly created autorun entry referencing an unsigned binary in a user-writable path, created within minutes of the suspicious execution.',
    confidenceReminder: 'The existence of persistence proves capability to re-run, not that harm has occurred.',
    relatedCaseIds: ['case-malware-edr', 'case-suspicious-admin'],
    relatedQueryHints: ['List new autorun/registry-run entries created in the alert window.'],
    mitre: ['T1547 Boot or Logon Autostart Execution', 'T1053 Scheduled Task/Job'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Account and Access Management'],
    trainingRelevance: ['BTL1', 'CySA+', 'SC-200'],
  },
  {
    id: 'artifact-network-connection',
    title: 'Network connection from a suspicious process',
    category: 'Network',
    helpsAnswer: 'Did this process reach out, and does that destination make sense?',
    whereToSee: ['EDR network events', 'Firewall / proxy / DNS logs', 'Netflow or connection records'],
    toolsLogs: ['EDR network telemetry', 'Proxy and firewall logs', 'DNS resolution logs'],
    fieldsToInspect: ['Destination IP / domain', 'Port and protocol', 'Bytes in / out', 'Connection timing and regularity', 'Process making the connection'],
    suspiciousSigns: [
      'A local-only tool suddenly making outbound connections',
      'Regular beacon-like intervals to a low-reputation destination',
      'Large outbound transfer inconsistent with the process role',
    ],
    benignExplanations: [
      'Update checks and telemetry are periodic and outbound by design',
      'Cloud sync and backup produce large steady transfers',
      'Corporate proxies and CDNs make destinations look unfamiliar',
    ],
    nextChecks: ['Check destination reputation and ownership', 'See which other hosts contacted it', 'Correlate with the process and preceding execution'],
    canProve: ['That a process connected to a destination', 'The volume and timing of the traffic'],
    cannotProveYet: ['What was sent inside encrypted traffic', 'Whether the destination is attacker-controlled'],
    interviewNote: 'Separate the connection from its meaning. You can prove contact and volume; content and intent usually need more sources.',
    reportWording: 'Observed periodic outbound connections from a process to a low-reputation destination, with timing consistent with automated check-in rather than user activity.',
    confidenceReminder: 'Encrypted traffic hides content. Pattern and reputation guide priority, not certainty.',
    relatedCaseIds: ['case-malware-edr', 'case-cloud-exfil-sharing'],
    relatedQueryHints: ['Group outbound connections by process and destination to spot regular intervals.'],
    mitre: ['T1071 Application Layer Protocol', 'T1041 Exfiltration Over C2 Channel'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Network Monitoring and Defense'],
    trainingRelevance: ['Security+', 'BTL1', 'CySA+'],
  },
  {
    id: 'artifact-signature-publisher',
    title: 'Digital signature / publisher',
    category: 'Endpoint',
    helpsAnswer: 'Is this file signed, by whom, and is the signature actually valid?',
    whereToSee: ['File digital-signature details', 'EDR signer / certificate fields', 'Alert enrichment'],
    toolsLogs: ['EDR / XDR signer view', 'Certificate details in the SIEM', 'Sandbox signer report'],
    fieldsToInspect: ['Signed vs unsigned', 'Signer / publisher name', 'Signature validity', 'Certificate issuer and dates'],
    suspiciousSigns: [
      'Unsigned executable where the real vendor always signs',
      'Invalid, expired, or revoked signature',
      'Publisher name that imitates a known vendor with slight differences',
    ],
    benignExplanations: [
      'Small internal tools and scripts are frequently unsigned',
      'Older builds may carry expired but legitimately issued certificates',
      'Some legitimate vendors sign with unfamiliar corporate entities',
    ],
    nextChecks: ['Confirm the signer against the expected vendor', 'Pivot on the hash for reputation', 'Check whether other signed files share the certificate'],
    canProve: ['Whether the file is signed and if that signature validates', 'Which entity signed it'],
    cannotProveYet: ['That a valid signature means the file is safe', 'That an unsigned file is malicious'],
    interviewNote: 'A valid signature raises trust but is not immunity. Name the expected publisher and explain the deviation you see.',
    reportWording: 'File was unsigned despite the impersonated vendor consistently signing releases; treated as a strong indicator pending hash and behavioral review.',
    confidenceReminder: 'Signing status shifts trust up or down; it does not settle the verdict by itself.',
    relatedCaseIds: ['case-malware-edr'],
    relatedQueryHints: ['Filter executions to unsigned or invalidly signed images in sensitive paths.'],
    mitre: ['T1036 Masquerading', 'T1553 Subvert Trust Controls'],
    frameworkTags: ['NIST CSF: Protect', 'CIS: Malware Defenses'],
    trainingRelevance: ['Security+', 'CySA+', 'BTL1'],
  },
  {
    id: 'artifact-hashes',
    title: 'File hashes',
    category: 'Endpoint',
    helpsAnswer: 'Have we seen this exact file before, and what is its reputation?',
    whereToSee: ['EDR file hash fields', 'Alert IOC section', 'Threat-intel enrichment'],
    toolsLogs: ['EDR / XDR hash lookup', 'SIEM IOC enrichment', 'Internal reputation lists'],
    fieldsToInspect: ['SHA-256 (preferred)', 'Prevalence in the environment', 'First-seen / last-seen', 'External reputation verdicts'],
    suspiciousSigns: [
      'Hash flagged as known-bad by reliable sources',
      'Extremely rare file seen on a single host only',
      'First-seen time that coincides with the incident',
    ],
    benignExplanations: [
      'New legitimate software is also rare and recently first-seen',
      'Custom internal builds will never match public reputation',
      'Reputation sources can lag or disagree',
    ],
    nextChecks: ['Search the hash across all hosts', 'Combine with signer and path context', 'Treat a single vendor verdict cautiously'],
    canProve: ['That two files are byte-identical', 'Whether this exact file is known elsewhere'],
    cannotProveYet: ['That an unknown hash is safe', 'Intent — a hash identifies, it does not explain'],
    interviewNote: 'Prefer SHA-256 and prevalence. "Rare" is a lead, not a conviction; explain how you corroborate a hash verdict.',
    reportWording: 'File hash matched multiple reputable threat-intel sources as known-malicious and was present on a single host, consistent with a targeted rather than broad event.',
    confidenceReminder: 'A hash is a precise identifier but a blunt judge of intent. Corroborate reputation.',
    relatedCaseIds: ['case-malware-edr'],
    relatedQueryHints: ['Count distinct hosts per file hash to gauge prevalence.'],
    mitre: ['T1588 Obtain Capabilities'],
    frameworkTags: ['NIST CSF: Detect'],
    trainingRelevance: ['Security+', 'BTL1', 'CySA+'],
  },
  {
    id: 'artifact-scheduled-task',
    title: 'Scheduled task',
    category: 'Endpoint',
    helpsAnswer: 'Is a scheduled job set up to run something on a trigger or interval?',
    whereToSee: ['Scheduled task inventory', 'Task creation / update events', 'EDR persistence view'],
    toolsLogs: ['Task Scheduler operational logs (4698 create)', 'EDR autoruns', 'Sysmon events'],
    fieldsToInspect: ['Task name and folder', 'Action / referenced program', 'Trigger (time, logon, event)', 'Run-as account', 'Author and creation time'],
    suspiciousSigns: [
      'Task launching a script or tool from a user-writable path',
      'Name imitating a Windows or vendor maintenance task',
      'Task created right after suspicious activity, running as SYSTEM',
    ],
    benignExplanations: [
      'Windows and vendors ship many legitimate maintenance tasks',
      'Admins deploy tasks for backups, updates, and cleanup',
      'Software installers create helper tasks routinely',
    ],
    nextChecks: ['Inspect the referenced program (signer, hash, path)', 'Confirm the author against change management', 'Check for the same task across the fleet'],
    canProve: ['That a task exists with a defined trigger and action', 'Who created it and when'],
    cannotProveYet: ['Whether it is authorized', 'Whether its action is malicious'],
    interviewNote: 'Scheduled tasks are dual-use. Anchor on the referenced binary and the author, not the task name.',
    reportWording: 'A scheduled task running as SYSTEM referenced an unsigned binary and was created outside any change window, warranting containment and review.',
    confidenceReminder: 'A task proves scheduling, not harm. Judge it by what it runs and who made it.',
    relatedCaseIds: ['case-suspicious-admin'],
    relatedQueryHints: ['List scheduled-task creation events in the incident window with their actions.'],
    mitre: ['T1053.005 Scheduled Task', 'T1543 Create or Modify System Process'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Account and Access Management'],
    trainingRelevance: ['BTL1', 'CySA+', 'SC-200'],
  },
  {
    id: 'artifact-run-key',
    title: 'Registry Run key',
    category: 'Endpoint',
    helpsAnswer: 'Is a registry autostart set to launch something at logon?',
    whereToSee: ['Run / RunOnce registry locations', 'Registry modification events', 'EDR autoruns view'],
    toolsLogs: ['Sysmon registry events (13)', 'EDR autoruns inventory', 'Windows event logs'],
    fieldsToInspect: ['Value name', 'Value data (target path/command)', 'Hive (machine vs user)', 'Modifying process and time'],
    suspiciousSigns: [
      'New Run value pointing to a temp or user-writable path',
      'Value data referencing a script interpreter with arguments',
      'Entry added by an unexpected process shortly after execution',
    ],
    benignExplanations: [
      'Many legitimate apps register launch-at-logon helpers',
      'User preferences and sync clients add Run values',
      'Admin scripts and GPO configure autostart entries',
    ],
    nextChecks: ['Resolve and inspect the referenced target', 'Correlate with the modifying process', 'Check whether the value is unique to this host'],
    canProve: ['That an autostart value exists and what it references', 'When and by what it was written'],
    cannotProveYet: ['Whether it is malicious', 'Whether it has run yet'],
    interviewNote: 'Run keys are a well-known persistence spot but also heavily used by benign software. Follow the target, not the location.',
    reportWording: 'A logon Run value referencing a script in a temporary directory was written by a suspicious process, consistent with persistence setup.',
    confidenceReminder: 'A Run key shows intent to persist, not that damage has occurred.',
    relatedCaseIds: ['case-malware-edr', 'case-suspicious-admin'],
    relatedQueryHints: ['Surface new Run/RunOnce values written during the incident window.'],
    mitre: ['T1547.001 Registry Run Keys / Startup Folder'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Malware Defenses'],
    trainingRelevance: ['BTL1', 'CySA+', 'SC-200'],
  },
  {
    id: 'artifact-entra-signin',
    title: 'Entra ID sign-in artifact',
    category: 'Identity',
    helpsAnswer: 'Does this sign-in look like the real user, and was it actually allowed?',
    whereToSee: ['Entra ID sign-in logs', 'Conditional Access evaluation', 'SIEM identity events'],
    toolsLogs: ['Entra ID sign-in logs', 'Conditional Access / MFA results', 'Identity protection risk events'],
    fieldsToInspect: ['User and result (success/failure)', 'IP, location, and ASN', 'Application and client', 'MFA status', 'Conditional Access outcome', 'Device / compliance state'],
    suspiciousSigns: [
      'Success from an unusual country or hosting/VPN provider',
      'Impossible travel between two sign-ins',
      'Legacy-auth or token use that avoids an MFA prompt',
      'A spray pattern: many users, few attempts each',
    ],
    benignExplanations: [
      'Travel, VPN, and mobile networks shift location and ASN',
      'New devices and app onboarding cause first-time patterns',
      'Corporate egress can make many users share one IP',
    ],
    nextChecks: ['Confirm whether MFA actually satisfied', 'Check what the session did after sign-in', 'Compare against the user’s normal locations and devices'],
    canProve: ['That an authentication occurred and its result', 'The IP, app, and MFA/Conditional Access outcome'],
    cannotProveYet: ['Whether the legitimate user was truly present', 'Whether a successful sign-in led to misuse'],
    interviewNote: 'A successful sign-in is not the same as authorized access. Always check whether MFA was genuinely satisfied and what the session did next.',
    reportWording: 'Sign-in succeeded from an atypical location and ASN for this user; MFA satisfaction and subsequent session activity were reviewed before classification.',
    confidenceReminder: 'Location and success alone are weak. MFA context and post-sign-in behavior carry the weight.',
    relatedCaseIds: ['case-impossible-travel'],
    relatedQueryHints: ['Correlate sign-in success by user with location, ASN, and MFA result.'],
    mitre: ['T1078 Valid Accounts', 'T1110 Brute Force'],
    frameworkTags: ['NIST CSF: Detect', 'CIS: Account and Access Management'],
    trainingRelevance: ['SC-200', 'Security+', 'BTL1'],
  },
  {
    id: 'artifact-vuln-finding',
    title: 'Vulnerability scanner finding',
    category: 'Vulnerability',
    helpsAnswer: 'Is this finding real, exploitable here, and does exposure justify urgency?',
    whereToSee: ['Vulnerability scanner report', 'Asset inventory', 'Ticketing / tracker'],
    toolsLogs: ['Vulnerability management platform', 'Asset and CMDB records', 'Exposure / attack-surface data'],
    fieldsToInspect: ['CVE and severity (CVSS)', 'Affected asset and service', 'Exposure (internet-facing?)', 'Patch / fix availability', 'Detection confidence', 'Business criticality'],
    suspiciousSigns: [
      'Critical severity on an internet-facing production asset',
      'Known-exploited vulnerability with public activity',
      'Finding on a system holding sensitive data',
    ],
    benignExplanations: [
      'Scanner false positives from version banners or back-ported fixes',
      'Compensating controls already reduce real exposure',
      'Asset is isolated, decommissioned, or not actually running the service',
    ],
    nextChecks: ['Validate the finding on the asset', 'Confirm real exposure and reachability', 'Assign an owner and track remediation to verified'],
    canProve: ['That a scanner reported a condition on an asset', 'Its stated severity and exposure inputs'],
    cannotProveYet: ['That it is exploitable in this environment', 'That it has been exploited'],
    interviewNote: 'Reviewers want severity vs exposure vs business risk, not just a CVSS number. Say how you would validate before raising the alarm.',
    reportWording: 'Validated a critical, internet-facing finding on a business-critical asset, prioritized by exposure and confirmed exploitability, and tracked remediation to verified closure.',
    confidenceReminder: 'A scanner result is a claim to validate. Severity guides triage; exposure and validation drive action.',
    relatedCaseIds: ['case-internet-vuln'],
    relatedQueryHints: ['Rank findings by severity weighted against internet exposure and asset criticality.'],
    mitre: ['T1190 Exploit Public-Facing Application'],
    frameworkTags: ['NIST CSF: Identify', 'CIS: Continuous Vulnerability Management', 'ISO 27001: A.12.6'],
    trainingRelevance: ['Security+', 'CySA+'],
  },
]
