import express, { Request, Response } from 'express';
import path from 'path';
import multer from 'multer';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import mammoth from 'mammoth';
// @ts-ignore
import { PDFParse } from 'pdf-parse';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parsers
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Multer in-memory storage for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (_req, file, cb) => {
    const allowedExts = ['.pdf', '.docx', '.doc', '.txt', '.md', '.json', '.rtf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExts.includes(ext) || file.mimetype.includes('text') || file.mimetype.includes('pdf') || file.mimetype.includes('word')) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type (${ext}). Please upload a PDF, DOCX, or TXT file.`));
    }
  },
});

// Lazy Gemini client getter
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

const CANDIDATE_MODELS = [
  'gemini-3.7-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-2.5-flash',
];

function isTransientError(err: any): boolean {
  const msg = (err?.message || '').toLowerCase();
  const status = err?.status || err?.code || '';
  const str = JSON.stringify(err || {}).toLowerCase();
  return (
    status === 503 ||
    status === 429 ||
    status === 'UNAVAILABLE' ||
    status === 'RESOURCE_EXHAUSTED' ||
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded') ||
    msg.includes('rate limit') ||
    msg.includes('resource_exhausted') ||
    str.includes('503') ||
    str.includes('unavailable') ||
    str.includes('high demand')
  );
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetriesAndFallback(
  ai: GoogleGenAI,
  userPrompt: string,
  systemInstruction: string,
  analysisSchema: any
): Promise<{ text: string; modelUsed: string }> {
  let lastError: any = null;

  for (const model of CANDIDATE_MODELS) {
    const maxRetries = 2;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[AI] Analyzing resume with model: ${model} (attempt ${attempt}/${maxRetries})`);
        const response = await ai.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: analysisSchema,
            temperature: 0.2,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error('Model returned an empty response.');
        }

        return { text, modelUsed: model };
      } catch (err: any) {
        lastError = err;
        console.warn(`[AI] Model ${model} attempt ${attempt} failed:`, err?.message || err);

        if (isTransientError(err)) {
          if (attempt < maxRetries) {
            const delay = 1000 * Math.pow(2, attempt - 1) + Math.random() * 500;
            console.log(`[AI] Retrying ${model} in ${Math.round(delay)}ms...`);
            await sleep(delay);
            continue;
          } else {
            console.log(`[AI] ${model} experiencing high demand, switching to next fallback model...`);
            break;
          }
        } else {
          break;
        }
      }
    }
  }

  let userFriendlyMsg = 'The AI model is temporarily experiencing high demand. Please try again in a few moments.';
  if (lastError?.message && !isTransientError(lastError)) {
    userFriendlyMsg = lastError.message;
  }
  throw new Error(userFriendlyMsg);
}

// Resume text extraction endpoint (Files: PDF, DOCX, TXT, MD)
app.post('/api/extract-resume', upload.single('resumeFile'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded. Please select a resume file.' });
      return;
    }

    const file = req.file;
    const filename = file.originalname;
    const ext = path.extname(filename).toLowerCase();
    let extractedText = '';

    if (ext === '.pdf' || file.mimetype === 'application/pdf') {
      try {
        const parser = new PDFParse({ data: file.buffer });
        const data = await parser.getText();
        extractedText = data.text || '';
      } catch (pdfErr) {
        console.error('PDF parsing error:', pdfErr);
        res.status(422).json({
          error: 'Failed to extract text from this PDF file. It may be scanned/image-only or password protected. Please copy & paste the text directly.',
        });
        return;
      }
    } else if (ext === '.docx' || file.mimetype.includes('wordprocessingml')) {
      try {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        extractedText = result.value || '';
      } catch (docxErr) {
        console.error('DOCX parsing error:', docxErr);
        res.status(422).json({
          error: 'Failed to extract text from DOCX file. Please copy & paste the text directly.',
        });
        return;
      }
    } else {
      // Plain text formats (.txt, .md, .json, .rtf)
      extractedText = file.buffer.toString('utf-8');
    }

    // Clean up excessive whitespace
    extractedText = extractedText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

    if (!extractedText || extractedText.length < 20) {
      res.status(422).json({
        error: 'Extracted text is empty or too short. If this is a scanned/image PDF, please paste your resume text manually.',
      });
      return;
    }

    const words = extractedText.split(/\s+/).filter(Boolean).length;

    res.json({
      success: true,
      filename,
      extractedText,
      charCount: extractedText.length,
      wordCount: words,
    });
  } catch (error: any) {
    console.error('File extraction error:', error);
    res.status(500).json({
      error: error.message || 'Internal server error while processing the resume file.',
    });
  }
});

// Resume Analysis & Job Matching endpoint using Gemini
app.post('/api/analyze', async (req: Request, res: Response): Promise<void> => {
  try {
    const { resumeText, jobDescriptionText } = req.body;

    // Input Validation
    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 25) {
      res.status(400).json({
        error: 'Resume text is required and must contain meaningful content (minimum 25 characters).',
      });
      return;
    }

    if (!jobDescriptionText || typeof jobDescriptionText !== 'string' || jobDescriptionText.trim().length < 25) {
      res.status(400).json({
        error: 'Job description is required and must contain meaningful requirements (minimum 25 characters).',
      });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are a Principal Technical Recruiter, ATS (Applicant Tracking System) Algorithm Specialist, and Senior Engineering Hiring Director with 15+ years of experience analyzing resumes and matching candidates to high-growth tech and industry roles.

Your task is to conduct an in-depth, rigorous, objective, and constructive comparison between the candidate's Resume and the Job Description provided.

STRICT PRINCIPLES & HALLUCINATION REDUCTION:
1. STRICT TRUTHFULNESS: Do NOT invent, assume, or fabricate any experience, degree, tool, or metric not explicitly mentioned in the resume.
2. OBJECTIVITY: Score fairly based on actual semantic keyword alignment, required vs preferred qualifications, years of experience, and project scope.
3. CONSTRUCTIVE & ACTIONABLE: Provide precise, practical improvement suggestions that the candidate can genuinely adopt, including realistic quantifiable bullet-point rewrites based on their existing work.
4. ATS ACCURACY: Evaluate ATS readability (keyword density, standard section headers, clean formatting, absence of tables/graphics/columns).
5. BALANCED SCORING:
   - Match Score (0-100%): Comprehensive evaluation of candidate qualification alignment with the JD.
   - ATS Score (0-100%): Technical compatibility with ATS parsers and exact keyword matches.

INTERVIEW QUESTIONS REQUIREMENT:
- Generate exactly 5 Technical Questions targeted at the intersection of their resume & job requirements.
- Generate exactly 5 Role-Specific / Architectural Questions relevant to the job domain.
- Generate exactly 3 Behavioral / STAR Questions tailored to their seniority and potential team dynamics.
- Provide key suggested answer points for each question.

SKILLS TO LEARN REQUIREMENT:
- Rank missing or underdeveloped skills by priority (High, Medium, Low) with estimated learning curve and key study topics.`;

    const userPrompt = `Please analyze the following Resume against the Job Description and return the exact structured analysis schema.

=== CANDIDATE RESUME ===
${resumeText.trim()}

=== JOB DESCRIPTION ===
${jobDescriptionText.trim()}`;

    const analysisSchema = {
      type: Type.OBJECT,
      properties: {
        matchScore: {
          type: Type.INTEGER,
          description: 'Overall compatibility score from 0 to 100 representing how well the resume satisfies the job requirements.',
        },
        atsScore: {
          type: Type.INTEGER,
          description: 'ATS optimization and parser compatibility score from 0 to 100.',
        },
        summary: {
          type: Type.STRING,
          description: 'A 2-3 sentence executive recruiter summary of the candidate match profile.',
        },
        matchingSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              skill: { type: Type.STRING, description: 'The skill name.' },
              category: { type: Type.STRING, description: 'Category e.g. Languages, Frameworks, Cloud, Methodologies, Tools.' },
              context: { type: Type.STRING, description: 'Brief mention of where or how it appears in the resume.' },
            },
            required: ['skill', 'category'],
          },
        },
        partialSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              skill: { type: Type.STRING, description: 'Skill with partial overlap.' },
              gap: { type: Type.STRING, description: 'Explanation of what level is required vs what is shown.' },
              recommendation: { type: Type.STRING, description: 'How to bridge or highlight this skill.' },
            },
            required: ['skill', 'gap', 'recommendation'],
          },
        },
        missingSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              skill: { type: Type.STRING, description: 'Required or preferred skill not found in resume.' },
              importance: { type: Type.STRING, enum: ['High', 'Medium', 'Low'], description: 'Importance level for the role.' },
              reason: { type: Type.STRING, description: 'Why this skill is needed for this role.' },
            },
            required: ['skill', 'importance', 'reason'],
          },
        },
        educationMatch: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ['Match', 'Partial Match', 'Mismatch', 'Not Specified'], description: 'Education alignment status.' },
            details: { type: Type.STRING, description: 'Detailed comparison of required vs candidate education.' },
            candidateEducation: { type: Type.STRING, description: 'Identified candidate education or degree.' },
            requiredEducation: { type: Type.STRING, description: 'Job description stated educational requirement.' },
          },
          required: ['status', 'details', 'candidateEducation', 'requiredEducation'],
        },
        experienceMatch: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING, enum: ['Match', 'Partial Match', 'Mismatch'], description: 'Experience seniority match status.' },
            score: { type: Type.INTEGER, description: 'Experience match score 0-100.' },
            details: { type: Type.STRING, description: 'Evaluation of candidate years of experience, scope, and seniority vs JD requirements.' },
            candidateYears: { type: Type.STRING, description: 'Estimated candidate years of experience.' },
            requiredYears: { type: Type.STRING, description: 'Required years of experience from JD.' },
          },
          required: ['status', 'score', 'details', 'candidateYears', 'requiredYears'],
        },
        projectRelevance: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'Project relevance score 0-100.' },
            assessment: { type: Type.STRING, description: 'Assessment of how relevant the candidate projects and experience stories are.' },
            relevantProjects: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of relevant candidate projects or work initiatives that match the job duties.',
            },
            recommendedProjectIdeas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Ideas for portfolio or demo projects to bolster this specific application.',
            },
          },
          required: ['score', 'assessment', 'relevantProjects', 'recommendedProjectIdeas'],
        },
        atsAnalysis: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER, description: 'ATS score 0-100.' },
            passedChecks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Positive ATS checks passed (e.g. standard headers, clear contact info, keyword placement).' },
            warnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'ATS risks or potential parsing warnings.' },
            formattingTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Formatting recommendations to maximize ATS readability.' },
          },
          required: ['score', 'passedChecks', 'warnings', 'formattingTips'],
        },
        strengths: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Key candidate strengths that give them a competitive advantage for this position.',
        },
        weaknesses: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Key weaknesses, missing qualifications, or risks for this application.',
        },
        improvements: {
          type: Type.OBJECT,
          properties: {
            skillsToAdd: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Specific technical or soft skills to incorporate if candidate possesses them.',
            },
            keywordsToInclude: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exact JD keywords and terminology to embed in the resume summary and bullets.',
            },
            bulletPointRewrites: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING, description: 'The original or synthesized bullet point from resume.' },
                  improved: { type: Type.STRING, description: 'Action-oriented, quantified rewrite using XYZ formula (Accomplished X as measured by Y by doing Z).' },
                  explanation: { type: Type.STRING, description: 'Why the rewrite is stronger for this specific job.' },
                },
                required: ['original', 'improved', 'explanation'],
              },
            },
            missingAchievements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Metrics, outcomes, or scale data the candidate should add to substantiate claims.',
            },
            formattingSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Structural and layout adjustments.',
            },
            sectionImprovements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  section: { type: Type.STRING, description: 'Section name (e.g. Summary, Experience, Skills, Education).' },
                  critique: { type: Type.STRING, description: 'Current state critique.' },
                  action: { type: Type.STRING, description: 'Actionable fix.' },
                },
                required: ['section', 'critique', 'action'],
              },
            },
          },
          required: ['skillsToAdd', 'keywordsToInclude', 'bulletPointRewrites', 'missingAchievements', 'formattingSuggestions', 'sectionImprovements'],
        },
        recommendedSkills: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              skill: { type: Type.STRING, description: 'Skill to learn.' },
              priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'], description: 'Learning priority ranking.' },
              learningTime: { type: Type.STRING, description: 'Estimated time to acquire practical working knowledge (e.g. 1-2 weeks, 1 month).' },
              description: { type: Type.STRING, description: 'Why mastering this skill unlocks this and similar roles.' },
              topics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Core concepts or modules to focus on.' },
            },
            required: ['skill', 'priority', 'learningTime', 'description', 'topics'],
          },
        },
        interviewQuestions: {
          type: Type.OBJECT,
          properties: {
            technical: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: 'Technical question.' },
                  whyAsked: { type: Type.STRING, description: 'What hiring managers look for.' },
                  suggestedAnswerPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Bullet points to include in candidate response.' },
                },
                required: ['question', 'whyAsked', 'suggestedAnswerPoints'],
              },
            },
            roleSpecific: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: 'Role-specific scenario or domain question.' },
                  whyAsked: { type: Type.STRING, description: 'What the interviewer is testing.' },
                  suggestedAnswerPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Key talking points.' },
                },
                required: ['question', 'whyAsked', 'suggestedAnswerPoints'],
              },
            },
            behavioral: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: 'Behavioral or situational STAR question.' },
                  whyAsked: { type: Type.STRING, description: 'Competency evaluated.' },
                  suggestedAnswerPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'STAR framework talking points.' },
                },
                required: ['question', 'whyAsked', 'suggestedAnswerPoints'],
              },
            },
          },
          required: ['technical', 'roleSpecific', 'behavioral'],
        },
        extractedCandidateOverview: {
          type: Type.OBJECT,
          properties: {
            identifiedName: { type: Type.STRING, description: 'Candidate name if detected.' },
            targetRole: { type: Type.STRING, description: 'Target job title.' },
            detectedSkillsCount: { type: Type.INTEGER, description: 'Total skills found on resume.' },
            detectedExperienceYears: { type: Type.STRING, description: 'Estimated candidate experience duration.' },
          },
        },
      },
      required: [
        'matchScore',
        'atsScore',
        'summary',
        'matchingSkills',
        'partialSkills',
        'missingSkills',
        'educationMatch',
        'experienceMatch',
        'projectRelevance',
        'atsAnalysis',
        'strengths',
        'weaknesses',
        'improvements',
        'recommendedSkills',
        'interviewQuestions',
      ],
    };

    const { text } = await generateWithRetriesAndFallback(
      ai,
      userPrompt,
      systemInstruction,
      analysisSchema
    );

    let cleanedText = text.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    }

    let parsedResult;
    try {
      parsedResult = JSON.parse(cleanedText);
    } catch (parseErr) {
      console.error('Failed to parse Gemini JSON output:', cleanedText);
      throw new Error('Model produced invalid JSON output. Please re-run the analysis.');
    }

    // Safety checks / clamp scores
    parsedResult.matchScore = Math.min(100, Math.max(0, Number(parsedResult.matchScore) || 0));
    parsedResult.atsScore = Math.min(100, Math.max(0, Number(parsedResult.atsScore) || 0));

    res.json({
      success: true,
      data: parsedResult,
    });
  } catch (error: any) {
    console.error('Analysis error:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while analyzing the resume.',
    });
  }
});

// Explicit 404 handler for all unmatched API routes to prevent Vite from returning index.html
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Global API error handler
app.use((err: any, _req: Request, res: Response, _next: any) => {
  console.error('API Error Middleware caught:', err);
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected server error occurred.',
  });
});

// Vite middleware / production serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Resume Analyzer server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
