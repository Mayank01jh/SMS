import { DB } from './server/db.js';
import fs from 'fs';
import path from 'path';

async function runTests() {
  console.log('====================================================');
  console.log('STUDENT WORKSPACE & DOCUMENT STUDIO INTEGRATION TESTS');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Courses Listing & Management
    console.log('\n--- 1. Testing Courses Management ---');
    const courses = await DB.getCourses();
    assert(Array.isArray(courses) && courses.length >= 6, `Courses loaded: ${courses.length} courses found`);
    assert(courses.some(c => c.course_code === 'CS-302'), 'Found course CS-302');
    assert(courses.some(c => c.course_code === 'PHYS-210'), 'Found course PHYS-210');

    const courseDetails = await DB.getCourseById('course_phys210');
    assert(courseDetails && courseDetails.title.includes('Mechanics'), 'Retrieved course details for PHYS-210');
    assert(Array.isArray(courseDetails.assignments), 'Course-wise assignments list present in course details');

    // 2. Assignment Dashboard & Filtering
    console.log('\n--- 2. Testing Assignment Dashboard & Metrics ---');
    const allAssignments = await DB.getAssignments({ status: 'all', limit: 50 });
    assert(allAssignments.assignments.length >= 6, `Total assignments retrieved: ${allAssignments.assignments.length}`);
    assert(allAssignments.metrics && allAssignments.metrics.totalCourses >= 6, 'Dashboard metric: totalCourses verified');
    assert(allAssignments.metrics.totalAssignments >= 6, 'Dashboard metric: totalAssignments verified');
    assert('notStarted' in allAssignments.metrics, 'Dashboard metric: notStarted verified');
    assert('submissionPending' in allAssignments.metrics, 'Dashboard metric: submissionPending verified');
    assert('submitted' in allAssignments.metrics, 'Dashboard metric: submitted verified');
    assert('evaluated' in allAssignments.metrics, 'Dashboard metric: evaluated verified');
    assert('overdue' in allAssignments.metrics, 'Dashboard metric: overdue verified');

    // Status Filters
    const pendingOnly = await DB.getAssignments({ status: 'pending' });
    assert(pendingOnly.assignments.every(a => a.status_id === 'pending'), 'Filter by status "pending" works correctly');

    const evaluatedOnly = await DB.getAssignments({ status: 'evaluated' });
    assert(evaluatedOnly.assignments.every(a => a.status_id === 'evaluated'), 'Filter by status "evaluated" works correctly');

    // Course Filter
    const csOnly = await DB.getAssignments({ course_id: 'course_cs302' });
    assert(csOnly.assignments.every(a => a.course_id === 'course_cs302'), 'Filter by course_id works correctly');

    // Search Filter
    const searchResult = await DB.getAssignments({ search: 'Graph' });
    assert(searchResult.assignments.some(a => a.title.includes('Distributed Graph')), 'Search filter by keyword "Graph" works');

    // Sorting
    const sortedByMarks = await DB.getAssignments({ sort: 'marks' });
    assert(sortedByMarks.assignments[0].total_marks >= sortedByMarks.assignments[sortedByMarks.assignments.length - 1].total_marks, 'Sorting by marks works');

    // 3. Assignment Creation (Instructor / Admin role)
    console.log('\n--- 3. Testing Assignment Creation & RBAC ---');
    const newAssignment = await DB.createAssignment({
      course_id: 'course_phys210',
      title: 'Lab Report 4: Coupled Oscillators',
      topic: 'Normal Modes & Matrix Diagonalization',
      total_marks: 100,
      due_date: new Date(Date.now() + 86400000 * 5).toISOString(),
      instructions: 'Submit annotated matrix derivations.',
      attachments: [{
        id: 'att_coupled',
        filename: 'Coupled_Oscillators_Sheet.png',
        file_type: 'image/png',
        file_size: 210000,
        file_url: '/assets/sample-worksheet.png',
        is_starter_template: true
      }]
    }, 'instructor');
    assert(newAssignment && newAssignment.id, `Created assignment: ${newAssignment.title} (ID: ${newAssignment.id})`);

    // Verify student CANNOT create assignment
    try {
      await DB.createAssignment({ title: 'Illegal Student Assignment' }, 'student');
      assert(false, 'Student should NOT be allowed to create an assignment');
    } catch (e) {
      assert(e.message.includes('not authorized'), 'Student role correctly blocked from creating assignments');
    }

    // 4. Document Studio Project Persistence & Multi-page
    console.log('\n--- 4. Testing Document Studio Persistence & Entities ---');
    const testProjectId = `proj_test_${Date.now()}`;
    const projectDraft = {
      id: testProjectId,
      title: 'PHYS-210 Harmonic Worksheet - Verified Draft',
      owner_id: 'student_elena',
      assignment_id: newAssignment.id,
      pages: [
        {
          id: 'page_test_1',
          page_number: 1,
          width: 794,
          height: 1123,
          background_type: 'worksheet',
          background_asset_url: '/assets/sample-worksheet.png',
          background_locked: true,
          text_layers: [
            {
              id: 'layer_k',
              content: 'k = 42.5 N/m, Δx = 0.12m → F = -kx = -5.10 N',
              font_family: "'Caveat', cursive",
              font_size: 26,
              color: '#1E3A8A',
              letter_spacing: 0.5,
              word_spacing: 2,
              line_height: 1.4,
              alignment: 'left',
              opacity: 0.95,
              rotation: 1.2,
              x_pos: 180,
              y_pos: 240,
              width: 480,
              height: 50,
              is_handwriting_style: true
            }
          ]
        },
        {
          id: 'page_test_2',
          page_number: 2,
          width: 794,
          height: 1123,
          background_type: 'blank',
          background_asset_url: '',
          background_locked: true,
          text_layers: [
            {
              id: 'layer_omega',
              content: 'Page 2: ∴ ω₀ = √(k/m) = 9.72 rad/s',
              font_family: "'Patrick Hand', cursive",
              font_size: 22,
              color: '#374151',
              letter_spacing: 0,
              word_spacing: 2,
              line_height: 1.4,
              alignment: 'left',
              opacity: 0.90,
              rotation: -0.8,
              x_pos: 200,
              y_pos: 300,
              width: 400,
              height: 45,
              is_handwriting_style: true
            }
          ]
        }
      ],
      export_settings: { pageSize: 'A4', orientation: 'portrait', margins: 'normal', dpi: 300 }
    };

    const savedProject = await DB.saveDocumentProject(projectDraft);
    assert(savedProject && savedProject.id === testProjectId, 'DocumentProject saved to persistent database');
    assert(savedProject.pages.length === 2, 'Verified multiple pages (2 pages preserved in order)');

    // Simulate browser reload / reopen project
    const reloadedProject = await DB.getDocumentProjectById(testProjectId);
    assert(reloadedProject !== null, 'Project reloaded successfully from database');
    assert(reloadedProject.pages[0].text_layers[0].font_family.includes('Caveat'), 'Handwriting font "Caveat" restored');
    assert(reloadedProject.pages[0].text_layers[0].font_size === 26, 'Font size 26px restored');
    assert(reloadedProject.pages[0].text_layers[0].letter_spacing === 0.5, 'Letter spacing 0.5px restored');
    assert(reloadedProject.pages[0].text_layers[0].rotation === 1.2, 'Rotation slant 1.2° restored');
    assert(reloadedProject.pages[0].text_layers[0].x_pos === 180, 'X coordinate (180px) restored accurately');
    assert(reloadedProject.pages[0].text_layers[0].y_pos === 240, 'Y coordinate (240px) restored accurately');
    assert(reloadedProject.pages[1].text_layers[0].content.includes('Page 2'), 'Page 2 text layer preserved accurately');

    // 5. Document Export Recording
    console.log('\n--- 5. Testing Export Recording ---');
    const pngExport = await DB.recordDocumentExport(testProjectId, {
      export_format: 'png',
      file_url: 'PHYS210_Harmonic_Worksheet_Page_1.png',
      page_count: 1,
      export_settings: { resolution: 300 }
    });
    assert(pngExport && pngExport.export_format === 'png', 'PNG export recorded in DocumentExport entity');

    const pdfExport = await DB.recordDocumentExport(testProjectId, {
      export_format: 'pdf',
      file_url: 'PHYS210_Harmonic_Worksheet_Document.pdf',
      page_count: 2,
      export_settings: { pageSize: 'A4', orientation: 'portrait', resolution: 300 }
    });
    assert(pdfExport && pdfExport.export_format === 'pdf' && pdfExport.page_count === 2, 'Multi-page PDF export recorded');

    // 6. Submitting Document Studio Project to Assignment
    console.log('\n--- 6. Testing Document Studio -> Assignment Submission ---');
    const submission = await DB.createSubmission(newAssignment.id, {
      student_id: 'student_elena',
      student_name: 'Elena Rostova',
      submission_notes: 'Annotated worksheet with spring constant and frequency derivations completed in Document Studio.',
      document_project_id: testProjectId,
      file_name: 'PHYS210_Coupled_Annotated.pdf',
      file_url: `/uploads/${testProjectId}.pdf`,
      file_type: 'application/pdf',
      file_size: 780000
    }, 'student');

    assert(submission && submission.id, `Submission created: ${submission.id}`);
    assert(submission.document_project_id === testProjectId, 'Document Studio project attached directly to submission');
    assert(submission.version === 1, 'Submission timestamp & version tracked');

    // Check assignment status changed to submitted
    const updatedAssign = await DB.getAssignmentById(newAssignment.id);
    assert(updatedAssign.status_id === 'submitted', 'Assignment status transitioned to "submitted"');

    // 7. Role-Based Access: Student Prohibited from Modifying Grades/Feedback
    console.log('\n--- 7. Testing Strict Role-Based Access on Evaluation ---');
    try {
      await DB.evaluateSubmission(submission.id, {
        score: 100,
        letter_grade: 'A+',
        general_feedback: 'Student hacking grade'
      }, 'student');
      assert(false, 'Student should be FORBIDDEN from evaluating submissions');
    } catch (err) {
      assert(
        err.message.includes('forbidden') || err.message.includes('strictly forbidden'),
        'Strict RBAC enforced: Student CANNOT modify assignment grades or instructor feedback'
      );
    }

    // 8. Instructor Evaluation & Feedback
    console.log('\n--- 8. Testing Instructor Evaluation & Feedback ---');
    const feedback = await DB.evaluateSubmission(submission.id, {
      score: 98.5,
      total_marks: 100,
      letter_grade: 'A+',
      general_feedback: 'Exemplary matrix diagonalization and clear handwriting annotations on the worksheet.',
      rubric_scores: { derivation: 48.5, calculation: 50 },
      evaluated_by: 'Dr. Marcus Vance'
    }, 'instructor');

    assert(feedback && feedback.score === 98.5, `Evaluation saved with score: ${feedback.score}/100 (${feedback.letter_grade})`);
    assert(feedback.evaluated_by === 'Dr. Marcus Vance', 'Evaluated by instructor recorded');

    const evaluatedAssign = await DB.getAssignmentById(newAssignment.id);
    assert(evaluatedAssign.status_id === 'evaluated', 'Assignment status transitioned to "evaluated"');
    assert(evaluatedAssign.feedback !== null, 'Feedback attached to assignment view');

    console.log('\n====================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================');
    if (failed > 0) process.exit(1);
  } catch (error) {
    console.error('Test execution error:', error);
    process.exit(1);
  }
}

runTests();
