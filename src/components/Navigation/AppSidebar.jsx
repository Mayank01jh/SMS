import React from 'react';

export default function AppSidebar({ activeNav, onSelectNav, onOpenSettings, onOpenHistory }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'courses', label: 'Courses', icon: 'menu_book' },
    { id: 'assignments', label: 'Assignments', icon: 'assignment' },
    { id: 'studio', label: 'Document Studio', icon: 'edit_document' },
    { id: 'submissions-tracker', label: 'Submissions & Tracker', icon: 'task_alt' },
    { id: 'my_documents', label: 'My Documents', icon: 'folder_open' },
    { id: 'synthesizer', label: 'Study Studio', icon: 'psychology' }
  ];

  return (
    <aside
      className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-slate-200 z-40 flex flex-col justify-between py-6 px-4"
      style={{
        position: 'fixed',
        left: 0,
        top: 64,
        bottom: 0,
        width: 250,
        background: '#ffffff',
        borderRight: '1px solid #e2e8f0',
        padding: '20px 16px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        zIndex: 40
      }}
    >
      {/* Top Workspace Navigation */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ padding: '0 12px 8px 12px' }}>
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8' }}>
            Workspace
          </span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectNav(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: 'none',
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  background: isActive ? '#ea1e1c' : 'transparent',
                  color: isActive ? '#ffffff' : '#475569',
                  boxShadow: isActive ? '0 2px 8px rgba(234,30,28,0.25)' : 'none'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Preferences & Cloud Sync Pill */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ padding: '0 12px 4px 12px' }}>
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8' }}>
            Preferences
          </span>
        </div>

        <button
          onClick={onOpenSettings}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 14px',
            borderRadius: 8,
            border: 'none',
            fontSize: 13,
            color: '#64748b',
            background: 'transparent',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>settings</span>
          <span>Settings</span>
        </button>

        <button
          onClick={onOpenHistory}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 14px',
            borderRadius: 8,
            border: 'none',
            fontSize: 13,
            color: '#64748b',
            background: 'transparent',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>history</span>
          <span>History & Logs</span>
        </button>

        {/* Cloud Sync Status Indicator */}
        <div
          style={{
            marginTop: 8,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Cloud Sync</span>
            <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>All edits saved</span>
          </div>
          <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 22 }}>
            cloud_done
          </span>
        </div>
      </div>
    </aside>
  );
}
