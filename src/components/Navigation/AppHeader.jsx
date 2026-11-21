import React, { useState } from 'react';
import { getCurrentRole, setCurrentRole, USER_ROLES, getCurrentUser } from '../../lib/api';

export default function AppHeader({ onSearch, onSelectNav }) {
  const [role, setRoleState] = useState(getCurrentRole());
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const currentUser = getCurrentUser();

  const handleRoleChange = (newRole) => {
    setCurrentRole(newRole);
    setRoleState(newRole);
    setShowRoleMenu(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-xs z-50 flex items-center justify-between px-6" style={{ height: 64, zIndex: 100 }}>
      {/* Brand & Logo */}
      <div className="flex items-center gap-3 w-64" style={{ width: 240, cursor: 'pointer' }} onClick={() => onSelectNav && onSelectNav('dashboard')}>
        <div className="w-8 h-8 rounded-lg bg-[#ea1e1c] flex items-center justify-center text-white shadow-xs">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect width="24" height="24" rx="5" fill="#ea1e1c"/>
            <path d="M6 7H18M6 12H14M6 17H11" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
          </svg>
        </div>
        <span className="text-xl font-bold tracking-tight text-[#ea1e1c]" style={{ fontSize: 18, fontWeight: 800 }}>
          DocuEd Studio
        </span>
      </div>

      {/* Global Search Bar */}
      <div className="flex-1 max-w-xl mx-8" style={{ maxWidth: 520, margin: '0 24px' }}>
        <div className="relative flex items-center w-full">
          <span className="material-symbols-outlined absolute left-3 text-slate-400 select-none text-[20px]" style={{ fontSize: 20 }}>
            search
          </span>
          <input
            className="w-full h-10 pl-10 pr-4 bg-slate-100/80 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#ea1e1c]/20 transition-all border border-transparent focus:border-slate-300"
            placeholder="Search documents, courses, annotations..."
            type="text"
            value={searchVal}
            onChange={(e) => {
              setSearchVal(e.target.value);
              if (onSearch) onSearch(e.target.value);
            }}
            style={{ width: '100%', height: 38, paddingLeft: 38, paddingRight: 12, borderRadius: 8, fontSize: 13, background: '#f1f5f9', border: '1px solid #e2e8f0' }}
          />
        </div>
      </div>

      {/* Right Controls: Notifications, Calendar & User Profile with Role Switcher */}
      <div className="flex items-center gap-3" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all"
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, display: 'flex' }}
          title="Notifications"
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontSize: 22 }}>notifications</span>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ea1e1c]" style={{ position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: '50%', background: '#ea1e1c' }}></span>
        </button>

        {/* Calendar */}
        <button
          aria-label="Academic Calendar"
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all"
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, display: 'flex' }}
          title="Academic Calendar"
        >
          <span className="material-symbols-outlined text-[22px]" style={{ fontSize: 22 }}>event_upcoming</span>
        </button>

        {/* User Profile Pill & Role Switcher */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 10px',
              borderRadius: 8,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              cursor: 'pointer'
            }}
            title="Click to switch persona / role"
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                background: role === 'student' ? '#ea1e1c' : role === 'instructor' ? '#0076cc' : '#008378',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 12
              }}
            >
              {currentUser.avatar}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                {currentUser.name}
              </span>
              <span style={{ fontSize: 11, color: '#64748b', lineHeight: 1.2 }}>
                {role.toUpperCase()} • {currentUser.title?.slice(0, 18)}...
              </span>
            </div>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#94a3b8' }}>
              expand_more
            </span>
          </div>

          {/* Role Dropdown */}
          {showRoleMenu && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: 6,
                width: 270,
                background: '#ffffff',
                borderRadius: 12,
                boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                border: '1px solid #e2e8f0',
                padding: 8,
                zIndex: 200
              }}
            >
              <div style={{ padding: '6px 8px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                Select Active Persona / Role:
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
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 6px',
                        borderRadius: 4,
                        fontWeight: 600,
                        background: r.id === 'student' ? 'rgba(234,30,28,0.1)' : '#e0f2fe',
                        color: r.id === 'student' ? '#ea1e1c' : '#0369a1'
                      }}
                    >
                      {r.id.toUpperCase()}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{r.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
