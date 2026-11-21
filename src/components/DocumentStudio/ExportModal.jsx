import React, { useState } from 'react';

export default function ExportModal({ project, pages, onExportPNG, onExportPDF, onClose, onAttachToAssignment }) {
  const [format, setFormat] = useState('pdf'); // 'pdf' | 'png'
  const [pageSize, setPageSize] = useState(project?.export_settings?.pageSize || 'A4');
  const [orientation, setOrientation] = useState(project?.export_settings?.orientation || 'portrait');
  const [margins, setMargins] = useState(project?.export_settings?.margins || 'normal');
  const [resolution, setResolution] = useState(300); // 150, 300 (High-Res)
  const [exportScope, setExportScope] = useState('all'); // 'all' | 'current'
  const [isProcessing, setIsProcessing] = useState(false);

  const handleExport = async () => {
    setIsProcessing(true);
    try {
      const options = {
        pageSize,
        orientation,
        margins,
        resolution,
        exportScope
      };

      if (format === 'png') {
        await onExportPNG(options);
      } else {
        await onExportPDF(options);
      }
      onClose();
    } catch (err) {
      alert(`Export error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="sw-modal-backdrop" onClick={onClose}>
      <div className="sw-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 540 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 26 }}>download</span>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#0f172a' }}>
              Export Document Studio Project
            </h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94a3b8' }}>✕</button>
        </div>

        {/* Format Selector */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          <button
            type="button"
            className="sw-btn"
            style={{
              justifyContent: 'center',
              padding: '12px',
              background: format === 'pdf' ? '#ea1e1c' : '#f8fafc',
              color: format === 'pdf' ? '#ffffff' : '#334155',
              border: format === 'pdf' ? '1px solid #ea1e1c' : '1px solid #cbd5e1'
            }}
            onClick={() => setFormat('pdf')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>picture_as_pdf</span>
            Flattened PDF Document
          </button>
          <button
            type="button"
            className="sw-btn"
            style={{
              justifyContent: 'center',
              padding: '12px',
              background: format === 'png' ? '#1e293b' : '#f8fafc',
              color: format === 'png' ? '#ffffff' : '#334155',
              border: format === 'png' ? '1px solid #1e293b' : '1px solid #cbd5e1'
            }}
            onClick={() => setFormat('png')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>image</span>
            High-Resolution PNG
          </button>
        </div>

        {/* Export Scope (All pages vs current page) */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
            Page Range ({pages.length} page{pages.length > 1 ? 's' : ''}):
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="radio"
                name="exportScope"
                value="all"
                checked={exportScope === 'all'}
                onChange={() => setExportScope('all')}
              />
              All Pages (1 to {pages.length})
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
              <input
                type="radio"
                name="exportScope"
                value="current"
                checked={exportScope === 'current'}
                onChange={() => setExportScope('current')}
              />
              Current Active Page Only
            </label>
          </div>
        </div>

        {/* Page Size & Orientation */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Page Size:
            </label>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
            >
              <option value="A4">A4 (210 × 297 mm)</option>
              <option value="Letter">US Letter (8.5 × 11 in)</option>
              <option value="Original">Original Scanned Dimensions</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Orientation:
            </label>
            <select
              value={orientation}
              onChange={(e) => setOrientation(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>
        </div>

        {/* Margins & High-Res DPI */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Margins:
            </label>
            <select
              value={margins}
              onChange={(e) => setMargins(e.target.value)}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
            >
              <option value="none">Zero Margins (Edge-to-Edge)</option>
              <option value="normal">Normal (10 mm)</option>
              <option value="wide">Wide Academic (20 mm)</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Rendering Fidelity:
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(Number(e.target.value))}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
            >
              <option value={300}>High-Resolution (300 DPI Archival)</option>
              <option value={150}>Standard (150 DPI Fast)</option>
            </select>
          </div>
        </div>

        {/* Quality Banner */}
        <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 18, fontSize: 12, color: '#475569' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#0f172a', marginBottom: 2 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 16, color: '#16a34a' }}>check_circle</span>
            High-Resolution Rendering Pipeline
          </div>
          Vector typography and background patina are blended at 300 DPI to preserve pristine optical clarity.
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {onAttachToAssignment && (
            <button
              type="button"
              className="sw-btn sw-btn-studio"
              onClick={() => {
                onClose();
                onAttachToAssignment();
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>attachment</span>
              Attach to Assignment
            </button>
          )}

          <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
            <button type="button" className="sw-btn sw-btn-secondary" onClick={onClose} disabled={isProcessing}>
              Cancel
            </button>
            <button
              type="button"
              className="sw-btn sw-btn-primary"
              onClick={handleExport}
              disabled={isProcessing}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>download</span>
              {isProcessing ? 'Generating...' : `Export ${format.toUpperCase()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
