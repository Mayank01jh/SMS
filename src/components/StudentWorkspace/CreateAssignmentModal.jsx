import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';

export default function CreateAssignmentModal({ onClose, onSuccess, initialCourseId }) {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(initialCourseId || '');
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [totalMarks, setTotalMarks] = useState(100);
  const [dueDate, setDueDate] = useState('');
  const [isStarterTemplate, setIsStarterTemplate] = useState(true);
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getCourses().then((list) => {
      setCourses(list || []);
      if (!courseId && list && list.length > 0) {
        setCourseId(list[0].id);
      }
    }).catch(console.error);

    // Default due date: 7 days from now
    const d = new Date(Date.now() + 86400000 * 7);
    setDueDate(d.toISOString().slice(0, 16));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');
    setIsSubmitting(true);

    try {
      let attachments = [];
      if (attachmentFile) {
        const uploadRes = await api.uploadFile(attachmentFile);
        attachments.push({
          id: `att_${Date.now()}`,
          filename: uploadRes.originalName || attachmentFile.name,
          file_type: uploadRes.mimeType || attachmentFile.type,
          file_size: uploadRes.size || attachmentFile.size,
          file_url: uploadRes.url,
          is_starter_template: isStarterTemplate
        });
      }

      await api.createAssignment({
        course_id: courseId,
        title,
        topic,
        description,
        total_marks: parseInt(totalMarks, 10),
        due_date: new Date(dueDate).toISOString(),
        attachments
      });

      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to create assignment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="sw-modal-backdrop" onClick={onClose}>
      <div className="sw-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: '#0f172a' }}>
            Create New Assignment
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#94a3b8' }}>✕</button>
        </div>

        {error && (
          <div style={{ padding: '8px 12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#b91c1c', fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Course:
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff', boxSizing: 'border-box' }}
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.course_code}: {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Total Points / Marks:
              </label>
              <input
                type="number"
                min="10"
                max="500"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                required
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Assignment Title:
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lab Report 4: Coupled Oscillators & Normal Modes"
              required
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Topic / Module Tag:
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Eigenmodes, Damped Matrices"
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Due Date & Time:
              </label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Detailed Instructions & Guidelines:
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain deliverables, submission guidelines, formula expectations..."
              style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
            />
          </div>

          {/* Starter Worksheet Attachment Upload */}
          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Attach Starter Worksheet / Form (Students can open directly in Document Studio):
            </label>
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg,image/jpg"
              onChange={(e) => setAttachmentFile(e.target.files[0])}
              style={{ fontSize: 12 }}
            />
            {attachmentFile && (
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#166534' }}>
                <input
                  type="checkbox"
                  id="chk-starter"
                  checked={isStarterTemplate}
                  onChange={(e) => setIsStarterTemplate(e.target.checked)}
                />
                <label htmlFor="chk-starter">Enable direct "Write in Document Studio" annotation for students</label>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="sw-btn sw-btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="sw-btn sw-btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Publishing...' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
