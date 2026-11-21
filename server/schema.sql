-- Database schema for Student Workspace & Document Studio
-- PostgreSQL compatible DDL

-- Module 1: Student Workspace Entities

CREATE TABLE IF NOT EXISTS student_courses (
    id VARCHAR(64) PRIMARY KEY,
    course_code VARCHAR(32) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    instructor_name VARCHAR(128) NOT NULL,
    instructor_email VARCHAR(128),
    credits INT DEFAULT 3,
    progress INT DEFAULT 0,
    semester VARCHAR(64) DEFAULT 'Fall 2026',
    department VARCHAR(128),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assignment_statuses (
    id VARCHAR(32) PRIMARY KEY,
    label VARCHAR(64) NOT NULL,
    color VARCHAR(32) NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS assignments (
    id VARCHAR(64) PRIMARY KEY,
    course_id VARCHAR(64) NOT NULL REFERENCES student_courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    topic VARCHAR(255),
    description TEXT,
    total_marks INT NOT NULL DEFAULT 100,
    status_id VARCHAR(32) NOT NULL DEFAULT 'not_started',
    created_by_role VARCHAR(32) DEFAULT 'instructor',
    created_by_name VARCHAR(128) DEFAULT 'Dr. Marcus Vance',
    instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assignment_deadlines (
    id VARCHAR(64) PRIMARY KEY,
    assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    grace_period_ends TIMESTAMP WITH TIME ZONE,
    late_submission_allowed BOOLEAN DEFAULT TRUE,
    penalty_percentage_per_day INT DEFAULT 5,
    timezone VARCHAR(64) DEFAULT 'UTC',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assignment_attachments (
    id VARCHAR(64) PRIMARY KEY,
    assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(64) NOT NULL,
    file_size INT NOT NULL,
    file_url TEXT NOT NULL,
    is_starter_template BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id VARCHAR(64) PRIMARY KEY,
    assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id VARCHAR(64) NOT NULL DEFAULT 'student_elena',
    student_name VARCHAR(128) NOT NULL DEFAULT 'Elena Rostova',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    submission_notes TEXT,
    document_project_id VARCHAR(64),
    file_name VARCHAR(255),
    file_url TEXT,
    file_type VARCHAR(64),
    file_size INT,
    version INT DEFAULT 1,
    status VARCHAR(32) DEFAULT 'submitted', -- submitted, late, under_review, evaluated
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assignment_feedbacks (
    id VARCHAR(64) PRIMARY KEY,
    submission_id VARCHAR(64) NOT NULL REFERENCES assignment_submissions(id) ON DELETE CASCADE,
    assignment_id VARCHAR(64) NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    evaluated_by VARCHAR(128) NOT NULL,
    evaluated_by_role VARCHAR(32) NOT NULL, -- instructor, administrator
    score NUMERIC(5,2) NOT NULL,
    total_marks NUMERIC(5,2) NOT NULL,
    letter_grade VARCHAR(8),
    general_feedback TEXT,
    rubric_scores JSONB,
    evaluated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Module 2: Document Studio Entities

CREATE TABLE IF NOT EXISTS document_projects (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    owner_id VARCHAR(64) NOT NULL DEFAULT 'student_elena',
    description TEXT,
    assignment_id VARCHAR(64) REFERENCES assignments(id) ON DELETE SET NULL,
    current_version INT DEFAULT 1,
    page_count INT DEFAULT 1,
    export_settings JSONB DEFAULT '{"pageSize": "A4", "orientation": "portrait", "margins": "normal", "dpi": 300}'::jsonb,
    is_template BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_pages (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) NOT NULL REFERENCES document_projects(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    width NUMERIC(8,2) DEFAULT 794, -- A4 96dpi standard
    height NUMERIC(8,2) DEFAULT 1123,
    background_type VARCHAR(32) DEFAULT 'image', -- image, pdf_page, blank, grid, lined
    background_asset_url TEXT,
    background_locked BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_assets (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) REFERENCES document_projects(id) ON DELETE CASCADE,
    asset_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    file_size INT NOT NULL,
    storage_path TEXT NOT NULL,
    public_url TEXT NOT NULL,
    original_page_number INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_text_layers (
    id VARCHAR(64) PRIMARY KEY,
    page_id VARCHAR(64) NOT NULL REFERENCES document_pages(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    font_family VARCHAR(128) DEFAULT '''Caveat'', cursive',
    font_size NUMERIC(6,2) DEFAULT 24,
    color VARCHAR(32) DEFAULT '#1E3A8A',
    letter_spacing NUMERIC(6,2) DEFAULT 0,
    word_spacing NUMERIC(6,2) DEFAULT 2,
    line_height NUMERIC(4,2) DEFAULT 1.4,
    alignment VARCHAR(32) DEFAULT 'left',
    opacity NUMERIC(3,2) DEFAULT 1.0,
    rotation NUMERIC(6,2) DEFAULT 0,
    x_pos NUMERIC(8,2) DEFAULT 100,
    y_pos NUMERIC(8,2) DEFAULT 100,
    width NUMERIC(8,2) DEFAULT 300,
    height NUMERIC(8,2) DEFAULT 60,
    z_index INT DEFAULT 1,
    is_handwriting_style BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_versions (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) NOT NULL REFERENCES document_projects(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    snapshot_data JSONB NOT NULL,
    comment VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS document_exports (
    id VARCHAR(64) PRIMARY KEY,
    project_id VARCHAR(64) NOT NULL REFERENCES document_projects(id) ON DELETE CASCADE,
    export_format VARCHAR(16) NOT NULL, -- png, pdf
    file_url TEXT NOT NULL,
    file_size INT,
    page_count INT DEFAULT 1,
    export_settings JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
