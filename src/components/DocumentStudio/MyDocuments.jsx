import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

export default function MyDocuments({ onOpenStudio, onNavigate }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const list = await api.getDocumentProjects();
      setDocuments(list || []);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await api.deleteDocumentProject(id);
      await loadDocuments();
    } catch (err) {
      alert('Failed to delete document: ' + err.message);
    }
  };

  return (
    <div className="sw-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
            My Document Studio Projects
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
            Manage editable document drafts, annotated worksheets, and exported assignment submissions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="sw-btn sw-btn-primary"
            onClick={() => onOpenStudio({ title: 'Untitled Document Project' })}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            New Document
          </button>
          <button
            className="sw-btn sw-btn-secondary"
            onClick={() => onNavigate && onNavigate('dashboard')}
          >
            ← Back to Workspace
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
          Loading document projects...
        </div>
      ) : documents.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
          {documents.map((doc) => (
            <div
              key={doc.id}
              style={{
                background: '#ffffff',
                borderRadius: 14,
                border: '1px solid #e2e8f0',
                padding: 18,
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4 }}>
                    {doc.page_count || 1} Page{(doc.page_count || 1) > 1 ? 's' : ''}
                  </span>
                  <span style={{ fontSize: 11, color: '#64748b' }}>
                    v{doc.current_version || 1} • {new Date(doc.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '4px 0 6px 0' }}>
                  {doc.title}
                </h3>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5, margin: 0, minHeight: 38 }}>
                  {doc.description || 'Annotated worksheet / document project with handwriting text layers.'}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
                <button
                  className="sw-btn sw-btn-studio"
                  onClick={async () => {
                    const fullDoc = await api.getDocumentProjectById(doc.id);
                    onOpenStudio({ ...fullDoc });
                  }}
                  title="Open and continue editing in Canvas Document Studio"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit_document</span>
                  Open in Studio
                </button>

                <button
                  className="doc-studio__icon-btn"
                  onClick={() => handleDelete(doc.id, doc.title)}
                  style={{ color: '#ba1a1a' }}
                  title="Delete project draft"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 48, background: '#ffffff', borderRadius: 16, border: '1px solid #e2e8f0' }}>
          <span className="material-symbols-outlined" style={{ fontSize: 48, color: '#cbd5e1', marginBottom: 12 }}>
            description
          </span>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#334155', margin: '0 0 6px 0' }}>
            No saved documents yet
          </h3>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
            Launch Document Studio to annotate scanned worksheets, upload images or PDFs, and add realistic handwriting notes.
          </p>
          <button
            className="sw-btn sw-btn-primary"
            onClick={() => onOpenStudio({ title: 'New Worksheet' })}
          >
            Launch Document Studio
          </button>
        </div>
      )}
    </div>
  );
}
