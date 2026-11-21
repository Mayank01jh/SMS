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
    <div className="w-full pb-12 fade-in">
      {/* Top Ambient Glow Decorator */}
      <div className="relative w-full">
        {/* 1. Hero & Welcome Banner */}
        <div
          style={{
            background: '#ffffff',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.03)',
            marginBottom: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', padding: '3px 10px', background: 'rgba(234,30,28,0.1)', color: '#ea1e1c', borderRadius: 9999 }}>
                  Active Term • Fall 2026
                </span>
                <span style={{ fontSize: 12, color: '#16a34a', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#16a34a' }} />
                  Sync Active
                </span>
              </div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
                Welcome back, {currentUser.name}! 🎓
              </h1>
              <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
                Major: <strong style={{ color: '#0f172a' }}>{currentUser.title}</strong> • Academic Standing: <span style={{ color: '#ea1e1c', fontWeight: 700 }}>{currentUser.standing}</span>
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                className="sw-btn sw-btn-primary"
                onClick={() => onOpenStudio({ title: 'New Worksheet Draft' })}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>edit_document</span>
                <span>Launch Document Studio</span>
              </button>

              <button
                className="sw-btn sw-btn-secondary"
                onClick={() => onNavigate && onNavigate('assignments')}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>upload_file</span>
                <span>Upload Assignment</span>
              </button>

              {isInstructorOrAdmin && (
                <button
                  className="sw-btn"
                  style={{ background: '#008378', color: '#ffffff' }}
                  onClick={() => setShowCreateModal(true)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add_task</span>
                  <span>New Assignment</span>
                </button>
              )}

              <button
                className="sw-btn sw-btn-secondary"
                onClick={() => onNavigate && onNavigate('courses')}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>menu_book</span>
                <span>View Courses</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Metric Summary Cards (6 Cards) */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
          {/* Card 1: Courses */}
          <div
            className={`sw-stat-card ${selectedCourse !== 'all' ? 'active' : ''}`}
            onClick={() => onNavigate && onNavigate('courses')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(234,30,28,0.1)', color: '#ea1e1c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>auto_stories</span>
              </div>
              <span style={{ fontSize: 11, background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: 9999 }}>In Progress</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', fontFamily: 'monospace' }}>{metrics.totalCourses}</div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Active Courses</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#ea1e1c', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>verified</span>
              <span>100% Enrollment</span>
            </div>
          </div>

          {/* Card 2: Total Assignments */}
          <div
            className={`sw-stat-card ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => { setActiveFilter('all'); setPage(1); }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#e2e8f0', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>assignment</span>
              </div>
              <span style={{ fontSize: 11, background: '#e2e8f0', color: '#334155', padding: '2px 8px', borderRadius: 9999 }}>Curriculum</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', fontFamily: 'monospace' }}>{metrics.totalAssignments}</div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Total Assignments</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>folder_copy</span>
              <span>Across 6 subjects</span>
            </div>
          </div>

          {/* Card 3: Pending */}
          <div
            className={`sw-stat-card ${activeFilter === 'pending' ? 'active' : ''}`}
            onClick={() => { setActiveFilter('pending'); setPage(1); }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#f1f5f9', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>pending_actions</span>
              </div>
              <span style={{ fontSize: 11, background: '#e2e8f0', color: '#64748b', padding: '2px 8px', borderRadius: 9999 }}>Requires Action</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#ea1e1c', fontFamily: 'monospace' }}>{metrics.submissionPending}</div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Pending Tasks</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>schedule</span>
              <span>2 due this week</span>
            </div>
          </div>

          {/* Card 4: Submitted */}
          <div
            className={`sw-stat-card ${activeFilter === 'submitted' ? 'active' : ''}`}
            onClick={() => { setActiveFilter('submitted'); setPage(1); }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#e0f2fe', color: '#0076cc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>send</span>
              </div>
              <span style={{ fontSize: 11, background: '#e0f2fe', color: '#0076cc', padding: '2px 8px', borderRadius: 9999 }}>Turned In</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#0076cc', fontFamily: 'monospace' }}>{metrics.submitted}</div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Submitted Files</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#ea1e1c', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>done_all</span>
              <span>50% Completion</span>
            </div>
          </div>

          {/* Card 5: Evaluated */}
          <div
            className={`sw-stat-card ${activeFilter === 'evaluated' ? 'active' : ''}`}
            onClick={() => { setActiveFilter('evaluated'); setPage(1); }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>fact_check</span>
              </div>
              <span style={{ fontSize: 11, background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: 9999 }}>Graded</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#15803d', fontFamily: 'monospace' }}>{metrics.evaluated}</div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Evaluated Units</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#15803d', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>trending_up</span>
              <span>Avg: 94.2%</span>
            </div>
          </div>

          {/* Card 6: Overdue */}
          <div
            className={`sw-stat-card ${activeFilter === 'overdue' ? 'active' : ''}`}
            onClick={() => { setActiveFilter('overdue'); setPage(1); }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: '#fee2e2', color: '#ba1a1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>warning</span>
              </div>
              <span style={{ fontSize: 11, background: '#fee2e2', color: '#ba1a1a', padding: '2px 8px', borderRadius: 9999 }}>Urgent</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#ba1a1a', fontFamily: 'monospace' }}>{metrics.overdue}</div>
            <div style={{ fontSize: 13, color: '#64748b', fontWeight: 600 }}>Overdue Target</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#ba1a1a', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 15 }}>priority_high</span>
              <span>Grace period ends</span>
            </div>
          </div>
        </div>

        {/* 3. Main Workspace Split: Table (Left) + Widgets (Right) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          {/* LEFT: Assignment Management Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Table Controls Card */}
            <div style={{ background: '#ffffff', borderRadius: 14, padding: 16, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              {/* Filter Tabs */}
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 10, borderBottom: '1px solid #f1f5f9', marginBottom: 12 }}>
                {[
                  { id: 'all', label: `All (${metrics.totalAssignments})` },
                  { id: 'not_started', label: `Not Started (${metrics.notStarted})` },
                  { id: 'pending', label: `Submission Pending (${metrics.submissionPending})` },
                  { id: 'submitted', label: `Submitted (${metrics.submitted})` },
                  { id: 'evaluated', label: `Evaluated (${metrics.evaluated})` },
                  { id: 'overdue', label: `Overdue (${metrics.overdue})` }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => { setActiveFilter(t.id); setPage(1); }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 600,
                      border: 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      background: activeFilter === t.id ? '#ea1e1c' : '#f1f5f9',
                      color: activeFilter === t.id ? '#ffffff' : '#475569',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Search & Sorter Toolbar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
                  <span className="material-symbols-outlined" style={{ position: 'absolute', left: 10, top: 9, color: '#94a3b8', fontSize: 18 }}>
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search by title, topic, or code..."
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
                      <option key={c.id} value={c.id}>{c.course_code}: {c.title.slice(0, 22)}...</option>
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

            {/* Rich Table Container */}
            <div style={{ background: '#ffffff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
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
                        const feedback = assign.feedback;
                        const hasSub = assign.submission;
                        const isOverdue = assign.status_id === 'overdue';

                        return (
                          <tr key={assign.id}>
                            <td style={{ maxWidth: 300 }}>
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                                <div style={{ padding: 6, borderRadius: 6, background: '#f1f5f9', color: assign.status_id === 'pending' ? '#ea1e1c' : '#334155' }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>terminal</span>
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: 13 }}>
                                    {assign.title}
                                  </div>
                                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                    {assign.topic || 'Curriculum Assignment'}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td style={{ whiteSpace: 'nowrap' }}>
                              <span style={{ fontWeight: 700, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                                {assign.course_code}
                              </span>
                              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                                {assign.course_title?.slice(0, 20)}...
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
                                  <strong style={{ color: '#15803d', fontSize: 14 }}>{feedback.score} / {feedback.total_marks || assign.total_marks}</strong>
                                  <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 700, background: '#dcfce7', color: '#166534', padding: '1px 6px', borderRadius: 4 }}>
                                    {feedback.letter_grade || 'A'}
                                  </span>
                                </div>
                              ) : hasSub ? (
                                <span style={{ fontSize: 12, color: '#0076cc', fontStyle: 'italic' }}>Submitted</span>
                              ) : (
                                <span style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>Unsubmitted</span>
                              )}
                            </td>

                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'inline-flex', gap: 6 }}>
                                <button
                                  className="sw-btn sw-btn-secondary"
                                  onClick={() => setSelectedAssignment(assign)}
                                >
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
                                  title="Open worksheet in Document Studio"
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: 15 }}>edit_document</span>
                                  Studio
                                </button>
                                <button
                                  className="sw-btn sw-btn-primary"
                                  onClick={() => setShowSubmitModal(assign)}
                                >
                                  Submit
                                </button>
                                {isInstructorOrAdmin && hasSub && (
                                  <button
                                    className="sw-btn"
                                    style={{ background: '#008378', color: '#ffffff' }}
                                    onClick={() => setShowEvaluateModal({ assignment: assign, submission: hasSub })}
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
                          No assignments found matching active filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div style={{ padding: '12px 18px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: '#64748b' }}>
                <div>
                  Showing <strong>{assignments.length}</strong> of <strong>{pagination.totalCount}</strong> assignments
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    className="sw-btn sw-btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    style={{ padding: '4px 8px', fontSize: 11 }}
                  >
                    Prev
                  </button>
                  <span style={{ fontWeight: 700, color: '#0f172a' }}>Page {page} of {pagination.totalPages || 1}</span>
                  <button
                    className="sw-btn sw-btn-secondary"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                    style={{ padding: '4px 8px', fontSize: 11 }}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Quick Widgets Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Widget 1: Upcoming Deadlines This Week */}
            <div style={{ background: '#ffffff', borderRadius: 14, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f172a', fontSize: 14 }}>
                  <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 20 }}>alarm</span>
                  Deadlines This Week
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, background: '#fee2e2', color: '#b91c1c', padding: '2px 8px', borderRadius: 9999 }}>
                  2 Critical
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Item 1 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 6, background: '#fee2e2', color: '#b91c1c', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase' }}>Oct</span>
                      <span style={{ fontSize: 13, fontWeight: 900 }}>28</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Assignment #4: Graph Alg.</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>CS-302 • 11:59 PM EST</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#b91c1c', background: '#fee2e2', padding: '2px 6px', borderRadius: 4 }}>
                    23h left
                  </span>
                </div>

                {/* Item 2 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 6, background: '#e2e8f0', color: '#334155', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase' }}>Oct</span>
                      <span style={{ fontSize: 13, fontWeight: 900 }}>30</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Physics Lab 2 Harmonic Deriv.</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>PHYS-210 • 5:00 PM EST</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#475569', background: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>
                    3d left
                  </span>
                </div>

                {/* Item 3 */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: 6, background: '#e2e8f0', color: '#334155', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase' }}>Nov</span>
                      <span style={{ fontSize: 13, fontWeight: 900 }}>02</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>Compiler Lexer Grammar</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>CS-415 • 11:59 PM EST</div>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#475569', background: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>
                    6d left
                  </span>
                </div>
              </div>

              {/* Semester Progress */}
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: '#475569' }}>Semester Progress (Week 8 of 16)</span>
                  <span style={{ fontWeight: 700, color: '#ea1e1c' }}>50%</span>
                </div>
                <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 9999, overflow: 'hidden' }}>
                  <div style={{ width: '50%', height: '100%', background: '#ea1e1c', borderRadius: 9999 }} />
                </div>
              </div>
            </div>

            {/* Widget 2: Recent Studio Annotations & Drafts */}
            <div style={{ background: '#ffffff', borderRadius: 14, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f172a', fontSize: 14 }}>
                  <span className="material-symbols-outlined" style={{ color: '#ea1e1c', fontSize: 20 }}>draw</span>
                  Studio Drafts &amp; Notes
                </div>
                <button
                  onClick={() => onNavigate && onNavigate('my_documents')}
                  style={{ background: 'none', border: 'none', color: '#ea1e1c', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  View All
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Draft Card 1 */}
                <div
                  onClick={() => onOpenStudio({ title: 'PHYS-210 Harmonic Worksheet - Draft 1' })}
                  style={{ display: 'flex', gap: 10, padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', cursor: 'pointer' }}
                >
                  <div style={{ width: 44, height: 56, borderRadius: 4, background: '#ffffff', border: '1px solid #cbd5e1', overflow: 'hidden', flexShrink: 0 }}>
                    <img src="/assets/sample-worksheet.png" alt="worksheet" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      PHYS210_Harmonic_Worksheet.pdf
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                      "k = 42.5 N/m, Δx = 0.12m → F = -5.10 N"
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4, fontSize: 10, color: '#ea1e1c', fontWeight: 600 }}>
                      <span>• 4 text layers</span>
                      <span>• Caveat cursive</span>
                    </div>
                  </div>
                </div>

                {/* Draft Card 2 */}
                <div
                  onClick={() => onOpenStudio({ title: 'Stokes Theorem Derivation Draft' })}
                  style={{ display: 'flex', gap: 10, padding: 10, borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', cursor: 'pointer' }}
                >
                  <div style={{ width: 44, height: 56, borderRadius: 4, background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#0076cc' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 24 }}>description</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      Stokes_Theorem_Derivation.pdf
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                      "Boundary line integral around closed curve C"
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4, fontSize: 10, color: '#0076cc', fontWeight: 600 }}>
                      <span>• 2 pages</span>
                      <span>• Verified draft</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
