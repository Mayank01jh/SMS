/**
 * API client for Study Material Studio, Student Workspace, and Document Studio.
 * Connects to the backend server with seamless fallback and offline cache.
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ROLE_KEY = 'sms_user_role';

export const USER_ROLES = {
  STUDENT: {
    id: 'student',
    name: 'Elena Rostova',
    title: 'B.Sc. Computer Science (Year 3)',
    standing: 'Honors First Class (3.92 GPA)',
    avatar: 'ER'
  },
  INSTRUCTOR: {
    id: 'instructor',
    name: 'Dr. Marcus Vance',
    title: 'Associate Professor of Computer Science',
    standing: 'Faculty Lead — Distributed Systems',
    avatar: 'MV'
  },
  ADMINISTRATOR: {
    id: 'administrator',
    name: 'Academic Affairs Admin',
    title: 'University Registrar & Systems Office',
    standing: 'System Administrator Access',
    avatar: 'AA'
  }
};

export function getCurrentRole() {
  return localStorage.getItem(ROLE_KEY) || 'student';
}

export function setCurrentRole(role) {
  localStorage.setItem(ROLE_KEY, role);
  window.dispatchEvent(new CustomEvent('sms:role-changed', { detail: { role } }));
}

export function getCurrentUser() {
  const role = getCurrentRole();
  return USER_ROLES[role.toUpperCase()] || USER_ROLES.STUDENT;
}

async function request(endpoint, options = {}) {
  const role = getCurrentRole();
  const headers = {
    'Content-Type': 'application/json',
    'X-User-Role': role,
    ...(options.headers || {})
  };

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({ error: res.statusText }));
      const error = new Error(errBody.error || `Request failed with status ${res.status}`);
      error.status = res.status;
      throw error;
    }

    return await res.json();
  } catch (err) {
    // If backend isn't reachable (e.g. running in frontend-only preview), fall back to client DB
    if (err.name === 'TypeError' || err.message.includes('fetch')) {
      console.warn(`Backend connection failed (${endpoint}), falling back to local client state.`);
      return fallbackRequest(endpoint, options, role);
    }
    throw err;
  }
}

// -------------------------------------------------------------
// CLIENT-SIDE LOCAL FALLBACK STORAGE
// -------------------------------------------------------------
const LOCAL_DB_KEY = 'sms_platform_local_db';

function getLocalDB() {
  const raw = localStorage.getItem(LOCAL_DB_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) { /* ignore */ }
  }
  const defaultDB = {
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
          due_date: new Date(Date.now() + 86400000 * 2).toISOString(),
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
          due_date: new Date(Date.now() + 86400000).toISOString(),
          grace_period_ends: new Date(Date.now() + 86400000 * 2).toISOString(),
          late_submission_allowed: true,
          penalty_percentage_per_day: 10
        },
        attachments: []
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
            background_asset_url: '/assets/sample-worksheet.png',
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
  saveLocalDB(defaultDB);
  return defaultDB;
}

