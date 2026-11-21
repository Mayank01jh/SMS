import React, { useState, useEffect, useCallback } from 'react';
import { api, getCurrentRole } from '../../lib/api';
import AssignmentDetailModal from './AssignmentDetailModal';
import SubmissionModal from './SubmissionModal';
import EvaluationModal from './EvaluationModal';
import CreateAssignmentModal from './CreateAssignmentModal';

export default function AssignmentList({ onOpenStudio, onNavigate }) {
  const [currentRole, setCurrentRoleState] = useState(getCurrentRole());
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalCount: 0, totalPages: 1 });

  // Filters
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('due');
  const [page, setPage] = useState(1);

  // Modals state
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(null);
  const [showEvaluateModal, setShowEvaluateModal] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const handleRoleChanged = () => {
      setCurrentRoleState(getCurrentRole());
      loadData();
    };
    window.addEventListener('sms:role-changed', handleRoleChanged);
    return () => window.removeEventListener('sms:role-changed', handleRoleChanged);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [coursesRes, assignmentsRes] = await Promise.all([
        api.getCourses(),
        api.getAssignments({
          status: activeFilter,
          course_id: selectedCourse,
          search: searchQuery,
          sort: sortBy,
          page,
          limit: 10
        })
      ]);

      setCourses(coursesRes || []);
      if (assignmentsRes) {
        setAssignments(assignmentsRes.assignments || []);
        if (assignmentsRes.pagination) setPagination(assignmentsRes.pagination);
      }
    } catch (err) {
      console.error('Error loading assignments:', err);
    }
  }, [activeFilter, selectedCourse, searchQuery, sortBy, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isInstructorOrAdmin = currentRole === 'instructor' || currentRole === 'administrator';

  return (
    <div className="sw-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
            Assignments Directory & Submission Tracker
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
            Filter, track deadlines, annotate worksheets in Document Studio, and submit solutions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {isInstructorOrAdmin && (
            <button
              className="sw-btn sw-btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add_circle</span>
              New Assignment
            </button>
          )}
          <button
            className="sw-btn sw-btn-secondary"
            onClick={() => onNavigate && onNavigate('dashboard')}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div style={{ background: '#ffffff', borderRadius: 12, padding: '16px', border: '1px solid #e5e7eb', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, borderBottom: '1px solid #f1f5f9', marginBottom: 14 }}>
          {['all', 'not_started', 'pending', 'submitted', 'evaluated', 'overdue'].map(status => (
            <button
              key={status}
              onClick={() => { setActiveFilter(status); setPage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                background: activeFilter === status ? '#ea1e1c' : '#f1f5f9',
                color: activeFilter === status ? '#ffffff' : '#475569'
              }}
            >
              {status.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
            <span className="material-symbols-outlined" style={{ position: 'absolute', left: 10, top: 9, color: '#94a3b8', fontSize: 18 }}>
              search
            </span>
            <input
              type="text"
              placeholder="Search assignments..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              style={{ width: '100%', padding: '8px 12px 8px 34px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <select
              value={selectedCourse}
              onChange={(e) => { setSelectedCourse(e.target.value); setPage(1); }}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
            >
              <option value="all">All Courses</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.course_code}: {c.title.slice(0, 24)}...</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
            >
              <option value="due">Sort by Due Date</option>
              <option value="course">Sort by Course</option>
              <option value="marks">Sort by Total Marks</option>
              <option value="status">Sort by Status</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#ffffff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <table className="sw-table">
          <thead>
            <tr>
              <th>Assignment</th>
              <th>Course</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Score / Evaluation</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.length > 0 ? (
              assignments.map((assign) => (
                <tr key={assign.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{assign.title}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{assign.topic}</div>
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                      {assign.course_code}
                    </span>
                  </td>
                  <td>
                    {assign.deadline?.due_date ? new Date(assign.deadline.due_date).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <span className={`sw-badge sw-badge-${assign.status_id}`}>
                      {assign.status_id?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    {assign.feedback ? (
                      <span style={{ fontWeight: 700, color: '#166534' }}>
                        {assign.feedback.score} / {assign.feedback.total_marks || assign.total_marks} ({assign.feedback.letter_grade})
                      </span>
                    ) : assign.submission ? (
                      <span style={{ fontSize: 12, color: '#0076cc' }}>Submitted</span>
                    ) : (
                      <span style={{ fontSize: 12, color: '#94a3b8' }}>Unsubmitted</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button className="sw-btn sw-btn-secondary" onClick={() => setSelectedAssignment(assign)}>
                        Details
                      </button>
                      <button
                        className="sw-btn sw-btn-studio"
                        onClick={() => {
                          const att = assign.attachments?.[0];
                          onOpenStudio({
                            assignmentId: assign.id,
                            attachmentUrl: att ? att.file_url : '',
                            title: `${assign.title} (Annotated)`
                          });
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 15 }}>edit_document</span>
                        Studio
                      </button>
                      <button className="sw-btn sw-btn-primary" onClick={() => setShowSubmitModal(assign)}>
                        Submit
                      </button>
                      {isInstructorOrAdmin && assign.submission && (
                        <button
                          className="sw-btn"
                          style={{ background: '#008378', color: '#ffffff' }}
                          onClick={() => setShowEvaluateModal({ assignment: assign, submission: assign.submission })}
                        >
                          Grade
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                  No assignments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {selectedAssignment && (
        <AssignmentDetailModal
          assignment={selectedAssignment}
          currentRole={currentRole}
          onClose={() => setSelectedAssignment(null)}
          onOpenStudio={onOpenStudio}
          onOpenSubmit={(assign) => setShowSubmitModal(assign)}
          onOpenEvaluate={(data) => setShowEvaluateModal(data)}
        />
      )}

      {showSubmitModal && (
        <SubmissionModal
          assignment={showSubmitModal}
          onClose={() => setShowSubmitModal(null)}
          onSuccess={() => {
            setShowSubmitModal(null);
            loadData();
          }}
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
            loadData();
          }}
        />
      )}

      {showCreateModal && (
        <CreateAssignmentModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
