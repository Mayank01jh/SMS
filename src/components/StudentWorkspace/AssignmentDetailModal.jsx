import React from 'react';

export default function AssignmentDetailModal({ assignment, onClose, onOpenStudio, onOpenSubmit, onOpenEvaluate, currentRole }) {
  if (!assignment) return null;

  const isInstructorOrAdmin = currentRole === 'instructor' || currentRole === 'administrator';
  const hasSubmission = assignment.submission || (assignment.submissions && assignment.submissions.length > 0);
  const latestSub = assignment.submission || (assignment.submissions ? assignment.submissions[0] : null);
  const feedback = assignment.feedback;

  return (
    <div className="sw-modal-backdrop" onClick={onClose}>
      <div className="sw-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className={`sw-badge sw-badge-${assignment.status_id}`}>
                {assignment.status_id?.replace('_', ' ')}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4 }}>
                {assignment.course_code || assignment.course?.course_code || 'COURSE'}
              </span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', margin: 0 }}>{assignment.title}</h2>
            <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0 0' }}>{assignment.topic}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: '#94a3b8' }}>✕</button>
        </div>

        {/* Due Date & Marks Banner */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, background: '#f8fafc', padding: 12, borderRadius: 10, marginBottom: 18, border: '1px solid #e2e8f0' }}>
          <div>
            <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Due Date</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>
              {assignment.deadline?.due_date ? new Date(assignment.deadline.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'No Deadline'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Total Marks</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>{assignment.total_marks || 100} pts</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>Instructor</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 2 }}>{assignment.created_by_name || 'Faculty'}</div>
          </div>
        </div>

        {/* Instructions */}
        <div style={{ marginBottom: 18 }}>
          <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: 6 }}>Instructions & Overview</h4>
          <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6, background: '#ffffff', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
            {assignment.description || assignment.instructions || 'No detailed instructions provided.'}
          </p>
        </div>

        {/* Starter Attachments / Worksheet */}
        {assignment.attachments && assignment.attachments.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: 8 }}>
              Starter Materials & Worksheets
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {assignment.attachments.map((att) => (
                <div key={att.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 24 }}>description</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{att.filename}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        {att.file_type} • {(att.file_size / 1024).toFixed(0)} KB
                        {att.is_starter_template && <span style={{ marginLeft: 6, color: '#ea1e1c', fontWeight: 600 }}>• Starter Template</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="sw-btn sw-btn-studio"
                      onClick={() => {
                        onClose();
                        onOpenStudio({
                          assignmentId: assignment.id,
                          attachmentUrl: att.file_url,
                          title: `${assignment.title} - Annotated`
                        });
                      }}
                      title="Open worksheet directly in Document Studio to write answers"
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit_document</span>
                      Write in Studio
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Feedback Section (If Evaluated) */}
        {feedback && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: 16, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="material-symbols-outlined" style={{ color: '#16a34a' }}>verified</span>
                <span style={{ fontWeight: 700, color: '#166534', fontSize: 14 }}>Evaluated & Graded</span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d' }}>
                Score: {feedback.score} / {feedback.total_marks || assignment.total_marks} ({feedback.letter_grade || 'A'})
              </div>
            </div>
            <p style={{ fontSize: 13, color: '#14532d', lineHeight: 1.5, margin: '8px 0' }}>
              <strong>Evaluator Comments:</strong> {feedback.general_feedback}
            </p>
            <div style={{ fontSize: 11, color: '#15803d' }}>
              Evaluated by {feedback.evaluated_by} ({feedback.evaluated_by_role}) on {new Date(feedback.evaluated_at).toLocaleDateString()}
            </div>
          </div>
        )}

        {/* Submission History */}
        {hasSubmission && (
          <div style={{ marginBottom: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', color: '#475569', marginBottom: 8 }}>
              Submission History
            </h4>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>
                  {latestSub?.file_name || 'Document Submission'} (v{latestSub?.version || 1})
                </span>
                <span style={{ color: '#64748b', fontSize: 11 }}>
                  {new Date(latestSub?.submitted_at || Date.now()).toLocaleString()}
                </span>
              </div>
              {latestSub?.submission_notes && (
                <div style={{ color: '#475569', fontSize: 12, fontStyle: 'italic', marginTop: 4 }}>
                  Notes: "{latestSub.submission_notes}"
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16, borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
          <button className="sw-btn sw-btn-secondary" onClick={onClose}>
            Close
          </button>

          {/* Student action: Submit */}
          <button
            className="sw-btn sw-btn-primary"
            onClick={() => {
              onClose();
              onOpenSubmit(assignment);
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>upload</span>
            {hasSubmission ? 'Resubmit Assignment' : 'Submit Assignment'}
          </button>

          {/* Instructor / Admin action: Evaluate */}
          {isInstructorOrAdmin && latestSub && (
            <button
              className="sw-btn"
              style={{ background: '#008378', color: '#ffffff' }}
              onClick={() => {
                onClose();
                onOpenEvaluate({ assignment, submission: latestSub });
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>fact_check</span>
              Evaluate Submission
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
