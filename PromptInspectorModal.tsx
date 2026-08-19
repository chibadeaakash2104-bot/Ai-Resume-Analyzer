import React from 'react';
import { X, Sparkles, ShieldCheck, Database, Terminal, Cpu } from 'lucide-react';
import { CopyButton } from './CopyButton';

interface PromptInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PromptInspectorModal: React.FC<PromptInspectorModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const systemInstructionCode = `You are a Principal Technical Recruiter, ATS Algorithm Specialist, and Senior Engineering Hiring Director with 15+ years of experience analyzing resumes and matching candidates to high-growth tech and industry roles.

Your task is to conduct an in-depth, rigorous, objective, and constructive comparison between the candidate's Resume and the Job Description provided.

STRICT PRINCIPLES & HALLUCINATION REDUCTION:
1. STRICT TRUTHFULNESS: Do NOT invent, assume, or fabricate any experience, degree, tool, or metric not explicitly mentioned in the resume.
2. OBJECTIVITY: Score fairly based on actual semantic keyword alignment, required vs preferred qualifications, years of experience, and project scope.
3. CONSTRUCTIVE & ACTIONABLE: Provide precise, practical improvement suggestions that the candidate can genuinely adopt, including realistic quantifiable bullet-point rewrites based on their existing work.
4. ATS ACCURACY: Evaluate ATS readability (keyword density, standard section headers, clean formatting, absence of tables/graphics/columns).
5. BALANCED SCORING:
   - Match Score (0-100%): Comprehensive evaluation of candidate qualification alignment with the JD.
   - ATS Score (0-100%): Technical compatibility with ATS parsers and exact keyword matches.`;

  const structuredSchemaCode = `{
  "type": "OBJECT",
  "properties": {
    "matchScore": { "type": "INTEGER", "description": "0-100% match score" },
    "atsScore": { "type": "INTEGER", "description": "0-100% ATS score" },
    "summary": { "type": "STRING" },
    "matchingSkills": { "type": "ARRAY", "items": { ... } },
    "partialSkills": { "type": "ARRAY", "items": { ... } },
    "missingSkills": { "type": "ARRAY", "items": { ... } },
    "educationMatch": { "type": "OBJECT", ... },
    "experienceMatch": { "type": "OBJECT", ... },
    "projectRelevance": { "type": "OBJECT", ... },
    "atsAnalysis": { "type": "OBJECT", ... },
    "strengths": { "type": "ARRAY", "items": { "type": "STRING" } },
    "weaknesses": { "type": "ARRAY", "items": { "type": "STRING" } },
    "improvements": { "type": "OBJECT", ... },
    "recommendedSkills": { "type": "ARRAY", ... },
    "interviewQuestions": {
      "technical": [5 questions],
      "roleSpecific": [5 questions],
      "behavioral": [3 questions]
    }
  }
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="prompt-inspector-card"
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">AI Architecture & Prompt Engineering</h2>
              <p className="text-xs text-slate-500">Inspection of model role prompts, constraints, and structured schema</p>
            </div>
          </div>
          <button
            id="close-prompt-inspector-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700">
          {/* Key AI Concepts Demonstrated */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-indigo-700 font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>Role Prompting</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Adopts the persona of a Principal Technical Recruiter & ATS Algorithm Specialist to evaluate industry-standard criteria.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Anti-Hallucination</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Strict negative constraints prevent fabricating achievements, certifications, or experience not explicitly present.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-blue-700 font-semibold">
                <Database className="w-4 h-4" />
                <span>Structured JSON Schema</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Uses Gemini SDK's typed schema generation (`Type.OBJECT`) for deterministic, type-safe API output.
              </p>
            </div>
          </div>

          {/* System Prompt Section */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-700 font-semibold">
                <Terminal className="w-3.5 h-3.5 text-indigo-600" />
                <span>System Instruction (Role & Negative Constraints)</span>
              </div>
              <CopyButton textToCopy={systemInstructionCode} label="Copy Prompt" />
            </div>
            <pre className="p-4 bg-slate-950 text-slate-200 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-56">
              {systemInstructionCode}
            </pre>
          </div>

          {/* Structured Schema Section */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-700 font-semibold">
                <Database className="w-3.5 h-3.5 text-blue-600" />
                <span>Structured Output JSON Schema Definition</span>
              </div>
              <CopyButton textToCopy={structuredSchemaCode} label="Copy Schema" />
            </div>
            <pre className="p-4 bg-slate-950 text-slate-200 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap max-h-48">
              {structuredSchemaCode}
            </pre>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
          <button
            id="close-prompt-modal-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
