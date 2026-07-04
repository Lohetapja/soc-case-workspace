import type { SectionId } from '../types'

export interface NavItem {
  id: SectionId
  label: string
  /** One-line description shown on the overview cards. */
  description: string
}

export interface NavGroup {
  /** Short uppercase group header shown in the sidebar. */
  title: string
  items: NavItem[]
}

/**
 * The workspace sections, grouped for sidebar scanability. Static presentation
 * data only — no case logic lives here. Routes/pages are unchanged; grouping is
 * purely visual information architecture.
 */
export const navGroups: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview', description: 'Project summary and starting point.' },
      { id: 'search', label: 'Search', description: 'Find anything across your local cases.' },
      { id: 'samples', label: 'Sample Cases', description: 'Load a guided synthetic demo case to explore.' },
      { id: 'guide', label: 'Analyst Guide', description: 'Short practical guidance for SOC case writing.' },
    ],
  },
  {
    title: 'Investigation',
    items: [
      { id: 'cases', label: 'Cases', description: 'Build and assess structured investigations.' },
      { id: 'evidence', label: 'Evidence', description: 'Review collected evidence across all cases.' },
      { id: 'timeline', label: 'Timeline', description: 'Review investigation events chronologically.' },
      { id: 'journal', label: 'Decision Journal', description: 'Review analyst questions and decisions.' },
      { id: 'graph', label: 'Investigation Visuals', description: 'Explore flow in Artifact Map or relationships in Case Graph.' },
    ],
  },
  {
    title: 'Analysis & Mapping',
    items: [
      { id: 'mitre', label: 'MITRE ATT&CK Mapping', description: 'Review analyst-authored ATT&CK mappings.' },
    ],
  },
  {
    title: 'Decision Atlas',
    items: [
      { id: 'atlas', label: 'Decision Atlas', description: 'Reusable analyst reasoning paths for common scenarios.' },
    ],
  },
  {
    title: 'Outputs',
    items: [
      { id: 'reports', label: 'Reports', description: 'Preview, copy, or download a Markdown report.' },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'settings', label: 'Settings', description: 'Back up, restore, or reset your local data.' },
    ],
  },
]

/** Flat list in sidebar order (used by the Overview section cards). */
export const navItems: NavItem[] = navGroups.flatMap((group) => group.items)
