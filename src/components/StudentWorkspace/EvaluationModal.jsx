import React, { useState } from 'react';
import { api } from '../../lib/api';

export default function EvaluationModal({ assignment, submission, currentRole, onClose, onSuccess }) {
  const isInstructorOrAdmin = currentRole === 'instructor' || currentRole === 'administrator';

  const [score, setScore] = useState(assignment?.feedback?.score || 95);
  const [totalMarks] = useState(assignment?.total_marks || 100);
  const [letterGrade, setLetterGrade] = useState(assignment?.feedback?.letter_grade || 'A');
  const [generalFeedback, setGeneralFeedback] = useState(
    assignment?.feedback?.general_feedback || 'Rigorous derivation and well-annotated methodology. All calculations are accurate.'
  );
  const [rubricScores, setRubricScores] = useState(
    assignment?.feedback?.rubric_scores || {
      correctness: 45,
      methodology: 30,
      presentation: 20
    }
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isInstructorOrAdmin) {
    return (
      <div className="sw-modal-backdrop" onClick={onClose}>
        <div className="sw-modal" onClick={(e) => e.stopPropagation()}>
          <div style={{ textAlign: 'center', padding: 24 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 48, color: '#dc2626', marginBottom: 12 }}>
              gpp_bad
            </span>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#991b1b', margin: '0 0 8px 0' }}>
              Access Forbidden: Role Violation
            </h3>
            <p style={{ fontSize: 14, color: '#4b5563', lineHeight: 1.5 }}>
              Students are strictly prohibited from evaluating assignments or altering instructor grades and feedback.
              Please switch to the <strong>Instructor</strong> or <strong>Administrator</strong> role in the top bar to perform evaluations.
            </p>
            <button className="sw-btn sw-btn-secondary" onClick={onClose} style={{ marginTop: 16 }}>
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await api.evaluateSubmission(submission.id, {
        score: parseFloat(score),
        total_marks: totalMarks,
        letter_grade: letterGrade,
        general_feedback: generalFeedback,
        rubric_scores: rubricScores,
        evaluated_by: currentRole === 'instructor' ? 'Dr. Marcus Vance' : 'Academic Office'
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Evaluation failed to save');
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
              Grade & Evaluate Submission
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', margin: '2px 0 0 0' }}>
              {assignment?.title} • Student: {submission?.student_name || 'Elena Rostova'}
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
          {/* Submission Info Card */}
          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 16, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 600, color: '#1e293b' }}>Submitted File: {submission?.file_name}</span>
              <span style={{ color: '#64748b', fontSize: 11 }}>
                {submission?.submitted_at ? new Date(submission.submitted_at).toLocaleString() : 'Just now'}
              </span>
            </div>
            {submission?.submission_notes && (
              <p style={{ margin: '6px 0 0 0', color: '#475569', fontSize: 12 }}>
                Student notes: "{submission.submission_notes}"
              </p>
            )}
          </div>

          {/* Scoring Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Awarded Score:
              </label>
              <input
                type="number"
                min="0"
                max={totalMarks}
                step="0.5"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                required
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14, fontWeight: 700, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Total Marks:
              </label>
              <input
                type="number"
                value={totalMarks}
                disabled
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f1f5f9', fontSize: 14, color: '#64748b', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
                Letter Grade:
              </label>
              <select
                value={letterGrade}
                onChange={(e) => setLetterGrade(e.target.value)}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 14, fontWeight: 600, background: '#ffffff', boxSizing: 'border-box' }}
              >
                <option value="A+">A+ (97-100%)</option>
                <option value="A">A (93-96%)</option>
                <option value="A-">A- (90-92%)</option>
                <option value="B+">B+ (87-89%)</option>
                <option value="B">B (83-86%)</option>
                <option value="C">C (70-79%)</option>
                <option value="D">D (60-69%)</option>
                <option value="F">F (&lt;60%)</option>
              </select>
            </div>
          </div>

          {/* General Feedback Comments */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>
              Instructor Feedback & Academic Critique:
            </label>
            <textarea
              rows={4}
              value={generalFeedback}
              onChange={(e) => setGeneralFeedback(e.target.value)}
              placeholder="Provide constructive feedback, noting strengths and derivation errors..."
              required
              style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, lineHeight: 1.5, boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="sw-btn sw-btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="sw-btn" style={{ background: '#008378', color: '#ffffff' }} disabled={isSubmitting}>
              {isSubmitting ? 'Saving Evaluation...' : 'Save & Publish Grade'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
