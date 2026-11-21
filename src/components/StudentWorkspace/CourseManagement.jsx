import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import AssignmentDetailModal from './AssignmentDetailModal';
import SubmissionModal from './SubmissionModal';
import EvaluationModal from './EvaluationModal';
import CreateAssignmentModal from './CreateAssignmentModal';

export default function CourseManagement({ onOpenStudio, onNavigate }) {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseAssignments, setCourseAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [termFilter, setTermFilter] = useState('Spring 2024');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [detailAssignment, setDetailAssignment] = useState(null);
  const [submitAssignment, setSubmitAssignment] = useState(null);
  const [evalAssignment, setEvalAssignment] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const currentUser = api.getCurrentUser();
  const isInstructorOrAdmin = currentUser.role === 'instructor' || currentUser.role === 'administrator';

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await api.getCourses();
      setCourses(data);
      if (data.length > 0 && !selectedCourse) {
        selectCourse(data[0]);
      }
    } catch (err) {
      console.error('Failed to load courses', err);
    } finally {
      setLoading(false);
    }
  };

  const selectCourse = async (course) => {
    setSelectedCourse(course);
    try {
      const assignData = await api.getAssignments({ course_id: course.id });
      setCourseAssignments(assignData.assignments || []);
    } catch (err) {
      console.error('Failed to load assignments for course', err);
    }
  };

  const departments = ['ALL', 'Computer Science', 'Physics', 'Mathematics', 'Chemistry', 'Biology'];

  const filteredCourses = courses.filter((c) => {
    const matchesDept = departmentFilter === 'ALL' || c.department === departmentFilter;
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      {/* Top Banner / Breadcrumb & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
            <span>Academic Curriculum</span>
            <span>/</span>
            <span className="text-[#ea1e1c]">Course Management</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Active Academic Courses</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse enrolled courses, track syllabus milestones, view course-wise assignments and launch Document Studio.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isInstructorOrAdmin && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2.5 bg-[#ea1e1c] hover:bg-[#c91816] text-white text-sm font-semibold rounded-xl shadow-sm flex items-center gap-2 transition"
            >
              <span className="material-symbols-outlined text-lg">add_circle</span>
              New Assignment
            </button>
          )}
          <button
            onClick={() => onOpenStudio && onOpenStudio()}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl flex items-center gap-2 transition"
          >
            <span className="material-symbols-outlined text-lg">edit_note</span>
            Document Studio
          </button>
        </div>
      </div>

      {/* Filter Deck */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setDepartmentFilter(dept)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                departmentFilter === dept
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-400 text-sm">search</span>
            <input
              type="text"
              placeholder="Search code, title, prof..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ea1e1c]/20 focus:border-[#ea1e1c]"
            />
          </div>
          <select
            value={termFilter}
            onChange={(e) => setTermFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#ea1e1c]"
          >
            <option>Spring 2024</option>
            <option>Fall 2023</option>
            <option>Summer 2024</option>
          </select>
        </div>
      </div>

      {/* Main Grid: Courses Left (7 cols) + Selected Course Inspector Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Course Cards Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
            <span>COURSES ({filteredCourses.length})</span>
            <span>Click to inspect assignments & syllabus</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCourses.map((course) => {
              const isSelected = selectedCourse?.id === course.id;
              return (
                <div
                  key={course.id}
                  onClick={() => selectCourse(course)}
                  className={`cursor-pointer rounded-2xl p-5 border transition-all text-left relative overflow-hidden group ${
                    isSelected
                      ? 'bg-white border-[#ea1e1c] ring-2 ring-[#ea1e1c]/15 shadow-md'
                      : 'bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <span
                      className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-md tracking-wider uppercase"
                      style={{
                        backgroundColor: course.color ? `${course.color}15` : '#ea1e1c15',
                        color: course.color || '#ea1e1c',
                      }}
                    >
                      {course.code}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{course.credits || 4} Credits</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#ea1e1c] transition-colors line-clamp-1 mb-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-4">
                    <span className="material-symbols-outlined text-sm text-slate-400">person</span>
                    {course.instructor}
                  </p>

                  {/* Progress bar */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>Curriculum Progress</span>
                      <span className="text-slate-900 font-bold">{course.progress || 65}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${course.progress || 65}%`,
                          backgroundColor: course.color || '#ea1e1c',
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-50">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm text-slate-400">assignment</span>
                      {course.assignment_count || 4} assignments
                    </span>
                    <span className="text-xs font-semibold text-[#ea1e1c] group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      View <span className="material-symbols-outlined text-sm">chevron_right</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Course Details & Assignments Inspector */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6 sticky top-24">
          {selectedCourse ? (
            <>
              {/* Header */}
              <div className="border-b border-slate-100 pb-5">
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-xs font-bold px-2.5 py-0.5 rounded uppercase"
                    style={{
                      backgroundColor: selectedCourse.color ? `${selectedCourse.color}15` : '#ea1e1c15',
                      color: selectedCourse.color || '#ea1e1c',
                    }}
                  >
                    {selectedCourse.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {selectedCourse.department || 'Academic'}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{selectedCourse.title}</h2>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-slate-400">school</span>
                    {selectedCourse.instructor}
                  </span>
                  <span>•</span>
                  <span>{selectedCourse.term || 'Spring 2024'}</span>
                </p>
                {selectedCourse.description && (
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {selectedCourse.description}
                  </p>
                )}
              </div>

              {/* Course-wise Assignments */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Course Assignments ({courseAssignments.length})
                  </h4>
                  {isInstructorOrAdmin && (
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="text-xs text-[#ea1e1c] font-semibold hover:underline flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-sm">add</span> Add
                    </button>
                  )}
                </div>

                {courseAssignments.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-400 bg-slate-50 rounded-xl">
                    No assignments found for this course.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                    {courseAssignments.map((assign) => (
                      <div
                        key={assign.id}
                        className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition text-left space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{assign.title}</h5>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize whitespace-nowrap ${
                              assign.status === 'evaluated'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : assign.status === 'submitted'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : assign.status === 'overdue'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {assign.status.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">calendar_today</span>
                            Due {new Date(assign.due_date).toLocaleDateString()}
                          </span>
                          <span className="font-semibold text-slate-700">{assign.total_points} pts</span>
                        </div>

                        {/* Action buttons */}
                        <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                          <button
                            onClick={() => setDetailAssignment(assign)}
                            className="text-[11px] font-semibold text-slate-700 hover:text-[#ea1e1c] transition"
                          >
                            View Details
                          </button>

                          <div className="flex items-center gap-1.5">
                            {assign.attachments && assign.attachments.length > 0 && (
                              <button
                                onClick={() =>
                                  onOpenStudio &&
                                  onOpenStudio({
                                    imageUrl: assign.attachments[0].file_url,
                                    title: `${assign.title} - Annotation`,
                                    assignmentId: assign.id,
                                  })
                                }
                                title="Open in Document Studio"
                                className="px-2 py-1 bg-white border border-slate-200 hover:border-[#ea1e1c] hover:text-[#ea1e1c] rounded-md text-[10px] font-semibold text-slate-700 flex items-center gap-1 transition"
                              >
                                <span className="material-symbols-outlined text-xs">edit_note</span>
                                Studio
                              </button>
                            )}

                            {currentUser.role === 'student' && (
                              <button
                                onClick={() => setSubmitAssignment(assign)}
                                className="px-2 py-1 bg-[#ea1e1c] hover:bg-[#c91816] text-white rounded-md text-[10px] font-semibold transition"
                              >
                                {assign.status === 'submitted' || assign.status === 'evaluated'
                                  ? 'Resubmit'
                                  : 'Submit'}
                              </button>
                            )}

                            {isInstructorOrAdmin && (
                              <button
                                onClick={() => setEvalAssignment(assign)}
                                className="px-2 py-1 bg-slate-900 hover:bg-black text-white rounded-md text-[10px] font-semibold transition"
                              >
                                Evaluate
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-16 text-slate-400">
              <span className="material-symbols-outlined text-4xl mb-2 text-slate-300">school</span>
              <p className="text-xs">Select a course to view details and assignments.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {detailAssignment && (
        <AssignmentDetailModal
          assignment={detailAssignment}
          onClose={() => setDetailAssignment(null)}
          onOpenStudio={onOpenStudio}
          onSubmit={() => {
            const a = detailAssignment;
            setDetailAssignment(null);
            setSubmitAssignment(a);
          }}
          onEvaluate={() => {
            const a = detailAssignment;
            setDetailAssignment(null);
            setEvalAssignment(a);
          }}
        />
      )}

      {submitAssignment && (
        <SubmissionModal
          assignment={submitAssignment}
          onClose={() => setSubmitAssignment(null)}
          onSubmitted={() => {
            setSubmitAssignment(null);
            if (selectedCourse) selectCourse(selectedCourse);
          }}
        />
      )}

      {evalAssignment && (
        <EvaluationModal
          assignment={evalAssignment}
          onClose={() => setEvalAssignment(null)}
          onEvaluated={() => {
            setEvalAssignment(null);
            if (selectedCourse) selectCourse(selectedCourse);
          }}
        />
      )}

      {showCreateModal && (
        <CreateAssignmentModal
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            if (selectedCourse) selectCourse(selectedCourse);
          }}
          initialCourseId={selectedCourse?.id}
        />
      )}
    </div>
  );
}
