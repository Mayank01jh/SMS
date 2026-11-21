import React, { useState, useCallback } from 'react';
import './App.css';
import TopNav from './components/TopNav';
import StudentDashboard from './components/StudentWorkspace/StudentDashboard';
import AssignmentList from './components/StudentWorkspace/AssignmentList';
import CourseManagement from './components/StudentWorkspace/CourseManagement';
import DocumentStudio from './components/DocumentStudio/DocumentStudio';
import MyDocuments from './components/DocumentStudio/MyDocuments';

// Existing Study Material Synthesizer components
import LandingHero from './components/LandingHero';
import EntryCards from './components/EntryCards';
import WorkspaceInput from './components/WorkspaceInput';
import DocumentWorkspace from './components/DocumentWorkspace';
import SettingsPanel from './components/SettingsPanel';
import SessionHistory from './components/SessionHistory';

const NAV_VIEWS = {
  WORKSPACE: 'workspace',
  ASSIGNMENTS: 'assignments',
  COURSES: 'courses',
  STUDIO: 'studio',
  MY_DOCUMENTS: 'my_documents',
  SYNTHESIZER: 'synthesizer'
};

export default function App() {
  const [activeNav, setActiveNav] = useState(NAV_VIEWS.WORKSPACE);

  // Document Studio context (e.g. when opening from an assignment)
  const [studioInitialDoc, setStudioInitialDoc] = useState(null);
  const [studioAssignmentContext, setStudioAssignmentContext] = useState(null);

  // Existing Synthesizer sub-states
  const [synthView, setSynthView] = useState('home'); // 'home' | 'input' | 'editor'
  const [selectedType, setSelectedType] = useState(null);
  const [generatedDoc, setGeneratedDoc] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Navigation handlers
  const handleSelectNav = useCallback((nav) => {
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

  const handleOpenSearch = useCallback(() => {
    window.dispatchEvent(new CustomEvent('sms:open-search'));
  }, []);

  return (
    <div className="app">
      <TopNav
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        onOpenSettings={() => setShowSettings(true)}
        onOpenHistory={() => setShowHistory(true)}
        onOpenSearch={handleOpenSearch}
        onNewSynthesis={handleNewSession}
      />

      <main className="app__main" style={{ padding: 0 }}>
        {/* Module 1: Student Workspace (Dashboard) */}
        {activeNav === NAV_VIEWS.WORKSPACE && (
          <StudentDashboard
            onOpenStudio={handleOpenStudio}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 1: Assignments Directory */}
        {activeNav === NAV_VIEWS.ASSIGNMENTS && (
          <AssignmentList
            onOpenStudio={handleOpenStudio}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 1: Course Management */}
        {activeNav === NAV_VIEWS.COURSES && (
          <CourseManagement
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
            onBack={() => setActiveNav(NAV_VIEWS.WORKSPACE)}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Module 2: My Documents */}
        {activeNav === NAV_VIEWS.MY_DOCUMENTS && (
          <MyDocuments
            onOpenStudio={handleOpenStudio}
            onNavigate={handleSelectNav}
          />
        )}

        {/* Original Study Material Synthesizer */}
        {activeNav === NAV_VIEWS.SYNTHESIZER && (
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>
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
