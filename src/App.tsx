import { lazy, Suspense, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { AppFooter } from './components/AppFooter'
import { Sidebar } from './components/Sidebar'
import { OverviewPage } from './pages/OverviewPage'
import { SampleCasesPage } from './pages/SampleCasesPage'
import { CasesPage } from './pages/CasesPage'
import { CaseGraphPage } from './pages/CaseGraphPage'
import { useAppearanceSettings } from './hooks/useAppearanceSettings'
import type { SectionId } from './types'

// The first-visit path (Overview, Sample Cases, Cases, Investigation Visuals) is
// loaded statically. The remaining sections — including the report/HTML export
// builders, search index, and settings snapshot logic — load on demand using the
// same React.lazy pattern as the Case Graph, keeping the initial bundle small.
const SearchPage = lazy(() => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })))
const AnalystGuidePage = lazy(() => import('./pages/AnalystGuidePage').then((m) => ({ default: m.AnalystGuidePage })))
const EvidencePage = lazy(() => import('./pages/EvidencePage').then((m) => ({ default: m.EvidencePage })))
const TimelinePage = lazy(() => import('./pages/TimelinePage').then((m) => ({ default: m.TimelinePage })))
const DecisionJournalPage = lazy(() => import('./pages/DecisionJournalPage').then((m) => ({ default: m.DecisionJournalPage })))
const MitreMappingPage = lazy(() => import('./pages/MitreMappingPage').then((m) => ({ default: m.MitreMappingPage })))
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })))
const ReadOnlyCasePage = lazy(() => import('./pages/ReadOnlyCasePage').then((m) => ({ default: m.ReadOnlyCasePage })))
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const DecisionAtlasPage = lazy(() => import('./pages/DecisionAtlasPage').then((m) => ({ default: m.DecisionAtlasPage })))

/**
 * App shell: header + sidebar + main content. Navigation is simple local state
 * (no router dependency yet — see docs/DECISIONS.md). A shared `activeCaseId`
 * links the Cases detail workspace and the Case Graph to the same case.
 */
export default function App() {
  const [section, setSection] = useState<SectionId>('overview')
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const appearance = useAppearanceSettings()

  function navigate(target: SectionId) {
    // Selecting "Cases" from the nav always returns to the list.
    if (target === 'cases') setActiveCaseId(null)
    setSection(target)
    setMobileNavOpen(false)
  }

  function openCaseGraph(caseId: string) {
    setActiveCaseId(caseId)
    setSection('graph')
    setMobileNavOpen(false)
  }

  function openCaseReport(caseId: string) {
    setActiveCaseId(caseId)
    setSection('reports')
    setMobileNavOpen(false)
  }

  function openReadOnlyCase(caseId: string) {
    setActiveCaseId(caseId)
    setSection('viewer')
    setMobileNavOpen(false)
  }

  function openCaseDetail(caseId: string | null) {
    setActiveCaseId(caseId)
    setSection('cases')
    setMobileNavOpen(false)
  }

  function renderSection() {
    switch (section) {
      case 'overview':
        return <OverviewPage onNavigate={navigate} onOpenCase={(id) => openCaseDetail(id)} />
      case 'search':
        return <SearchPage onOpenCase={openCaseDetail} onOpenAtlas={() => navigate('atlas')} />
      case 'samples':
        return <SampleCasesPage onOpenCase={openCaseDetail} />
      case 'guide':
        return <AnalystGuidePage />
      case 'cases':
        return (
          <CasesPage
            activeCaseId={activeCaseId}
            onOpenCase={setActiveCaseId}
            onCloseCase={() => setActiveCaseId(null)}
            onOpenGraph={openCaseGraph}
            onOpenReport={openCaseReport}
            onOpenReadOnly={openReadOnlyCase}
          />
        )
      case 'graph':
        return (
          <CaseGraphPage
            activeCaseId={activeCaseId}
            onSelectCase={setActiveCaseId}
            onOpenCase={openCaseDetail}
          />
        )
      case 'evidence':
        return <EvidencePage onOpenCase={openCaseDetail} />
      case 'timeline':
        return <TimelinePage onOpenCase={openCaseDetail} />
      case 'journal':
        return <DecisionJournalPage onOpenCase={openCaseDetail} />
      case 'mitre':
        return <MitreMappingPage onOpenCase={openCaseDetail} />
      case 'atlas':
        return <DecisionAtlasPage onOpenCase={openCaseDetail} />
      case 'reports':
        return (
          <ReportsPage
            activeCaseId={activeCaseId}
            onSelectCase={setActiveCaseId}
            onOpenCase={openCaseDetail}
          />
        )
      case 'viewer':
        return (
          <ReadOnlyCasePage
            activeCaseId={activeCaseId}
            onBackToWorkspace={openCaseDetail}
            onOpenCases={() => openCaseDetail(null)}
          />
        )
      case 'settings':
        return <SettingsPage appearance={appearance} />
      default:
        return null
    }
  }

  return (
    <div className="app">
      <AppHeader
        isMenuOpen={mobileNavOpen}
        onToggleMenu={() => setMobileNavOpen((isOpen) => !isOpen)}
      />
      <div className="app__body">
        <Sidebar active={section} onSelect={navigate} isOpen={mobileNavOpen} />
        {mobileNavOpen && (
          <button
            type="button"
            className="sidebar-backdrop"
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
          />
        )}
        <main className="app__main">
          <Suspense
            fallback={
              <div className="page">
                <p className="cases-note">Loading section…</p>
              </div>
            }
          >
            {renderSection()}
          </Suspense>
        </main>
      </div>
      <AppFooter />
    </div>
  )
}
