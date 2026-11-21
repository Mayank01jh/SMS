import React, { useState, useEffect, useCallback } from 'react';
import { api, getCurrentRole, getCurrentUser } from '../../lib/api';
import AssignmentDetailModal from './AssignmentDetailModal';
import SubmissionModal from './SubmissionModal';
import EvaluationModal from './EvaluationModal';
import CreateAssignmentModal from './CreateAssignmentModal';

export default function StudentDashboard({ onOpenStudio, onNavigate }) {
  const [currentRole, setCurrentRoleState] = useState(getCurrentRole());
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [metrics, setMetrics] = useState({
    totalCourses: 6,
    totalAssignments: 24,
    notStarted: 2,
    submissionPending: 5,
    submitted: 12,
    evaluated: 6,
    overdue: 1
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalCount: 0, totalPages: 1 });

  // Filters
  const [activeFilter, setActiveFilter] = useState('all'); // all, not_started, pending, submitted, evaluated, overdue
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('due'); // due, course, marks, status
  const [page, setPage] = useState(1);

  // Modals state
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(null);
  const [showEvaluateModal, setShowEvaluateModal] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Listen to role changes
  useEffect(() => {
    const handleRoleChanged = () => {
      const role = getCurrentRole();
      setCurrentRoleState(role);
      setCurrentUser(getCurrentUser());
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
        if (assignmentsRes.metrics) setMetrics(assignmentsRes.metrics);
        if (assignmentsRes.pagination) setPagination(assignmentsRes.pagination);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }, [activeFilter, selectedCourse, searchQuery, sortBy, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isInstructorOrAdmin = currentRole === 'instructor' || currentRole === 'administrator';

  return (
    <div className="sw-container fade-in">
      {/* 1. Header & Welcome Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', padding: '3px 10px', background: isInstructorOrAdmin ? '#e0f2fe' : '#fef3c7', color: isInstructorOrAdmin ? '#0369a1' : '#b45309', borderRadius: 9999 }}>
              Role: {currentUser.name} ({currentRole.toUpperCase()})
            </span>
            <span style={{ fontSize: 11, color: '#16a34a', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 14 }}>sync</span> Database Live
            </span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0', letterSpacing: '-0.02em' }}>
            {isInstructorOrAdmin ? `Instructor Workspace — ${currentUser.name}` : `Welcome back, ${currentUser.name}! 🎓`}
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
            {currentUser.title} • Academic Status: <span style={{ color: '#ea1e1c', fontWeight: 600 }}>{currentUser.standing}</span>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            className="sw-btn sw-btn-primary"
            onClick={() => onOpenStudio({ title: 'New Worksheet' })}
            style={{ background: '#ea1e1c', color: '#ffffff' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit_document</span>
            Launch Document Studio
          </button>

          {isInstructorOrAdmin && (
            <button
              className="sw-btn"
              style={{ background: '#008378', color: '#ffffff' }}
              onClick={() => setShowCreateModal(true)}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add_circle</span>
              New Assignment
            </button>
          )}

          <button
            className="sw-btn sw-btn-secondary"
            onClick={() => onNavigate && onNavigate('courses')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>auto_stories</span>
            Course Catalog
          </button>
        </div>
      </div>

      {/* 2. Metric Summary Cards (7 required metrics) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 24 }}>
        {/* Card 1: Courses */}
        <div
          className={`sw-stat-card ${selectedCourse !== 'all' ? 'active' : ''}`}
          onClick={() => onNavigate && onNavigate('courses')}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#0076cc', fontSize: 24 }}>auto_stories</span>
            <span style={{ fontSize: 11, background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: 4 }}>Curriculum</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{metrics.totalCourses}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Total Courses</div>
        </div>

        {/* Card 2: Total Assignments */}
        <div
          className={`sw-stat-card ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => { setActiveFilter('all'); setPage(1); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#1e293b', fontSize: 24 }}>assignment</span>
            <span style={{ fontSize: 11, background: '#f1f5f9', color: '#475569', padding: '2px 6px', borderRadius: 4 }}>Total</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>{metrics.totalAssignments}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Total Assignments</div>
        </div>

        {/* Card 3: Not Started */}
        <div
          className={`sw-stat-card ${activeFilter === 'not_started' ? 'active' : ''}`}
          onClick={() => { setActiveFilter('not_started'); setPage(1); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#64748b', fontSize: 24 }}>hourglass_empty</span>
            <span style={{ fontSize: 11, background: '#f1f5f9', color: '#64748b', padding: '2px 6px', borderRadius: 4 }}>New</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#475569' }}>{metrics.notStarted}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Not Started</div>
        </div>

        {/* Card 4: Submission Pending */}
        <div
          className={`sw-stat-card ${activeFilter === 'pending' ? 'active' : ''}`}
          onClick={() => { setActiveFilter('pending'); setPage(1); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 24 }}>pending_actions</span>
            <span style={{ fontSize: 11, background: 'rgba(234,30,28,0.1)', color: '#ea1e1c', padding: '2px 6px', borderRadius: 4 }}>Action</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#ea1e1c' }}>{metrics.submissionPending}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Pending</div>
        </div>

        {/* Card 5: Submitted */}
        <div
          className={`sw-stat-card ${activeFilter === 'submitted' ? 'active' : ''}`}
          onClick={() => { setActiveFilter('submitted'); setPage(1); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#0076cc', fontSize: 24 }}>send</span>
            <span style={{ fontSize: 11, background: '#e0f2fe', color: '#0076cc', padding: '2px 6px', borderRadius: 4 }}>In Review</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#0076cc' }}>{metrics.submitted}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Submitted</div>
        </div>

        {/* Card 6: Evaluated */}
        <div
          className={`sw-stat-card ${activeFilter === 'evaluated' ? 'active' : ''}`}
          onClick={() => { setActiveFilter('evaluated'); setPage(1); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#008378', fontSize: 24 }}>fact_check</span>
            <span style={{ fontSize: 11, background: '#ccfbf1', color: '#008378', padding: '2px 6px', borderRadius: 4 }}>Graded</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#008378' }}>{metrics.evaluated}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Evaluated</div>
        </div>

        {/* Card 7: Overdue */}
        <div
          className={`sw-stat-card ${activeFilter === 'overdue' ? 'active' : ''}`}
          onClick={() => { setActiveFilter('overdue'); setPage(1); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="material-symbols-outlined" style={{ color: '#ba1a1a', fontSize: 24 }}>warning</span>
            <span style={{ fontSize: 11, background: '#ffe4e6', color: '#ba1a1a', padding: '2px 6px', borderRadius: 4 }}>Urgent</span>
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#ba1a1a' }}>{metrics.overdue}</div>
          <div style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Overdue</div>
        </div>
      </div>

      {/* 3. Toolbar: Status Filters, Course Filter, Search & Sort */}
      <div style={{ background: '#ffffff', borderRadius: 12, padding: '16px', border: '1px solid #e5e7eb', marginBottom: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
        {/* Status Tabs */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, borderBottom: '1px solid #f1f5f9', marginBottom: 14 }}>
          {[
            { id: 'all', label: `All (${metrics.totalAssignments})` },
            { id: 'not_started', label: `Not Started (${metrics.notStarted})` },
            { id: 'pending', label: `Submission Pending (${metrics.submissionPending})` },
            { id: 'submitted', label: `Submitted (${metrics.submitted})` },
            { id: 'evaluated', label: `Evaluated (${metrics.evaluated})` },
            { id: 'overdue', label: `Overdue (${metrics.overdue})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveFilter(tab.id); setPage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                background: activeFilter === tab.id ? '#ea1e1c' : '#f1f5f9',
                color: activeFilter === tab.id ? '#ffffff' : '#475569',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filter Controls Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          {/* Search Box */}
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
            <span className="material-symbols-outlined" style={{ position: 'absolute', left: 10, top: 9, color: '#94a3b8', fontSize: 18 }}>
              search
            </span>
            <input
              type="text"
              placeholder="Search by title, topic, or course..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              style={{
                width: '100%',
                padding: '8px 12px 8px 34px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 13,
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Course Filter Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Course:</span>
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
            </div>

            {/* Sort Dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, background: '#ffffff' }}
              >
                <option value="due">Due Date</option>
                <option value="course">Course Code</option>
                <option value="marks">Total Marks</option>
                <option value="status">Status</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Filterable Assignments Table */}
      <div style={{ background: '#ffffff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="sw-table">
            <thead>
              <tr>
                <th>Assignment Title</th>
                <th>Course</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Score / Grade</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.length > 0 ? (
                assignments.map((assign) => {
                  const hasSub = assign.submission;
                  const feedback = assign.feedback;
                  const isOverdue = assign.status_id === 'overdue';

                  return (
                    <tr key={assign.id}>
                      <td style={{ maxWidth: 320 }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                          <span
                            className="material-symbols-outlined"
                            style={{
                              color: assign.status_id === 'pending' ? '#ea1e1c' : '#64748b',
                              fontSize: 20,
                              marginTop: 2
                            }}
                          >
                            {assign.status_id === 'pending' ? 'terminal' : 'description'}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>
                              {assign.title}
                            </div>
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                              {assign.topic || 'General Assignment'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ fontWeight: 700, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                          {assign.course_code || 'CS'}
                        </span>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                          {assign.course_title?.slice(0, 22) || ''}
                        </div>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontSize: 13, color: isOverdue ? '#ba1a1a' : '#1e293b', fontWeight: isOverdue ? 700 : 500 }}>
                          {assign.deadline?.due_date ? new Date(assign.deadline.due_date).toLocaleDateString() : 'N/A'}
                        </div>
                        {isOverdue && (
                          <span style={{ fontSize: 10, background: '#fee2e2', color: '#b91c1c', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>
                            Overdue
                          </span>
                        )}
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className={`sw-badge sw-badge-${assign.status_id}`}>
                          {assign.status_id?.replace('_', ' ')}
                        </span>
                      </td>

                      <td style={{ whiteSpace: 'nowrap' }}>
                        {feedback ? (
                          <div>
                            <span style={{ fontWeight: 800, color: '#15803d', fontSize: 14 }}>
                              {feedback.score} / {feedback.total_marks || assign.total_marks}
                            </span>
                            <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 700, background: '#dcfce7', color: '#166534', padding: '2px 6px', borderRadius: 4 }}>
                              {feedback.letter_grade || 'A'}
                            </span>
                          </div>
                        ) : hasSub ? (
                          <span style={{ fontSize: 12, color: '#0076cc', fontStyle: 'italic' }}>Submitted • Pending Evaluation</span>
                        ) : (
                          <span style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>Unsubmitted</span>
                        )}
                      </td>

                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          {/* Details Button */}
                          <button
                            className="sw-btn sw-btn-secondary"
                            onClick={() => setSelectedAssignment(assign)}
                            title="View assignment guidelines and submission details"
                          >
                            Details
                          </button>

                          {/* Direct Document Studio Annotation Button */}
                          <button
                            className="sw-btn sw-btn-studio"
                            onClick={() => {
                              const starterAtt = assign.attachments?.find(a => a.is_starter_template) || assign.attachments?.[0];
                              onOpenStudio({
                                assignmentId: assign.id,
                                attachmentUrl: starterAtt ? starterAtt.file_url : '',
                                title: `${assign.title} (Annotated)`
                              });
                            }}
                            title="Open worksheet or starter image directly in Document Studio"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>edit_document</span>
                            Studio
                          </button>

                          {/* Student Submit Button */}
                          <button
                            className="sw-btn sw-btn-primary"
                            onClick={() => setShowSubmitModal(assign)}
                            title="Submit or resubmit your file"
                          >
                            Submit
                          </button>

                          {/* Instructor Evaluation Button */}
                          {isInstructorOrAdmin && hasSub && (
                            <button
                              className="sw-btn"
                              style={{ background: '#008378', color: '#ffffff' }}
                              onClick={() => setShowEvaluateModal({ assignment: assign, submission: hasSub })}
                              title="Grade student submission"
                            >
                              Grade
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: '#64748b' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 40, color: '#cbd5e1', marginBottom: 8 }}>
                      assignment_turned_in
                    </span>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>No assignments found matching current filter.</div>
                    <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0 0' }}>Try changing the status tab or search keywords.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', fontSize: 13, color: '#64748b' }}>
          <div>
            Showing <strong>{assignments.length}</strong> of <strong>{pagination.totalCount}</strong> assignments
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              className="sw-btn sw-btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              style={{ padding: '4px 10px', fontSize: 12 }}
            >
              Previous
            </button>
            <span style={{ fontWeight: 600, color: '#1e293b' }}>
              Page {page} of {pagination.totalPages || 1}
            </span>
            <button
              className="sw-btn sw-btn-secondary"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              style={{ padding: '4px 10px', fontSize: 12 }}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Active Modals */}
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
