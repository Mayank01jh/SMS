import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// PostgreSQL Client Setup
const pool = process.env.DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DATABASE_URL })
  : null;

// Initial Seed Data to match exact specifications and video mockups
const initialSeed = {
  courses: [
    {
      id: 'course_cs302',
      course_code: 'CS-302',
      title: 'Advanced Distributed Algorithms & Systems',
      instructor_name: 'Dr. Marcus Vance',
      instructor_email: 'm.vance@university.edu',
      credits: 4,
      progress: 68,
      semester: 'Fall 2026',
      department: 'Computer Science',
      description: 'Focuses on consensus protocols (Raft, Paxos), distributed storage engines, MapReduce processing pipelines, and Byzantine fault tolerance.'
    },
    {
      id: 'course_phys210',
      course_code: 'PHYS-210',
      title: 'Experimental Classical & Quantum Mechanics',
      instructor_name: 'Prof. Helen Becker',
      instructor_email: 'h.becker@university.edu',
      credits: 4,
      progress: 54,
      semester: 'Fall 2026',
      department: 'Physics',
      description: 'Laboratory investigations into simple harmonic oscillators, damping ratios, optical interferometry, and wave packet superposition.'
    },
    {
      id: 'course_math240',
      course_code: 'MATH-240',
      title: 'Multivariable Calculus & Differential Geometry',
      instructor_name: 'Dr. Arthur Pendelton',
      instructor_email: 'a.pendelton@university.edu',
      credits: 3,
      progress: 82,
      semester: 'Fall 2026',
      department: 'Mathematics',
      description: 'Vector fields, Green’s and Stokes’ Theorems, manifold surface curvatures, and Lagrangian multipliers in constraint optimization.'
    },
    {
      id: 'course_chem110',
      course_code: 'CHEM-110',
      title: 'Synthetic Organic Chemistry & Spectroscopy',
      instructor_name: 'Dr. Sarah Lin',
      instructor_email: 's.lin@university.edu',
      credits: 4,
      progress: 40,
      semester: 'Fall 2026',
      department: 'Chemistry',
      description: 'Reaction mechanisms, nucleophilic acyl substitution, mass spectrometry interpretation, and NMR spectral analysis.'
    },
    {
      id: 'course_bio201',
      course_code: 'BIO-201',
      title: 'Genomics & Molecular Cell Biology',
      instructor_name: 'Prof. Raymond Ward',
      instructor_email: 'r.ward@university.edu',
      credits: 3,
      progress: 75,
      semester: 'Fall 2026',
      department: 'Biological Sciences',
      description: 'CRISPR-Cas9 gene editing mechanisms, epigenetic methylation profiles, eukaryotic transcription cascades, and proteomics.'
    },
    {
      id: 'course_stat310',
      course_code: 'STAT-310',
      title: 'Applied Bayesian Inference & Machine Learning',
      instructor_name: 'Dr. Ananya Roy',
      instructor_email: 'a.roy@university.edu',
      credits: 3,
      progress: 90,
      semester: 'Fall 2026',
      department: 'Statistics',
      description: 'Markov Chain Monte Carlo (MCMC) simulations, hierarchical Bayesian priors, Gaussian processes, and probabilistic neural networks.'
    }
  ],
  assignment_statuses: [
    { id: 'not_started', label: 'Not Started', color: '#777777', description: 'Assignment assigned but no drafts created yet.' },
    { id: 'pending', label: 'Submission Pending', color: '#ea1e1c', description: 'Work started or deadline approaching; requires submission.' },
    { id: 'submitted', label: 'Submitted', color: '#0076cc', description: 'Submitted by student and awaiting instructor review.' },
    { id: 'evaluated', label: 'Evaluated', color: '#008378', description: 'Graded with instructor feedback.' },
    { id: 'overdue', label: 'Overdue', color: '#ba1a1a', description: 'Past deadline without valid submission.' }
  ],
  assignments: [
    {
      id: 'assign_1',
      course_id: 'course_phys210',
      title: 'Lab Report 2: Harmonic Oscillator Damping Ratios',
      topic: 'Simple Harmonic Motion & Underdamped Spring Systems',
      description: 'Complete the laboratory worksheet analyzing oscillatory displacement, phase shifts, and calculation of spring constant k and natural frequency omega_0.',
      total_marks: 100,
      status_id: 'pending',
      created_by_role: 'instructor',
      created_by_name: 'Prof. Helen Becker',
      instructions: 'Fill out questions 1 through 4 directly on the provided experimental worksheet. Annotate calculations and sign your completed report.',
      deadline: {
        id: 'dl_1',
        due_date: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days ahead
        grace_period_ends: new Date(Date.now() + 86400000 * 4).toISOString(),
        late_submission_allowed: true,
        penalty_percentage_per_day: 5
      },
      attachments: [
        {
          id: 'att_1',
          filename: 'PHYS210_Harmonic_Worksheet.png',
          file_type: 'image/png',
          file_size: 450200,
          file_url: '/assets/sample-worksheet.png',
          is_starter_template: true
        }
      ]
    },
    {
      id: 'assign_2',
      course_id: 'course_cs302',
      title: 'Assignment #4: Distributed Graph Algorithms & MapReduce',
      topic: 'Graph Partitioning, PageRank & MapReduce Simulators',
      description: 'Implement distributed PageRank on large graphs. Provide time-complexity proofs and trace edge-cut matrix partitions.',
      total_marks: 100,
      status_id: 'pending',
      created_by_role: 'instructor',
      created_by_name: 'Dr. Marcus Vance',
      instructions: 'Submit your write-up including formal convergence proofs and benchmark charts.',
      deadline: {
        id: 'dl_2',
        due_date: new Date(Date.now() + 86400000).toISOString(), // 1 day ahead
        grace_period_ends: new Date(Date.now() + 86400000 * 2).toISOString(),
        late_submission_allowed: true,
        penalty_percentage_per_day: 10
      },
      attachments: [
        {
          id: 'att_2',
          filename: 'CS302_Assignment_Brief.pdf',
          file_type: 'application/pdf',
          file_size: 320000,
          file_url: '/assets/sample-brief.pdf',
          is_starter_template: false
        }
      ]
    },
    {
      id: 'assign_3',
      course_id: 'course_stat310',
      title: 'Lab Report 3: Neural Net Optimization & Loss Surfaces',
      topic: 'AdamW vs SGD on Fashion-MNIST with Bayesian Priors',
      description: 'Comparative empirical evaluation of gradient descent optimizers on convex vs non-convex loss topologies.',
      total_marks: 100,
      status_id: 'evaluated',
      created_by_role: 'instructor',
      created_by_name: 'Dr. Ananya Roy',
      instructions: 'Include hyperparameter grid tables and learning curve comparisons.',
      deadline: {
        id: 'dl_3',
        due_date: new Date(Date.now() - 86400000 * 7).toISOString(),
        grace_period_ends: new Date(Date.now() - 86400000 * 5).toISOString(),
        late_submission_allowed: false,
        penalty_percentage_per_day: 0
      },
      attachments: []
    },
    {
      id: 'assign_4',
      course_id: 'course_math240',
      title: 'Problem Set 5: Stokes Theorem & Flux Integrals',
      topic: 'Surface Integrals over Compact Manifolds',
      description: 'Compute boundary curve line integrals and compare them with curl vector flux across hemispherical caps.',
      total_marks: 50,
      status_id: 'submitted',
      created_by_role: 'instructor',
      created_by_name: 'Dr. Arthur Pendelton',
      instructions: 'Show detailed algebraic integration steps for every question.',
      deadline: {
        id: 'dl_4',
        due_date: new Date(Date.now() - 86400000).toISOString(),
        grace_period_ends: new Date(Date.now() + 86400000).toISOString(),
        late_submission_allowed: true,
        penalty_percentage_per_day: 5
      },
      attachments: []
    },
    {
      id: 'assign_5',
      course_id: 'course_chem110',
      title: 'Spectroscopy Analysis: Unknown Ester Characterization',
      topic: '1H-NMR, 13C-NMR & IR Interpretation',
      description: 'Deduce chemical structures from infrared absorption bands and proton coupling multiplet peaks.',
      total_marks: 100,
      status_id: 'overdue',
      created_by_role: 'instructor',
      created_by_name: 'Dr. Sarah Lin',
      instructions: 'Annotate IR spectrum graphs and indicate chemical shift ppm ranges.',
      deadline: {
        id: 'dl_5',
        due_date: new Date(Date.now() - 86400000 * 3).toISOString(),
        grace_period_ends: new Date(Date.now() - 86400000 * 1).toISOString(),
        late_submission_allowed: true,
        penalty_percentage_per_day: 10
      },
      attachments: []
    },
    {
      id: 'assign_6',
      course_id: 'course_bio201',
      title: 'Reading Reflection: CRISPR-Cas9 Cleavage Specificity',
      topic: 'Off-Target Cleavage & Guide RNA Mismatch Rates',
      description: 'Critical review of recent peer-reviewed findings on base-editing precision and Cas12a alternatives.',
      total_marks: 50,
      status_id: 'not_started',
      created_by_role: 'instructor',
      created_by_name: 'Prof. Raymond Ward',
      instructions: 'Write a 2-page critical appraisal with at least 5 scholarly citations.',
      deadline: {
        id: 'dl_6',
        due_date: new Date(Date.now() + 86400000 * 6).toISOString(),
        grace_period_ends: new Date(Date.now() + 86400000 * 8).toISOString(),
        late_submission_allowed: true,
        penalty_percentage_per_day: 5
      },
      attachments: []
    }
  ],
  submissions: [
    {
      id: 'sub_3',
      assignment_id: 'assign_3',
      student_id: 'student_elena',
      student_name: 'Elena Rostova',
      submitted_at: new Date(Date.now() - 86400000 * 8).toISOString(),
      submission_notes: 'Uploaded report with full loss curve plots and code repository link.',
      file_name: 'Elena_Rostova_NeuralNet_Report.pdf',
      file_url: '/uploads/sample_report.pdf',
      file_type: 'application/pdf',
      file_size: 1048576,
      version: 1,
      status: 'evaluated'
    },
    {
      id: 'sub_4',
      assignment_id: 'assign_4',
      student_id: 'student_elena',
      student_name: 'Elena Rostova',
      submitted_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      submission_notes: 'Handwritten mathematical derivations completed and scanned.',
      file_name: 'Stokes_Theorem_Derivations.pdf',
      file_url: '/uploads/stokes_sample.pdf',
      file_type: 'application/pdf',
      file_size: 840000,
      version: 1,
      status: 'submitted'
    }
  ],
  feedbacks: [
    {
      id: 'fb_3',
      submission_id: 'sub_3',
      assignment_id: 'assign_3',
      evaluated_by: 'Dr. Ananya Roy',
      evaluated_by_role: 'instructor',
      score: 96.0,
      total_marks: 100,
      letter_grade: 'A+',
      general_feedback: 'Outstanding experimental rigor! Your comparison of AdamW weight decay decoupling vs standard L2 regularization on saddle points was exceptionally well reasoned. Excellent formatting and clarity.',
      rubric_scores: {
        theoretical_grounding: 20,
        experimental_design: 20,
        data_visualization: 19,
        discussion_rigor: 19,
        presentation: 18
      },
      evaluated_at: new Date(Date.now() - 86400000 * 5).toISOString()
    }
  ],
  document_projects: [
    {
      id: 'proj_phys210_lab2',
      title: 'PHYS-210 Harmonic Worksheet - Draft 1',
      owner_id: 'student_elena',
      description: 'Annotated physics worksheet with calculated spring constant and angular frequencies.',
      assignment_id: 'assign_1',
      current_version: 1,
      page_count: 1,
      export_settings: { pageSize: 'A4', orientation: 'portrait', margins: 'normal', dpi: 300 },
      is_template: false,
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      updated_at: new Date(Date.now() - 1800000).toISOString(),
      pages: [
        {
          id: 'page_1_phys',
          project_id: 'proj_phys210_lab2',
          page_number: 1,
          width: 794,
          height: 1123,
          background_type: 'worksheet',
          background_asset_url: '',
          background_locked: true,
          text_layers: [
            {
              id: 'layer_1',
              page_id: 'page_1_phys',
              content: 'k = 42.5 N/m, using Δx = 0.12m → F = -kx = -5.10 N',
              font_family: "'Caveat', cursive",
              font_size: 26,
              color: '#1E3A8A',
              letter_spacing: 0,
              word_spacing: 2,
              line_height: 1.4,
              alignment: 'left',
              opacity: 0.95,
              rotation: 1.2,
              x_pos: 180,
              y_pos: 240,
              width: 480,
              height: 50,
              z_index: 1,
              is_handwriting_style: true
            },
            {
              id: 'layer_2',
              page_id: 'page_1_phys',
              content: '∴ Natural angular frequency ω₀ = √(k/m) = 9.72 rad/s',
              font_family: "'Patrick Hand', cursive",
              font_size: 22,
              color: '#374151',
              letter_spacing: 0.5,
              word_spacing: 2,
              line_height: 1.4,
              alignment: 'left',
              opacity: 0.90,
              rotation: -0.8,
              x_pos: 180,
              y_pos: 340,
              width: 460,
              height: 48,
              z_index: 2,
              is_handwriting_style: true
            }
          ]
        }
      ],
      versions: [
        {
          id: 'ver_1',
          project_id: 'proj_phys210_lab2',
          version_number: 1,
          comment: 'Initial calculations draft',
          created_at: new Date(Date.now() - 3600000 * 4).toISOString()
        }
      ],
      exports: []
    }
  ]
};