function saveLocalDB(db) {
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

function fallbackRequest(endpoint, options, role) {
  const db = getLocalDB();
  const method = (options.method || 'GET').toUpperCase();
  const url = new URL(endpoint, 'http://dummy.com');
  const pathname = url.pathname;
  const searchParams = url.searchParams;

  // GET /api/courses
  if (pathname === '/api/courses' && method === 'GET') {
    return db.courses;
  }

  // GET /api/courses/:id
  if (pathname.startsWith('/api/courses/') && method === 'GET') {
    const id = pathname.replace('/api/courses/', '');
    const course = db.courses.find(c => c.id === id || c.course_code === id);
    if (!course) throw new Error('Course not found');
    const assignments = db.assignments.filter(a => a.course_id === course.id);
    return { ...course, assignments };
  }

  // GET /api/assignments
  if (pathname === '/api/assignments' && method === 'GET') {
    let list = [...db.assignments];
    const now = Date.now();

    list = list.map(assign => {
      const course = db.courses.find(c => c.id === assign.course_id);
      const submission = db.submissions.find(s => s.assignment_id === assign.id);
      const feedback = db.feedbacks.find(f => f.assignment_id === assign.id);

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

    const statusFilter = searchParams.get('status');
    if (statusFilter && statusFilter !== 'all') {
      list = list.filter(a => a.status_id === statusFilter);
    }

    const courseFilter = searchParams.get('course_id');
    if (courseFilter && courseFilter !== 'all') {
      list = list.filter(a => a.course_id === courseFilter);
    }

    const searchFilter = searchParams.get('search');
    if (searchFilter && searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      list = list.filter(a =>
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.topic && a.topic.toLowerCase().includes(q)) ||
        (a.course_code && a.course_code.toLowerCase().includes(q)) ||
        (a.description && a.description.toLowerCase().includes(q))
      );
    }

    const sortFilter = searchParams.get('sort');
    if (sortFilter === 'due') {
      list.sort((a, b) => new Date(a.deadline?.due_date || 0) - new Date(b.deadline?.due_date || 0));
    } else if (sortFilter === 'course') {
      list.sort((a, b) => (a.course_code || '').localeCompare(b.course_code || ''));
    } else if (sortFilter === 'marks') {
      list.sort((a, b) => (b.total_marks || 0) - (a.total_marks || 0));
    } else if (sortFilter === 'status') {
      list.sort((a, b) => a.status_id.localeCompare(b.status_id));
    }

    const totalCount = list.length;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const startIndex = (page - 1) * limit;
    const paginatedItems = list.slice(startIndex, startIndex + limit);

    // Compute metrics
    const allAssignmentsForMetrics = db.assignments.map(assign => {
      const submission = db.submissions.find(s => s.assignment_id === assign.id);
      const feedback = db.feedbacks.find(f => f.assignment_id === assign.id);
      if (feedback) return 'evaluated';
      if (submission) return 'submitted';
      if (assign.deadline && new Date(assign.deadline.due_date).getTime() < now) return 'overdue';
      return assign.status_id || 'not_started';
    });

    const metrics = {
      totalCourses: db.courses.length,
      totalAssignments: db.assignments.length,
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
  }

  // GET /api/assignments/:id
  if (pathname.startsWith('/api/assignments/') && method === 'GET') {
    const id = pathname.replace('/api/assignments/', '');
    const assign = db.assignments.find(a => a.id === id);
    if (!assign) throw new Error('Assignment not found');
    const course = db.courses.find(c => c.id === assign.course_id);
    const submissions = db.submissions.filter(s => s.assignment_id === assign.id);
    const feedback = db.feedbacks.find(f => f.assignment_id === assign.id);
    return { ...assign, course, submissions, feedback: feedback || null };
  }

  // POST /api/assignments (Instructor/Admin)
  if (pathname === '/api/assignments' && method === 'POST') {
    if (role === 'student') {
      const err = new Error('Students are not authorized to create assignments.');
      err.status = 403;
      throw err;
    }
    const body = JSON.parse(options.body || '{}');
    const newAssignment = {
      id: `assign_${Date.now()}`,
      course_id: body.course_id,
      title: body.title,
      topic: body.topic || '',
      description: body.description || '',
      total_marks: parseInt(body.total_marks, 10) || 100,
      status_id: 'not_started',
      created_by_role: role,
      created_by_name: body.created_by_name || 'Dr. Marcus Vance',
      instructions: body.instructions || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      deadline: {
        due_date: body.due_date || new Date(Date.now() + 86400000 * 7).toISOString(),
        grace_period_ends: body.grace_period_ends || new Date(Date.now() + 86400000 * 9).toISOString(),
        late_submission_allowed: body.late_submission_allowed !== false,
        penalty_percentage_per_day: body.penalty_percentage_per_day || 5
      },
      attachments: body.attachments || []
    };
    db.assignments.unshift(newAssignment);
    saveLocalDB(db);
    return newAssignment;
  }

  // POST /api/assignments/:id/submissions
  if (pathname.includes('/submissions') && method === 'POST') {
    const parts = pathname.split('/');
    const assignmentId = parts[3];
    const body = JSON.parse(options.body || '{}');
    const assign = db.assignments.find(a => a.id === assignmentId);
    if (!assign) throw new Error('Assignment not found');

    const newSub = {
      id: `sub_${Date.now()}`,
      assignment_id: assignmentId,
      student_id: body.student_id || 'student_elena',
      student_name: body.student_name || 'Elena Rostova',
      submitted_at: new Date().toISOString(),
      submission_notes: body.submission_notes || '',
      document_project_id: body.document_project_id || null,
      file_name: body.file_name || 'Submission_Document.pdf',
      file_url: body.file_url || '',
      file_type: body.file_type || 'application/pdf',
      file_size: body.file_size || 0,
      version: db.submissions.filter(s => s.assignment_id === assignmentId).length + 1,
      status: 'submitted',
      created_at: new Date().toISOString()
    };
    db.submissions.push(newSub);
    assign.status_id = 'submitted';
    saveLocalDB(db);
    return newSub;
  }

  // POST /api/submissions/:id/evaluate
  // STRICT RULE: Never allow students to modify assignment grades or instructor feedback
  if (pathname.includes('/evaluate') && method === 'POST') {
    if (role === 'student') {
      const err = new Error('Access Denied: Students are strictly forbidden from modifying assignment grades or instructor feedback.');
      err.status = 403;
      throw err;
    }
    const parts = pathname.split('/');
    const subId = parts[3];
    const body = JSON.parse(options.body || '{}');
    const sub = db.submissions.find(s => s.id === subId);
    if (!sub) throw new Error('Submission not found');
    const assign = db.assignments.find(a => a.id === sub.assignment_id);

    let fb = db.feedbacks.find(f => f.submission_id === subId);
    if (fb) {
      fb.score = parseFloat(body.score);
      fb.letter_grade = body.letter_grade || 'A';
      fb.general_feedback = body.general_feedback || '';
      fb.rubric_scores = body.rubric_scores || fb.rubric_scores;
      fb.evaluated_by = body.evaluated_by || 'Dr. Marcus Vance';
      fb.evaluated_by_role = role;
      fb.updated_at = new Date().toISOString();
    } else {
      fb = {
        id: `fb_${Date.now()}`,
        submission_id: subId,
        assignment_id: sub.assignment_id,
        evaluated_by: body.evaluated_by || 'Dr. Marcus Vance',
        evaluated_by_role: role,
        score: parseFloat(body.score),
        total_marks: assign ? assign.total_marks : 100,
        letter_grade: body.letter_grade || 'A',
        general_feedback: body.general_feedback || '',
        rubric_scores: body.rubric_scores || {},
        evaluated_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.feedbacks.push(fb);
    }
    sub.status = 'evaluated';
    if (assign) assign.status_id = 'evaluated';
    saveLocalDB(db);
    return fb;
  }

  // GET /api/documents
  if (pathname === '/api/documents' && method === 'GET') {
    return db.document_projects.map(p => ({
      id: p.id,
      title: p.title,
      owner_id: p.owner_id,
      description: p.description,
      assignment_id: p.assignment_id,
      current_version: p.current_version,
      page_count: (p.pages || []).length || 1,
      created_at: p.created_at,
      updated_at: p.updated_at,
      export_settings: p.export_settings
    }));
  }

  // GET /api/documents/:id
  if (pathname.startsWith('/api/documents/') && method === 'GET') {
    const id = pathname.replace('/api/documents/', '');
    const doc = db.document_projects.find(p => p.id === id);
    if (!doc) throw new Error('Document project not found');
    return doc;
  }

  // POST / PUT /api/documents
  if (pathname.startsWith('/api/documents') && (method === 'POST' || method === 'PUT')) {
    const body = JSON.parse(options.body || '{}');
    const id = pathname.replace('/api/documents/', '').replace('/api/documents', '') || body.id || `proj_${Date.now()}`;
    let doc = db.document_projects.find(p => p.id === id);
    const now = new Date().toISOString();

    if (doc) {
      doc.title = body.title || doc.title;
      doc.description = body.description || doc.description;
      doc.pages = body.pages || doc.pages;
      doc.export_settings = body.export_settings || doc.export_settings;
      doc.page_count = (body.pages || doc.pages).length;
      doc.updated_at = now;
      doc.current_version = (doc.current_version || 1) + 1;
      if (!doc.versions) doc.versions = [];
      doc.versions.unshift({
        id: `ver_${Date.now()}`,
        project_id: doc.id,
        version_number: doc.current_version,
        comment: body.comment || `Draft autosave v${doc.current_version}`,
        created_at: now
      });
    } else {
      doc = {
        id,
        title: body.title || 'Untitled Document Project',
        owner_id: body.owner_id || 'student_elena',
        description: body.description || '',
        assignment_id: body.assignment_id || null,
        current_version: 1,
        page_count: (body.pages || []).length || 1,
        export_settings: body.export_settings || { pageSize: 'A4', orientation: 'portrait', margins: 'normal', dpi: 300 },
        created_at: now,
        updated_at: now,
        pages: body.pages || [],
        versions: [{ id: `ver_${Date.now()}`, project_id: id, version_number: 1, comment: 'Created', created_at: now }],
        exports: []
      };
      db.document_projects.unshift(doc);
    }
    saveLocalDB(db);
    return doc;
  }

  // DELETE /api/documents/:id
  if (pathname.startsWith('/api/documents/') && method === 'DELETE') {
    const id = pathname.replace('/api/documents/', '');
    db.document_projects = db.document_projects.filter(p => p.id !== id);
    saveLocalDB(db);
    return { success: true };
  }

  throw new Error(`Unhandled fallback endpoint: ${method} ${pathname}`);
}

// -------------------------------------------------------------
// PUBLIC EXPORTED CLIENT FUNCTIONS
// -------------------------------------------------------------
export const api = {
  // Courses
  async getCourses() {
    return request('/api/courses');
  },
  async getCourseById(id) {
    return request(`/api/courses/${id}`);
  },
  async createCourse(courseData) {
    return request('/api/courses', {
      method: 'POST',
      body: JSON.stringify(courseData)
    });
  },

  // Assignments
  async getAssignments(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.course_id) params.set('course_id', filters.course_id);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', filters.page);
    if (filters.limit) params.set('limit', filters.limit);
    return request(`/api/assignments?${params.toString()}`);
  },
  async getAssignmentById(id) {
    return request(`/api/assignments/${id}`);
  },
  async createAssignment(assignmentData) {
    return request('/api/assignments', {
      method: 'POST',
      body: JSON.stringify(assignmentData)
    });
  },

  // Submissions
  async createSubmission(assignmentId, submissionData) {
    return request(`/api/assignments/${assignmentId}/submissions`, {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });
  },

  // Evaluation (Instructor / Admin only)
  async evaluateSubmission(submissionId, feedbackData) {
    return request(`/api/submissions/${submissionId}/evaluate`, {
      method: 'POST',
      body: JSON.stringify(feedbackData)
    });
  },

  // Document Projects
  async getDocumentProjects(ownerId) {
    const query = ownerId ? `?owner_id=${encodeURIComponent(ownerId)}` : '';
    return request(`/api/documents${query}`);
  },
  async getDocumentProjectById(id) {
    return request(`/api/documents/${id}`);
  },
  async saveDocumentProject(projectData) {
    const method = projectData.id ? 'PUT' : 'POST';
    const endpoint = projectData.id ? `/api/documents/${projectData.id}` : '/api/documents';
    return request(endpoint, {
      method,
      body: JSON.stringify(projectData)
    });
  },
  async deleteDocumentProject(id) {
    return request(`/api/documents/${id}`, { method: 'DELETE' });
  },
  async recordDocumentExport(projectId, exportData) {
    return request(`/api/documents/${projectId}/export`, {
      method: 'POST',
      body: JSON.stringify(exportData)
    });
  },

  // File Upload
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    const role = getCurrentRole();

    try {
      const res = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        headers: {
          'X-User-Role': role
        },
        body: formData
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || 'Upload failed');
      }
      return await res.json();
    } catch (err) {
      // Local fallback for offline/preview mode: convert file to data URL
      console.warn('Backend upload unavailable, converting file to local object URL:', err);
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            success: true,
            filename: file.name,
            originalName: file.name,
            mimeType: file.type,
            size: file.size,
            url: reader.result
          });
        };
        reader.readAsDataURL(file);
      });
    }
  }
};
