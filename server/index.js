import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { DB } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-User-Role']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));

// Configure Multer for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${basename}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
  if (allowedMimeTypes.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type (${file.mimetype}). Only JPG, JPEG, PNG, and PDF files are allowed.`));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
  fileFilter
});

// Helper to extract role from headers/body/query
function getRole(req) {
  return (req.headers['x-user-role'] || req.query.role || req.body.role || 'student').toLowerCase();
}

// ==========================================
// API ROUTES
// ==========================================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Study Material Studio Platform API',
    modules: ['Study Studio', 'Student Workspace', 'Document Studio'],
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Study Material Studio Platform API',
    endpoints: {
      health: 'GET /api/health',
      courses: 'GET, POST /api/courses',
      assignments: 'GET, POST /api/assignments',
      submissions: 'POST /api/assignments/:id/submissions',
      evaluation: 'POST /api/submissions/:id/evaluate',
      documents: 'GET, POST, PUT, DELETE /api/documents',
      upload: 'POST /api/upload',
      synthesize: 'POST /api/synthesize'
    }
  });
});

// --- MODULE 1: STUDENT WORKSPACE ROUTES ---

// Courses
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await DB.getCourses();
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await DB.getCourseById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const role = getRole(req);
    const newCourse = await DB.createCourse(req.body, role);
    res.status(201).json(newCourse);
  } catch (err) {
    res.status(err.message.includes('not authorized') ? 403 : 500).json({ error: err.message });
  }
});

// Assignments List & Dashboard Filter
app.get('/api/assignments', async (req, res) => {
  try {
    const { status, course_id, search, sort, page, limit } = req.query;
    const result = await DB.getAssignments({ status, course_id, search, sort, page, limit });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/assignments/:id', async (req, res) => {
  try {
    const assignment = await DB.getAssignmentById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/assignments', async (req, res) => {
  try {
    const role = getRole(req);
    const assignment = await DB.createAssignment(req.body, role);
    res.status(201).json(assignment);
  } catch (err) {
    res.status(err.message.includes('not authorized') ? 403 : 500).json({ error: err.message });
  }
});

// Assignment Submission Upload
app.post('/api/assignments/:id/submissions', async (req, res) => {
  try {
    const role = getRole(req);
    const submission = await DB.createSubmission(req.params.id, req.body, role);
    res.status(201).json(submission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Evaluation & Feedback (Strict RBAC check)
app.post('/api/submissions/:id/evaluate', async (req, res) => {
  try {
    const role = getRole(req);
    const feedback = await DB.evaluateSubmission(req.params.id, req.body, role);
    res.json(feedback);
  } catch (err) {
    const status = err.statusCode || (err.message.includes('forbidden') || err.message.includes('not authorized') ? 403 : 500);
    res.status(status).json({ error: err.message });
  }
});

// --- MODULE 2: DOCUMENT STUDIO & OBJECT PERSISTENCE ---

// File Upload Endpoint (Validation for MIME and size)
app.post('/api/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File size limit exceeded. Maximum file size is 25MB.' });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const publicUrl = `/uploads/${req.file.filename}`;
    res.status(201).json({
      success: true,
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: publicUrl
    });
  });
});

// Document Projects List (My Documents)
app.get('/api/documents', async (req, res) => {
  try {
    const ownerId = req.query.owner_id || 'student_elena';
    const docs = await DB.getDocumentProjects(ownerId);
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Document Project Details
app.get('/api/documents/:id', async (req, res) => {
  try {
    const doc = await DB.getDocumentProjectById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Document project not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create / Save Document Project Draft (Debounced auto-save)
app.post('/api/documents', async (req, res) => {
  try {
    const project = await DB.saveDocumentProject(req.body);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/documents/:id', async (req, res) => {
  try {
    const projectData = { ...req.body, id: req.params.id };
    const project = await DB.saveDocumentProject(projectData);
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/documents/:id', async (req, res) => {
  try {
    const result = await DB.deleteDocumentProject(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Record Document Export
app.post('/api/documents/:id/export', async (req, res) => {
  try {
    const exp = await DB.recordDocumentExport(req.params.id, req.body);
    res.status(201).json(exp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- EXISTING SYNTHESIS ENGINE (PRESERVED) ---

function buildSystemPrompt(type) {
  return `You are Study Material Studio, an AI that creates structured, academically rigorous study materials.
Your role is to help students UNDERSTAND concepts deeply — not to write work they'll submit as their own.
Always:
- Use clear headings and structure
- Distinguish between generated explanation and cited source material
- Include self-check questions
- Flag uncertain claims with "> ⚠️ Verify this claim"
- Use **bold** for key terms, bullet points for lists

For "${type}" format your response as JSON with this exact structure:
{
  "studyGuide": {
    "title": "string",
    "sections": [
      { "id": "s1", "heading": "string", "body": "string (markdown)" }
    ]
  },
  "revisionCard": {
    "title": "string",
    "sections": [
      { "label": "string", "content": "string" }
    ]
  }
}`;
}

function buildUserPrompt(type, topic, sourceMaterial) {
  let prompt = `Create a ${type} for the topic: "${topic}"`;
  if (sourceMaterial && sourceMaterial.trim()) {
    prompt += `\n\nSource material provided by the student (prioritize this; cite it explicitly):\n---\n${sourceMaterial.slice(0, 4000)}\n---`;
  }
  return prompt;
}

app.post('/api/synthesize', async (req, res) => {
  try {
    const { type = 'Study Guide', topic, sourceMaterial = '', provider = 'demo', apiKey, model } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const effectiveApiKey = apiKey || (provider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);

    if (provider === 'openai' && effectiveApiKey) {
      const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${effectiveApiKey}`,
        },
        body: JSON.stringify({
          model: model || process.env.OPENAI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: buildSystemPrompt(type) },
            { role: 'user', content: buildUserPrompt(type, topic, sourceMaterial) },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3,
        }),
      });

      if (!openAiRes.ok) {
        const err = await openAiRes.text();
        return res.status(openAiRes.status).json({ error: `OpenAI error: ${err}` });
      }

      const data = await openAiRes.json();
      const content = data.choices[0]?.message?.content;
      return res.json(JSON.parse(content));
    }

    if (provider === 'gemini' && effectiveApiKey) {
      const geminiModel = model || process.env.GEMINI_MODEL || 'gemini-3.8-flash';
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${effectiveApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: buildSystemPrompt(type) }] },
            contents: [{ parts: [{ text: buildUserPrompt(type, topic, sourceMaterial) }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
          }),
        }
      );

      if (!geminiRes.ok) {
        const err = await geminiRes.text();
        return res.status(geminiRes.status).json({ error: `Gemini error: ${err}` });
      }

      const data = await geminiRes.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return res.json(JSON.parse(rawText));
    }

    return res.json({
      studyGuide: {
        title: `${topic} — Synthesis Study Guide`,
        sections: [
          {
            id: 's1',
            heading: '1. Executive Conceptual Architecture & Key Definitions',
            body: `This study guide breaks down **${topic}** into its core mechanistic components.\n\n- **Core Definition**: Fundamental principles governing ${topic}.\n- **Primary Objective**: Conceptual mastery and retention of key relationships.\n\n> 💡 **Self-Check**: Can you define the primary drivers of ${topic} without consulting your notes?`
          },
          {
            id: 's2',
            heading: '2. Deep Dive Analysis & Mechanistic Flow',
            body: `### Key Principles\n1. Initial conditions and operational parameters.\n2. Intermediate transformation steps.\n3. Output stabilization and equilibrium.\n\n\`\`\`text\nInput Stage ──> Intermediate Processing ──> Output State\n\`\`\``
          },
          {
            id: 's3',
            heading: '3. Common Pitfalls & High-Frequency Exam Traps',
            body: `- ⚠️ **Trap 1**: Confusing correlation with causal mechanisms.\n- ⚠️ **Trap 2**: Overlooking edge-case boundary conditions.\n\n> ⚠️ **Verification Checklist**: Ensure all source references conform to course syllabus criteria.`
          }
        ]
      },
      revisionCard: {
        title: `${topic} — Quick Revision Card`,
        sections: [
          {
            label: '⚡ Core Rules & Equations',
            content: `• First Principle of ${topic}\n• Conservation & Equivalence relationships\n• Critical ratios: α/β ≤ 1.0`
          },
          {
            label: '🔑 High-Yield Vocabulary',
            content: `• Substrate / Baseline: Initial frame of reference\n• Kinetic Equilibrium: Dynamic state balance\n• Rate-Limiting Step: Bottleneck determining overall throughput`
          },
          {
            label: '⚠️ Critical Pitfalls',
            content: `• Neglecting boundary constraints\n• Sign inversion errors during derivation\n• Conflating steady-state with static rest`
          },
          {
            label: '🧠 Rapid Recall Mnemonics',
            content: `• Remember **P-A-C-E**: Parameter, Action, Check, Execute\n• Verify dimensional units before final answer`
          }
        ]
      }
    });
  } catch (err) {
    console.error('Synthesis error:', err);
    res.status(500).json({ error: err.message || 'Server error during synthesis' });
  }
});

app.listen(PORT, () => {
  console.log(`Study Material Studio backend running on port ${PORT}`);
});
