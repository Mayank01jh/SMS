import React, { useState, useEffect } from 'react';
import { api, getCurrentRole } from '../../lib/api';
import AssignmentDetailModal from './AssignmentDetailModal';
import CreateAssignmentModal from './CreateAssignmentModal';

export default function CourseManagement({ onOpenStudio, onNavigate }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseDetails, setCourseDetails] = useState(null);
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const currentRole = getCurrentRole();
  const isInstructorOrAdmin = currentRole === 'instructor' || currentRole === 'administrator';

  // New course form
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDepartment, setNewDepartment] = useState('Computer Science');
  const [newCredits, setNewCredits] = useState(3);
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await api.getCourses();
      setCourses(data || []);
      if (data && data.length > 0 && !selectedCourse) {
        loadCourseDetails(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    }
  };

  const loadCourseDetails = async (id) => {
    try {
      const details = await api.getCourseById(id);
      setSelectedCourse(id);
      setCourseDetails(details);
    } catch (err) {
      console.error('Failed to load course details:', err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.createCourse({
        course_code: newCode,
        title: newTitle,
        department: newDepartment,
        credits: newCredits,
        description: newDescription
      });
      setShowCreateCourse(false);
      setNewCode('');
      setNewTitle('');
      setNewDescription('');
      await loadCourses();
    } catch (err) {
      alert(err.message || 'Could not create course');
    }
  };

  return (
    <div className="sw-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px 0' }}>
            Course Management & Academic Curriculum
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', margin: 0 }}>
            Manage active courses, inspect syllabus progress, and view course-wise assignments.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {isInstructorOrAdmin && (
            <button
              className="sw-btn sw-btn-primary"
              onClick={() => setShowCreateCourse(true)}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
              Add New Course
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20, alignItems: 'start' }}>
        {/* Left Column: Course Listing */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#334155', margin: 0 }}>Enrolled Courses ({courses.length})</h3>
          {courses.map(course => {
            const isSelected = selectedCourse === course.id;
            return (
              <div
                key={course.id}
                onClick={() => loadCourseDetails(course.id)}
                style={{
                  background: isSelected ? '#fffafa' : '#ffffff',
                  border: isSelected ? '2px solid #ea1e1c' : '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 16,
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 4px 12px rgba(234,30,28,0.1)' : '0 1px 3px rgba(0,0,0,0.03)',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 800, color: '#0076cc', background: '#e0f2fe', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                    {course.course_code}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', background: '#dcfce7', padding: '2px 6px', borderRadius: 4 }}>
                    {course.credits} Credits
                  </span>
                </div>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '4px 0 6px 0' }}>
                  {course.title}
                </h4>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>
                  Instructor: {course.instructor_name}
                </div>

                {/* Progress bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#475569', marginBottom: 4, fontWeight: 600 }}>
                    <span>Syllabus Progress</span>
                    <span>{course.progress || 0}%</span>
                  </div>
                  <div style={{ width: '100%', height: 6, background: '#e2e8f0', borderRadius: 9999, overflow: 'hidden' }}>
                    <div style={{ width: `${course.progress || 0}%`, height: '100%', background: '#ea1e1c', borderRadius: 9999 }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Course Details & Course-wise Assignments */}
        {courseDetails ? (
          <div style={{ background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <span style={{ fontWeight: 800, color: '#0076cc', background: '#e0f2fe', padding: '3px 10px', borderRadius: 6, fontSize: 13 }}>
                  {courseDetails.course_code}
                </span>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '8px 0 4px 0' }}>
                  {courseDetails.title}
                </h2>
                <div style={{ fontSize: 13, color: '#64748b' }}>
                  {courseDetails.department} • {courseDetails.semester} • {courseDetails.instructor_name} ({courseDetails.instructor_email})
                </div>
              </div>

              {isInstructorOrAdmin && (
                <button
                  className="sw-btn sw-btn-primary"
                  onClick={() => setShowCreateAssignment(true)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add_task</span>
                  Add Assignment
                </button>
              )}
            </div>

            {/* Course Description */}
            <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10, border: '1px solid #e2e8f0', marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 4 }}>
                Course Overview & Objectives
              </div>
              <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.6, margin: 0 }}>
                {courseDetails.description || 'Comprehensive university curriculum.'}
              </p>
            </div>

            {/* Course-wise Assignments */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', margin: 0 }}>
                  Course Assignments ({courseDetails.assignments?.length || 0})
                </h3>
              </div>

              {courseDetails.assignments && courseDetails.assignments.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {courseDetails.assignments.map(assign => (
                    <div
                      key={assign.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#f8fafc',
                        borderRadius: 8,
                        border: '1px solid #e2e8f0'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className={`sw-badge sw-badge-${assign.status_id}`}>
                            {assign.status_id?.replace('_', ' ')}
                          </span>
                          <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 14 }}>
                            {assign.title}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                          {assign.topic} • Total: {assign.total_marks} pts • Due: {new Date(assign.deadline?.due_date || Date.now()).toLocaleDateString()}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="sw-btn sw-btn-secondary"
                          onClick={() => setSelectedAssignment(assign)}
                        >
                          View Details
                        </button>
                        <button
                          className="sw-btn sw-btn-studio"
                          onClick={() => onOpenStudio({
                            assignmentId: assign.id,
                            title: `${assign.title} (Annotated)`
                          })}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: 15 }}>edit_document</span>
                          Studio
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: 24, textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: 8 }}>
                  No assignments posted for this course yet.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748b', background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0' }}>
            Select a course to view details and assignments.
          </div>
        )}
      </div>

      {/* Create Course Modal */}
      {showCreateCourse && (
        <div className="sw-modal-backdrop" onClick={() => setShowCreateCourse(false)}>
          <div className="sw-modal" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 16px 0', color: '#0f172a' }}>
              Create New University Course
            </h2>
            <form onSubmit={handleCreateCourse}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Course Code:</label>
                  <input
                    type="text"
                    placeholder="e.g. CS-401"
                    value={newCode}
                    onChange={e => setNewCode(e.target.value)}
                    required
                    style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Course Title:</label>
                  <input
                    type="text"
                    placeholder="e.g. Distributed Consensus Systems"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    required
                    style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Department:</label>
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={e => setNewDepartment(e.target.value)}
                    style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Credits:</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={newCredits}
                    onChange={e => setNewCredits(e.target.value)}
                    style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#334155', marginBottom: 4 }}>Description:</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  placeholder="Outline syllabus, key topics, prerequisites..."
                  style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="sw-btn sw-btn-secondary" onClick={() => setShowCreateCourse(false)}>
                  Cancel
                </button>
                <button type="submit" className="sw-btn sw-btn-primary">
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Assignment Modal for this Course */}
      {showCreateAssignment && (
        <CreateAssignmentModal
          initialCourseId={selectedCourse}
          onClose={() => setShowCreateAssignment(false)}
          onSuccess={async () => {
            setShowCreateAssignment(false);
            if (selectedCourse) await loadCourseDetails(selectedCourse);
          }}
        />
      )}

      {selectedAssignment && (
        <AssignmentDetailModal
          assignment={selectedAssignment}
          currentRole={currentRole}
          onClose={() => setSelectedAssignment(null)}
          onOpenStudio={onOpenStudio}
          onOpenSubmit={() => {}}
          onOpenEvaluate={() => {}}
        />
      )}
    </div>
  );
}
