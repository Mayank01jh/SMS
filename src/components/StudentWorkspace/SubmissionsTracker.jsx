import React, { useState, useEffect } from 'react';
import { api, getCurrentRole } from '../../lib/api';
import AssignmentDetailModal from './AssignmentDetailModal';
import EvaluationModal from './EvaluationModal';

export default function SubmissionsTracker({ onOpenStudio, onNavigate }) {
  const [activeTab, setActiveTab] = useState('all');
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showEvaluateModal, setShowEvaluateModal] = useState(null);
  const currentRole = getCurrentRole();
  const isInstructorOrAdmin = currentRole === 'instructor' || currentRole === 'administrator';

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      const res = await api.getAssignments({ status: 'all' });
      setAssignments(res.assignments || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportCSV = () => {
    const csvRows = [
      ['Assignment', 'Course', 'Status', 'Due Date', 'Score', 'Feedback'],
      ...assignments.map(a => [
        `"${a.title}"`,
        `"${a.course_code}"`,
        `"${a.status_id}"`,
        `"${a.deadline?.due_date || ''}"`,
        `"${a.feedback ? a.feedback.score : 'Pending'}"`,
        `"${a.feedback ? a.feedback.general_feedback.replace(/"/g, '""') : ''}"`
      ])
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Academic_Submissions_Ledger.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full pb-12 fade-in" style={{ padding: '0 8px' }}>
      {/* Action Bar & Page Identity */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#ea1e1c', background: 'rgba(234,30,28,0.1)', padding: '2px 8px', borderRadius: 4 }}>
              Portfolio Ledger
            </span>
            <span style={{ color: '#94a3b8' }}>•</span>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Academic Cycle Fall 2026</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
            Submissions &amp; Evaluation Tracker
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: 0, maxWidth: 650 }}>
            Real-time verification log for annotated coursework, rubric score breakdowns, and pedagogical feedback across enrolled cohorts.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="sw-btn sw-btn-secondary" onClick={handleExportCSV}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
            Export Summary (CSV)
          </button>
          <button
            className="sw-btn sw-btn-primary"
            onClick={() => onNavigate && onNavigate('assignments')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add_circle</span>
            New Submission
          </button>
        </div>
      </div>

      {/* Filter Tabs Rail */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6, marginBottom: 24, borderBottom: '1px solid #e2e8f0' }}>
        {[
          { id: 'all', label: 'All Submissions', count: 18, icon: 'rule_folder' },
          { id: 'under_review', label: 'Under Review', count: 3, icon: 'pending_actions' },
          { id: 'graded', label: 'Graded & Feedback', count: 12, icon: 'verified' },
          { id: 'revision', label: 'Revision Requested', count: 1, icon: 'update' }
        ].map(t => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 8,
                border: 'none',
                fontSize: 13,
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                background: isActive ? '#ea1e1c' : '#f1f5f9',
                color: isActive ? '#ffffff' : '#475569',
                transition: 'all 0.15s ease'
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{t.icon}</span>
              <span>{t.label}</span>
              <span
                style={{
                  fontSize: 11,
                  padding: '1px 6px',
                  borderRadius: 9999,
                  fontWeight: 700,
                  background: isActive ? 'rgba(255,255,255,0.25)' : '#e2e8f0',
                  color: isActive ? '#ffffff' : '#475569'
                }}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Primary Featured Card: Active Submission Detail */}
      <section style={{ background: '#ffffff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.04)', marginBottom: 28 }}>
        <div style={{ height: 6, background: 'linear-gradient(to right, #ea1e1c, #bc000a, #ffdad5)' }} />
        <div style={{ padding: 24 }}>
          {/* Header Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#991b1b', background: '#fee2e2', padding: '3px 8px', borderRadius: 9999, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ea1e1c' }} />
                  Evaluated &amp; Released
                </span>
                <span style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 15, color: '#ea1e1c' }}>schedule</span>
                  Submitted: Oct 21, 2024 at 11:45 PM (On-time)
                </span>
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '4px 0' }}>
                Assignment #3: Data Structures Performance Benchmark
              </h2>
              <div style={{ fontSize: 13, color: '#64748b' }}>
                <strong style={{ color: '#ea1e1c' }}>CS-302</strong> • Advanced Algorithms &amp; Complex Systems
              </div>
            </div>

            {/* Total Score Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#f8fafc', padding: '12px 20px', borderRadius: 14, border: '1px solid #e2e8f0' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b' }}>Verified Score</div>
                <div style={{ fontSize: 26, fontWeight: 900, color: '#ea1e1c', fontFamily: 'monospace' }}>
                  94 <span style={{ fontSize: 16, color: '#94a3b8' }}>/ 100</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#ea1e1c' }}>Grade: A (Honor Roll)</span>
              </div>
              <div style={{ width: 48, height: 48, borderRadius: '50%', border: '4px solid #ea1e1c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#ea1e1c', fontSize: 18 }}>
                A
              </div>
            </div>
          </div>

          {/* Tri-Panel Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
            {/* Panel 1: Evaluated Rubric Breakdown */}
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                  <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 20 }}>grading</span>
                  Evaluated Rubric Breakdown
                </div>
                <span style={{ fontSize: 11, color: '#64748b' }}>Weighted Scale</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { name: 'Problem Analysis', score: '25 / 25', pct: '100%', note: 'Rigorous identification of worst-case invariants.' },
                  { name: 'Implementation & Code Quality', score: '28 / 30', pct: '93.3%', note: 'Minor memory leak noted during concurrent stress phase.' },
                  { name: 'Documentation & Annotation', score: '20 / 20', pct: '100%', note: 'Exemplary Studio markup; visual memory pointers clear.' },
                  { name: 'Test Cases & Edge Scenarios', score: '21 / 25', pct: '84%', note: 'Missing boundary checks on nil tree balance cases.' }
                ].map(r => (
                  <div key={r.name} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
                      <span style={{ color: '#1e293b' }}>{r.name}</span>
                      <span style={{ color: '#ea1e1c', fontFamily: 'monospace', fontWeight: 700 }}>{r.score}</span>
                    </div>
                    <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 9999, overflow: 'hidden' }}>
                      <div style={{ width: r.pct, height: '100%', background: '#ea1e1c', borderRadius: 9999 }} />
                    </div>
                    <span style={{ fontSize: 11, color: '#64748b' }}>{r.note}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Panel 2: Faculty Feedback */}
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#0f172a', marginBottom: 12 }}>
                  <span className="material-symbols-outlined" style={{ color: '#0076cc', fontSize: 20 }}>rate_review</span>
                  Faculty Feedback
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#ffffff', padding: 10, borderRadius: 8, border: '1px solid #e2e8f0', marginBottom: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#0076cc', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                    MV
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>Dr. Marcus Vance</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>Lead Evaluator • Computer Science Dept</div>
                  </div>
                </div>

                <div style={{ background: '#ffffff', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13, color: '#334155', lineHeight: 1.6, fontStyle: 'italic' }}>
                  “Excellent breakdown of asymptotic complexity in Problem 2. Clear handwritten annotation of the memory diagrams made review seamless. Keep up this level of empirical rigor for the midterm project.”
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 9999, background: '#e2e8f0', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 13, color: '#ea1e1c' }}>draw</span> 8 Annotations
                </span>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 9999, background: '#e2e8f0', color: '#475569', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 13, color: '#0076cc' }}>forum</span> Verified Gradebook
                </span>
              </div>
            </div>

            {/* Panel 3: Sheet Preview */}
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
              <div style={{ width: 140, height: 180, background: '#ffffff', borderRadius: 6, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden', border: '1px solid #cbd5e1', marginBottom: 12, position: 'relative' }}>
                <img
                  src="/assets/sample-worksheet.png"
                  alt="Annotated Submission Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span style={{ position: 'absolute', bottom: 4, right: 4, background: '#ffffff', padding: '1px 4px', borderRadius: 4, fontSize: 9, fontWeight: 700 }}>
                  Page 1
                </span>
              </div>
              <button
                className="sw-btn sw-btn-studio"
                onClick={() => onOpenStudio({
                  title: 'Assignment #3 Annotated Solution',
                  attachmentUrl: '/assets/sample-worksheet.png'
                })}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>edit_document</span>
                Open in Document Studio
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Submissions Ledger Table */}
      <div style={{ background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: '#0f172a' }}>
            Comprehensive Submissions Ledger
          </h3>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            Showing {assignments.length} total assignment submissions
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="sw-table">
            <thead>
              <tr>
                <th>Assignment Title</th>
                <th>Course</th>
                <th>Submission Status</th>
                <th>Evaluation / Score</th>
                <th>Due Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{a.title}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{a.topic}</div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                      {a.course_code}
                    </span>
                  </td>
                  <td>
                    <span className={`sw-badge sw-badge-${a.status_id}`}>
                      {a.status_id?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    {a.feedback ? (
                      <div>
                        <strong style={{ color: '#166534', fontSize: 14 }}>{a.feedback.score} / {a.feedback.total_marks || a.total_marks}</strong>
                        <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 700, background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: 4 }}>
                          {a.feedback.letter_grade || 'A'}
                        </span>
                      </div>
                    ) : a.submission ? (
                      <span style={{ fontSize: 12, color: '#0076cc', fontStyle: 'italic' }}>Pending Evaluation</span>
                    ) : (
                      <span style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>Unsubmitted</span>
                    )}
                  </td>
                  <td>
                    {a.deadline?.due_date ? new Date(a.deadline.due_date).toLocaleDateString() : 'N/A'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button className="sw-btn sw-btn-secondary" onClick={() => setSelectedAssignment(a)}>
                        View Rubric
                      </button>
                      <button
                        className="sw-btn sw-btn-studio"
                        onClick={() => onOpenStudio({
                          assignmentId: a.id,
                          title: `${a.title} (Annotated)`
                        })}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 15 }}>edit_document</span>
                        Studio
                      </button>
                      {isInstructorOrAdmin && a.submission && (
                        <button
                          className="sw-btn"
                          style={{ background: '#008378', color: '#ffffff' }}
                          onClick={() => setShowEvaluateModal({ assignment: a, submission: a.submission })}
                        >
                          Grade
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedAssignment && (
        <AssignmentDetailModal
          assignment={selectedAssignment}
          currentRole={currentRole}
          onClose={() => setSelectedAssignment(null)}
          onOpenStudio={onOpenStudio}
          onOpenSubmit={() => {}}
          onOpenEvaluate={setShowEvaluateModal}
        />
      )}

      {showEvaluateModal && (
        <EvaluationModal
          assignment={showEvaluateModal.assignment}
          submission={showEvaluateModal.submission}
          currentRole={currentRole}
          onClose={() => setShowEvaluateModal(null)}
          onSuccess={() => {
            setShowEvaluateModal(null);
            loadAssignments();
          }}
        />
      )}
    </div>
  );
}