// In-Memory & Local JSON Store
let dbData = null;

function loadLocalData() {
  if (dbData) return dbData;
  if (fs.existsSync(DB_FILE)) {
    try {
      dbData = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      return dbData;
    } catch (e) {
      console.warn('Could not read existing db.json, initializing from seed.', e);
    }
  }
  dbData = JSON.parse(JSON.stringify(initialSeed));
  saveLocalData();
  return dbData;
}

function saveLocalData() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local db.json:', err);
  }
}

// Database Operations Implementation
export const DB = {
  // --- COURSES ---
  async getCourses() {
    const data = loadLocalData();
    return data.courses;
  },

  async getCourseById(id) {
    const data = loadLocalData();
    const course = data.courses.find(c => c.id === id || c.course_code === id);
    if (!course) return null;
    const assignments = data.assignments.filter(a => a.course_id === course.id);
    return { ...course, assignments };
  },

  async createCourse(courseData, role) {
    if (role === 'student') {
      throw new Error('Students are not authorized to create courses.');
    }
    const data = loadLocalData();
    const newCourse = {
      id: `course_${uuidv4().slice(0, 8)}`,
      course_code: courseData.course_code,
      title: courseData.title,
      instructor_name: courseData.instructor_name || 'Dr. Marcus Vance',
      instructor_email: courseData.instructor_email || '',
      credits: parseInt(courseData.credits, 10) || 3,
      progress: 0,
      semester: courseData.semester || 'Fall 2026',
      department: courseData.department || 'General',
      description: courseData.description || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.courses.push(newCourse);
    saveLocalData();
    return newCourse;
  },

  // --- ASSIGNMENTS ---
  async getAssignments(filters = {}) {
    const data = loadLocalData();
    let result = [...data.assignments];

    // Compute dynamic status based on due dates if needed
    const now = Date.now();
    result = result.map(assign => {
      const course = data.courses.find(c => c.id === assign.course_id);
      const submission = data.submissions.find(s => s.assignment_id === assign.id);
      const feedback = data.feedbacks.find(f => f.assignment_id === assign.id);
      
      let effectiveStatus = assign.status_id;
      if (feedback) {
        effectiveStatus = 'evaluated';
      } else if (submission) {
        effectiveStatus = 'submitted';
      } else if (assign.deadline && new Date(assign.deadline.due_date).getTime() < now) {
        effectiveStatus = 'overdue';
      }

      return {
        ...assign,
        status_id: effectiveStatus,
        course_title: course ? course.title : '',
        course_code: course ? course.course_code : '',
        submission: submission || null,
        feedback: feedback || null
      };
    });

    // Apply Filter Tab: All, not_started, pending, submitted, evaluated, overdue
    if (filters.status && filters.status !== 'all') {
      result = result.filter(a => a.status_id === filters.status);
    }

    // Apply Course Filter
    if (filters.course_id && filters.course_id !== 'all') {
      result = result.filter(a => a.course_id === filters.course_id);
    }

    // Apply Search Filter (title, topic, course code)
    if (filters.search && filters.search.trim()) {
      const q = filters.search.toLowerCase();
      result = result.filter(a => 
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.topic && a.topic.toLowerCase().includes(q)) ||
        (a.course_code && a.course_code.toLowerCase().includes(q)) ||
        (a.description && a.description.toLowerCase().includes(q))
      );
    }

    // Apply Sorting
    if (filters.sort) {
      if (filters.sort === 'due') {
        result.sort((a, b) => new Date(a.deadline?.due_date || 0) - new Date(b.deadline?.due_date || 0));
      } else if (filters.sort === 'course') {
        result.sort((a, b) => (a.course_code || '').localeCompare(b.course_code || ''));
      } else if (filters.sort === 'marks') {
        result.sort((a, b) => (b.total_marks || 0) - (a.total_marks || 0));
      } else if (filters.sort === 'status') {
        result.sort((a, b) => a.status_id.localeCompare(b.status_id));
      }
    }

    // Pagination
    const totalCount = result.length;
    const page = parseInt(filters.page, 10) || 1;
    const limit = parseInt(filters.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const paginatedItems = result.slice(startIndex, startIndex + limit);

    // Compute Metrics Dashboard Stats
    const allAssignmentsForMetrics = data.assignments.map(assign => {
      const submission = data.submissions.find(s => s.assignment_id === assign.id);
      const feedback = data.feedbacks.find(f => f.assignment_id === assign.id);
      if (feedback) return 'evaluated';
      if (submission) return 'submitted';
      if (assign.deadline && new Date(assign.deadline.due_date).getTime() < now) return 'overdue';
      return assign.status_id || 'not_started';
    });

    const metrics = {
      totalCourses: data.courses.length,
      totalAssignments: data.assignments.length,
      notStarted: allAssignmentsForMetrics.filter(s => s === 'not_started').length,
      submissionPending: allAssignmentsForMetrics.filter(s => s === 'pending').length,
      submitted: allAssignmentsForMetrics.filter(s => s === 'submitted').length,
      evaluated: allAssignmentsForMetrics.filter(s => s === 'evaluated').length,
      overdue: allAssignmentsForMetrics.filter(s => s === 'overdue').length
    };

    return {
      assignments: paginatedItems,
      metrics,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  },

  async getAssignmentById(id) {
    const data = loadLocalData();
    const assign = data.assignments.find(a => a.id === id);
    if (!assign) return null;
    const course = data.courses.find(c => c.id === assign.course_id);
    const submissions = data.submissions.filter(s => s.assignment_id === assign.id);
    const feedback = data.feedbacks.find(f => f.assignment_id === assign.id);
    return {
      ...assign,
      course,
      submissions,
      feedback: feedback || null
    };
  },

  async createAssignment(assignmentData, role) {
    if (role === 'student') {
      throw new Error('Students are not authorized to create assignments.');
    }
    const data = loadLocalData();
    const newId = `assign_${uuidv4().slice(0, 8)}`;
    const newAssignment = {
      id: newId,
      course_id: assignmentData.course_id,
      title: assignmentData.title,
      topic: assignmentData.topic || '',
      description: assignmentData.description || '',
      total_marks: parseInt(assignmentData.total_marks, 10) || 100,
      status_id: 'not_started',
      created_by_role: role || 'instructor',
      created_by_name: assignmentData.created_by_name || 'Dr. Marcus Vance',
      instructions: assignmentData.instructions || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deadline: {
        id: `dl_${uuidv4().slice(0, 8)}`,
        due_date: assignmentData.due_date || new Date(Date.now() + 86400000 * 7).toISOString(),
        grace_period_ends: assignmentData.grace_period_ends || new Date(Date.now() + 86400000 * 9).toISOString(),
        late_submission_allowed: assignmentData.late_submission_allowed !== false,
        penalty_percentage_per_day: assignmentData.penalty_percentage_per_day || 5
      },
      attachments: assignmentData.attachments || []
    };
    data.assignments.unshift(newAssignment);
    saveLocalData();
    return newAssignment;
  },

  // --- SUBMISSIONS & WORKFLOW ---
  async createSubmission(assignmentId, submissionData, role) {
    const data = loadLocalData();
    const assign = data.assignments.find(a => a.id === assignmentId);
    if (!assign) throw new Error('Assignment not found');

    const newSubmission = {
      id: `sub_${uuidv4().slice(0, 8)}`,
      assignment_id: assignmentId,
      student_id: submissionData.student_id || 'student_elena',
      student_name: submissionData.student_name || 'Elena Rostova',
      submitted_at: new Date().toISOString(),
      submission_notes: submissionData.submission_notes || '',
      document_project_id: submissionData.document_project_id || null,
      file_name: submissionData.file_name || 'Submission_Document.pdf',
      file_url: submissionData.file_url || '',
      file_type: submissionData.file_type || 'application/pdf',
      file_size: submissionData.file_size || 0,
      version: (data.submissions.filter(s => s.assignment_id === assignmentId).length) + 1,
      status: 'submitted',
      created_at: new Date().toISOString()
    };

    data.submissions.push(newSubmission);
    // Update assignment status
    assign.status_id = 'submitted';
    assign.updated_at = new Date().toISOString();
    saveLocalData();
    return newSubmission;
  },

  // --- EVALUATION & FEEDBACK ---
  // CRITICAL REQUIREMENT: Never allow students to modify assignment grades or instructor feedback
  async evaluateSubmission(submissionId, feedbackData, role) {
    if (role === 'student') {
      const err = new Error('Access Denied: Students are strictly forbidden from modifying assignment grades or instructor feedback.');
      err.statusCode = 403;
      throw err;
    }

    const data = loadLocalData();
    const submission = data.submissions.find(s => s.id === submissionId);
    if (!submission) throw new Error('Submission not found');
    const assignment = data.assignments.find(a => a.id === submission.assignment_id);

    let feedback = data.feedbacks.find(f => f.submission_id === submissionId);
    if (feedback) {
      // Update existing feedback
      feedback.score = parseFloat(feedbackData.score);
      feedback.letter_grade = feedbackData.letter_grade || 'A';
      feedback.general_feedback = feedbackData.general_feedback || '';
      feedback.rubric_scores = feedbackData.rubric_scores || feedback.rubric_scores;
      feedback.evaluated_by = feedbackData.evaluated_by || 'Dr. Marcus Vance';
      feedback.evaluated_by_role = role;
      feedback.updated_at = new Date().toISOString();
    } else {
      // Create new feedback
      feedback = {
        id: `fb_${uuidv4().slice(0, 8)}`,
        submission_id: submissionId,
        assignment_id: submission.assignment_id,
        evaluated_by: feedbackData.evaluated_by || 'Dr. Marcus Vance',
        evaluated_by_role: role,
        score: parseFloat(feedbackData.score),
        total_marks: assignment ? assignment.total_marks : 100,
        letter_grade: feedbackData.letter_grade || 'A',
        general_feedback: feedbackData.general_feedback || '',
        rubric_scores: feedbackData.rubric_scores || {},
        evaluated_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      data.feedbacks.push(feedback);
    }

    submission.status = 'evaluated';
    if (assignment) {
      assignment.status_id = 'evaluated';
      assignment.updated_at = new Date().toISOString();
    }

    saveLocalData();
    return feedback;
  },

  // --- DOCUMENT STUDIO PROJECTS ---
  async getDocumentProjects(ownerId = 'student_elena') {
    const data = loadLocalData();
    return data.document_projects.map(p => ({
      id: p.id,
      title: p.title,
      owner_id: p.owner_id,
      description: p.description,
      assignment_id: p.assignment_id,
      current_version: p.current_version,
      page_count: p.pages ? p.pages.length : (p.page_count || 1),
      created_at: p.created_at,
      updated_at: p.updated_at,
      export_settings: p.export_settings
    }));
  },

  async getDocumentProjectById(id) {
    const data = loadLocalData();
    const proj = data.document_projects.find(p => p.id === id);
    if (!proj) return null;
    return proj;
  },

  async saveDocumentProject(projectData) {
    const data = loadLocalData();
    let proj = data.document_projects.find(p => p.id === projectData.id);
    const now = new Date().toISOString();

    if (proj) {
      // Update existing draft
      proj.title = projectData.title || proj.title;
      proj.description = projectData.description || proj.description;
      proj.pages = projectData.pages || proj.pages;
      proj.export_settings = projectData.export_settings || proj.export_settings;
      proj.page_count = (projectData.pages || proj.pages).length;
      proj.updated_at = now;
      proj.current_version = (proj.current_version || 1) + 1;
      
      // Push to version history
      if (!proj.versions) proj.versions = [];
      proj.versions.unshift({
        id: `ver_${uuidv4().slice(0, 8)}`,
        project_id: proj.id,
        version_number: proj.current_version,
        snapshot_data: {
          pagesCount: proj.page_count,
          layersCount: (proj.pages || []).reduce((acc, pg) => acc + (pg.text_layers || []).length, 0)
        },
        comment: projectData.comment || `Auto-saved draft v${proj.current_version}`,
        created_at: now
      });
    } else {
      // Create new project
      proj = {
        id: projectData.id || `proj_${uuidv4().slice(0, 8)}`,
        title: projectData.title || 'Untitled Document Project',
        owner_id: projectData.owner_id || 'student_elena',
        description: projectData.description || '',
        assignment_id: projectData.assignment_id || null,
        current_version: 1,
        page_count: (projectData.pages || []).length || 1,
        export_settings: projectData.export_settings || { pageSize: 'A4', orientation: 'portrait', margins: 'normal', dpi: 300 },
        is_template: false,
        created_at: now,
        updated_at: now,
        pages: projectData.pages || [
          {
            id: `page_${uuidv4().slice(0, 8)}`,
            project_id: projectData.id,
            page_number: 1,
            width: 794,
            height: 1123,
            background_type: 'blank',
            background_asset_url: '',
            background_locked: true,
            text_layers: []
          }
        ],
        versions: [
          {
            id: `ver_${uuidv4().slice(0, 8)}`,
            project_id: projectData.id,
            version_number: 1,
            comment: 'Project created',
            created_at: now
          }
        ],
        exports: []
      };
      data.document_projects.unshift(proj);
    }

    saveLocalData();
    return proj;
  },

  async deleteDocumentProject(id) {
    const data = loadLocalData();
    data.document_projects = data.document_projects.filter(p => p.id !== id);
    saveLocalData();
    return { success: true };
  },

  async recordDocumentExport(projectId, exportData) {
    const data = loadLocalData();
    const proj = data.document_projects.find(p => p.id === projectId);
    if (!proj) throw new Error('Project not found');
    if (!proj.exports) proj.exports = [];

    const newExport = {
      id: `exp_${uuidv4().slice(0, 8)}`,
      project_id: projectId,
      export_format: exportData.export_format, // 'png' or 'pdf'
      file_url: exportData.file_url,
      file_size: exportData.file_size || 0,
      page_count: exportData.page_count || 1,
      export_settings: exportData.export_settings,
      created_at: new Date().toISOString()
    };
    proj.exports.unshift(newExport);
    saveLocalData();
    return newExport;
  }
};
