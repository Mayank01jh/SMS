import React, { useState } from 'react';
import './TopNav.css';
import { getCurrentRole, setCurrentRole, USER_ROLES } from '../lib/api';

export default function TopNav({ activeNav, onSelectNav, onOpenSettings, onOpenHistory, onOpenSearch }) {
  const [role, setRoleState] = useState(getCurrentRole());
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const handleRoleChange = (newRole) => {
    setCurrentRole(newRole);
    setRoleState(newRole);
    setShowRoleMenu(false);
  };

  return (
    <header className="topnav" role="banner">
      <div className="container topnav__inner" style={{ maxWidth: 1440 }}>
        {/* Brand Logo */}
        <a
          href="#"
          className="topnav__logo"
          onClick={(e) => {
            e.preventDefault();
            onSelectNav('workspace');
          }}
        >
          <span className="topnav__logo-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect width="24" height="24" rx="6" fill="#ea1e1c"/>
              <path d="M6 7H18M6 12H14M6 17H11" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
            </svg>
          </span>
          <span className="topnav__logo-text" style={{ fontWeight: 800 }}>
            Study Material Studio <span style={{ color: '#ea1e1c', fontSize: 11, fontWeight: 700, marginLeft: 2 }}>PLATFORM</span>
          </span>
        </a>

        {/* Five Required Navigation Items + Original Studio */}
        <nav className="topnav__nav" aria-label="Main navigation" style={{ display: 'flex', gap: 4, flexWrap: 'nowrap', overflowX: 'auto' }}>
          <button
            className={`btn btn-sm ${activeNav === 'workspace' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onSelectNav('workspace')}
            style={activeNav === 'workspace' ? { background: '#ea1e1c', color: '#fff', borderColor: '#ea1e1c' } : {}}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>dashboard</span>
            Student Workspace
          </button>

          <button
            className={`btn btn-sm ${activeNav === 'assignments' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onSelectNav('assignments')}
            style={activeNav === 'assignments' ? { background: '#ea1e1c', color: '#fff', borderColor: '#ea1e1c' } : {}}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>assignment</span>
            Assignments
          </button>

          <button
            className={`btn btn-sm ${activeNav === 'courses' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onSelectNav('courses')}
            style={activeNav === 'courses' ? { background: '#ea1e1c', color: '#fff', borderColor: '#ea1e1c' } : {}}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>auto_stories</span>
            Courses
          </button>

          <button
            className={`btn btn-sm ${activeNav === 'studio' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onSelectNav('studio')}
            style={activeNav === 'studio' ? { background: '#ea1e1c', color: '#fff', borderColor: '#ea1e1c' } : {}}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>draw</span>
            Document Studio
          </button>

          <button
            className={`btn btn-sm ${activeNav === 'my_documents' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onSelectNav('my_documents')}
            style={activeNav === 'my_documents' ? { background: '#ea1e1c', color: '#fff', borderColor: '#ea1e1c' } : {}}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>folder_open</span>
            My Documents
          </button>

          <button
            className={`btn btn-sm ${activeNav === 'synthesizer' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => onSelectNav('synthesizer')}
            style={activeNav === 'synthesizer' ? { background: '#111', color: '#fff' } : { color: '#64748b' }}
            title="AI Study Material Synthesizer"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>psychology</span>
            Study Studio
          </button>
        </nav>

        {/* Role Switcher & Action Tools */}
        <div className="topnav__actions" style={{ position: 'relative' }}>
          {/* Role Pill Switcher */}
          <div style={{ position: 'relative' }}>
            <button
              className="btn btn-sm btn-secondary"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12, padding: '4px 10px' }}
              title="Switch user role to test permissions and grading"
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: role === 'student' ? '#ea1e1c' : role === 'instructor' ? '#0076cc' : '#008378'
                }}
              />
              <span>{role.toUpperCase()}</span>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>expand_more</span>
            </button>

            {showRoleMenu && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: 6,
                  width: 260,
                  background: '#ffffff',
                  borderRadius: 12,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                  border: '1px solid #e2e8f0',
                  padding: 8,
                  zIndex: 200
                }}
              >
                <div style={{ padding: '6px 8px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  Switch Role (RBAC Simulation)
                </div>
                {Object.values(USER_ROLES).map(r => (
                  <button
                    key={r.id}
                    onClick={() => handleRoleChange(r.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: 'none',
                      background: role === r.id ? '#f1f5f9' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{r.name}</span>
                      <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: '#e2e8f0', fontWeight: 600 }}>
                        {r.id.toUpperCase()}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{r.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search — only in synthesis editor */}
          {activeNav === 'synthesizer' && onOpenSearch && (
            <button
              id="nav-search-btn"
              className="btn btn-ghost btn-sm"
              onClick={onOpenSearch}
              aria-label="Search document"
              title="Search (Ctrl+K)"
            >
              🔍
            </button>
          )}

          {/* History */}
          {onOpenHistory && (
            <button
              id="nav-history-btn"
              className="btn btn-ghost btn-sm"
              onClick={onOpenHistory}
              aria-label="Open document history"
              title="Synthesis History"
            >
              🗃
            </button>
          )}

          {/* Settings */}
          {onOpenSettings && (
            <button
              id="nav-settings-btn"
              className="btn btn-ghost btn-sm"
              onClick={onOpenSettings}
              aria-label="Open settings"
              title="AI Settings"
            >
              ⚙
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
