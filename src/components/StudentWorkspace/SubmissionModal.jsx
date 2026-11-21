import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

export default function SubmissionModal({ assignment, preselectedDocument, onClose, onSuccess }) {
  const [submissionType, setSubmissionType] = useState(preselectedDocument ? 'studio' : 'file');
  const [selectedFile, setSelectedFile] = useState(null);
  const [studioDocuments, setStudioDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(preselectedDocument?.id || '');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load student's Document Studio projects for attaching
    api.getDocumentProjects().then((docs) => {
      setStudioDocuments(docs || []);
      if (!selectedDocId && docs && docs.length > 0) {
        setSelectedDocId(docs[0].id);
      }
    }).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      let fileName = 'Submission_File.pdf';
      let fileUrl = '';
      let fileType = 'application/pdf';
      let fileSize = 0;
      let documentProjectId = null;

      if (submissionType === 'studio') {
        const doc = studioDocuments.find(d => d.id === selectedDocId);
        if (!doc) {
          throw new Error('Please select a document from Document Studio');
        }
        documentProjectId = doc.id;
        fileName = `${doc.title || 'Studio_Document'}.pdf`;
        fileUrl = `/uploads/${doc.id}.pdf`;
        fileType = 'application/pdf';
        fileSize = 512000;
      } else {
        if (!selectedFile) {
          throw new Error('Please select a file to upload');
        }
        const uploadRes = await api.uploadFile(selectedFile);
        fileName = uploadRes.originalName || selectedFile.name;
        fileUrl = uploadRes.url;
        fileType = uploadRes.mimeType || selectedFile.type;
        fileSize = uploadRes.size || selectedFile.size;
      }

      await api.createSubmission(assignment.id, {
        submission_notes: notes,
        document_project_id: documentProjectId,
        file_name: fileName,
        file_url: fileUrl,
        file_type: fileType,
        file_size: fileSize
      });

      onSuccess();
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="sw-modal-backdrop" onClick={onClose}>
      <div className="sw-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#0f172a' }}>
              Submit Assignment
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', margin: '2px 0 0 0' }}>
              {assignment?.title} ({assignment?.course_code || 'COURSE'})
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94a3b8' }}>✕</button>
        </div>

        {error && (
          <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#b91c1c', fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Submission Source Tab Selection */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button
              type="button"
              className="sw-btn"
              style={{
                justifyContent: 'center',
                background: submissionType === 'file' ? '#1e293b' : '#f8fafc',
                color: submissionType === 'file' ? '#ffffff' : '#475569',
                border: '1px solid #cbd5e1'
              }}
              onClick={() => setSubmissionType('file')}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>upload_file</span>
              Upload Local File
            </button>
            <button
              type="button"
              className="sw-btn"
              style={{
                justifyContent: 'center',
                background: submissionType === 'studio' ? '#ea1e1c' : '#f8fafc',
                color: submissionType === 'studio' ? '#ffffff' : '#475569',
                border: '1px solid #cbd5e1'
              }}
              onClick={() => setSubmissionType('studio')}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit_document</span>
              From Document Studio
            </button>
          </div>

          {submissionType === 'file' ? (
            <div style={{ border: '2px dashed #cbd5e1', borderRadius: 10, padding: 24, textAlign: 'center', background: '#f8fafc', marginBottom: 16 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 36, color: '#94a3b8', marginBottom: 8 }}>cloud_upload</span>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Choose assignment submission file
              </div>
              <p style={{ fontSize: 11, color: '#64748b', marginBottom: 12 }}>
                Supports JPG, JPEG, PNG, and PDF up to 25MB
              </p>
              <input
                type="file"
                accept=".pdf,image/png,image/jpeg,image/jpg"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                style={{ fontSize: 13 }}
              />
              {selectedFile && (
                <div style={{ marginTop: 12, fontSize: 12, color: '#166534', fontWeight: 600 }}>
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
                </div>
              )}
            </div>
          ) : (
            <div style={{ background: '#f8fafc', borderRadius: 10, padding: 16, border: '1px solid #e2e8f0', marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
                Select Annotated Document Project:
              </label>
              {studioDocuments.length > 0 ? (
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
                >
                  {studioDocuments.map(doc => (
                    <option key={doc.id} value={doc.id}>
                      {doc.title} — ({doc.page_count} page{doc.page_count > 1 ? 's' : ''}, updated {new Date(doc.updated_at).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              ) : (
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  No saved Document Studio projects found. Please open Document Studio to annotate or create a project first!
                </div>
              )}
            </div>
          )}

          {/* Submission Notes */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 6 }}>
              Submission Notes / Comments (Optional):
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="E.g., Added calculations for problem 3 on page 2. Included source references."
              style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="sw-btn sw-btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="sw-btn sw-btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Uploading & Submitting...' : 'Confirm Submission'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
