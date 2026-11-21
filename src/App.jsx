import React, { useState, useCallback } from 'react';
import './App.css';
import AppHeader from './components/Navigation/AppHeader';
import AppSidebar from './components/Navigation/AppSidebar';
import StudentDashboard from './components/StudentWorkspace/StudentDashboard';
import CourseManagement from './components/StudentWorkspace/CourseManagement';
import AssignmentList from './components/StudentWorkspace/AssignmentList';
import SubmissionsTracker from './components/StudentWorkspace/SubmissionsTracker';
import DocumentStudio from './components/DocumentStudio/DocumentStudio';
import MyDocuments from './components/DocumentStudio/MyDocuments';

// Existing Study Material Synthesizer components
import LandingHero from './components/LandingHero';
import EntryCards from './components/EntryCards';
import WorkspaceInput from './components/WorkspaceInput';
import DocumentWorkspace from './components/DocumentWorkspace';
import SettingsPanel from './components/SettingsPanel';
import SessionHistory from './components/SessionHistory';

export const NAV_VIEWS = {
  DASHBOARD: 'dashboard',
  COURSES: 'courses',
  ASSIGNMENTS: 'assignments',
  STUDIO: 'studio',
  SUBMISSIONS_TRACKER: 'submissions-tracker',
  MY_DOCUMENTS: 'my_documents',
  SYNTHESIZER: 'synthesizer'
};

export default function App() {
  const [activeNav, setActiveNav] = useState(NAV_VIEWS.DASHBOARD);

  // Document Studio context (e.g. when opening from an assignment)
  const [studioInitialDoc, setStudioInitialDoc] = useState(null);
  const [studioAssignmentContext, setStudioAssignmentContext] = useState(null);

  // Existing Synthesizer sub-states
  const [synthView, setSynthView] = useState('home'); // 'home' | 'input' | 'editor'
  const [selectedType, setSelectedType] = useState(null);
  const [generatedDoc, setGeneratedDoc] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Global search query
  const [globalSearch, setGlobalSearch] = useState('');

  // Navigation handlers
  const handleSelectNav = useCallback((nav) => {
    // support both 'workspace' and 'dashboard' alias
    if (nav === 'workspace') nav = NAV_VIEWS.DASHBOARD;
    setActiveNav(nav);
  }, []);

  const handleOpenStudio = useCallback((contextOrDoc = {}) => {
    if (contextOrDoc && contextOrDoc.pages) {
      // Full document project passed
      setStudioInitialDoc(contextOrDoc);
      setStudioAssignmentContext(null);
    } else {
      // Assignment context passed (worksheet attachment)
      setStudioInitialDoc(null);
      setStudioAssignmentContext(contextOrDoc);
    }
    setActiveNav(NAV_VIEWS.STUDIO);
  }, []);

  // Synthesizer handlers
  const handleSelectType = useCallback((type) => {
    setSelectedType(type);
    setSynthView('input');
  }, []);

  const handleGenerated = useCallback((doc) => {
    setGeneratedDoc(doc);
    setSynthView('editor');
  }, []);

  const handleBackSynth = useCallback(() => {
    if (synthView === 'editor') {
      setSynthView('input');
    } else {
      setSynthView('home');
      setSelectedType(null);
      setGeneratedDoc(null);
    }
  }, [synthView]);

  const handleNewSession = useCallback(() => {
    setSynthView('home');
    setSelectedType(null);
    setGeneratedDoc(null);
  }, []);

  const handleLoadSession = useCallback((doc, type) => {
    setGeneratedDoc(doc);
    setSelectedType(type);
    setSynthView('editor');
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-slate-800 font-sans antialiased">
      {/* Top Fixed Header */}
      <AppHeader
        onSearch={setGlobalSearch}
        onSelectNav={handleSelectNav}
      />

      {/* Left Fixed Sidebar Rail */}
      <AppSidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        onOpenSettings={() => setShowSettings(true)}
        onOpenHistory={() => setShowHistory(true)}
      />

      {/* Main Content Area (offset by left rail 250px and top bar 64px) */}
      <main
        className="transition-all duration-200"
        style={{
          marginLeft: 250,
          paddingTop: 64,
          minHeight: '100vh',
          backgroundColor: '#f7f9fb'
        }}
      >
        {/* Module 1: Student Workspace (Dashboard 2 Design) */}
        {activeNav === NAV_VIEWS.DASHBOARD && (
          <StudentDashboard
            onOpenStudio={handleOpenStudio}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 1: Course Management (Course Management 2 Design) */}
        {activeNav === NAV_VIEWS.COURSES && (
          <CourseManagement
            onOpenStudio={handleOpenStudio}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 1: Assignments Directory & Filters */}
        {activeNav === NAV_VIEWS.ASSIGNMENTS && (
          <div className="p-8 max-w-7xl mx-auto">
            <AssignmentList
              onOpenStudio={handleOpenStudio}
              onNavigate={handleSelectNav}
            />
          </div>
        )}

        {/* Module 1: Submissions Tracker & Faculty Evaluation Ledger */}
        {activeNav === NAV_VIEWS.SUBMISSIONS_TRACKER && (
          <SubmissionsTracker
            onOpenStudio={handleOpenStudio}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 2: Document Studio Canvas Editor */}
        {activeNav === NAV_VIEWS.STUDIO && (
          <DocumentStudio
            key={studioInitialDoc?.id || studioAssignmentContext?.assignmentId || 'new_studio'}
            initialDoc={studioInitialDoc}
            assignmentContext={studioAssignmentContext}
            onBack={() => setActiveNav(NAV_VIEWS.DASHBOARD)}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 2: My Documents */}
        {activeNav === NAV_VIEWS.MY_DOCUMENTS && (
          <div className="p-8 max-w-7xl mx-auto">
            <MyDocuments
              onOpenStudio={handleOpenStudio}
              onNavigate={handleSelectNav}
            />
          </div>
        )}

        {/* Original Study Material Synthesizer */}
        {activeNav === NAV_VIEWS.SYNTHESIZER && (
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
            {synthView === 'home' && (
              <div className="fade-in">
                <LandingHero />
                <EntryCards onSelect={handleSelectType} />
              </div>
            )}
            {synthView === 'input' && (
              <div className="fade-in">
                <WorkspaceInput
                  type={selectedType}
                  onGenerated={handleGenerated}
                  onBack={handleBackSynth}
                />
              </div>
            )}
            {synthView === 'editor' && generatedDoc && (
              <div className="fade-in">
                <DocumentWorkspace
                  doc={generatedDoc}
                  type={selectedType}
                  onNew={handleNewSession}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Overlays for Settings & History */}
      {showSettings && (
        <SettingsPanel onClose={() => setShowSettings(false)} />
      )}
      {showHistory && (
        <SessionHistory
          onClose={() => setShowHistory(false)}
          onLoadSession={handleLoadSession}
        />
      )}
    </div>
  );
}
