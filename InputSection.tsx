import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  Sparkles,
  AlertCircle,
  FileCheck,
  CheckCircle,
  ArrowRight,
  ClipboardPaste,
  Info,
} from 'lucide-react';
import { CopyButton } from './CopyButton';

interface InputSectionProps {
  resumeText: string;
  setResumeText: (text: string) => void;
  jobDescriptionText: string;
  setJobDescriptionText: (text: string) => void;
  uploadedFileName: string;
  setUploadedFileName: (name: string) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  onLoadSample: () => void;
}

export const InputSection: React.FC<InputSectionProps> = ({
  resumeText,
  setResumeText,
  jobDescriptionText,
  setJobDescriptionText,
  uploadedFileName,
  setUploadedFileName,
  onAnalyze,
  isLoading,
  onLoadSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFileExtracting, setIsFileExtracting] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Character and word counts
  const resumeWords = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const jdWords = jobDescriptionText.trim() ? jobDescriptionText.trim().split(/\s+/).length : 0;

  const isResumeValid = resumeText.trim().length >= 25;
  const isJdValid = jobDescriptionText.trim().length >= 25;
  const canAnalyze = isResumeValid && isJdValid && !isLoading;

  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    setIsFileExtracting(true);

    const formData = new FormData();
    formData.append('resumeFile', file);

    try {
      const response = await fetch('/api/extract-resume', {
        method: 'POST',
        body: formData,
      });

      let data: any;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const rawText = await response.text();
        try {
          data = JSON.parse(rawText);
        } catch {
          throw new Error(
            response.status === 404
              ? 'Resume extraction endpoint is initializing. Please try again.'
              : `Server returned an unexpected response (${response.status}). Please copy and paste the resume text directly.`
          );
        }
      }

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to extract text from file.');
      }

      setResumeText(data.extractedText);
      setUploadedFileName(data.filename);
    } catch (err: any) {
      console.error('File parsing error:', err);
      setUploadError(err.message || 'Could not parse this document. Please paste the resume text directly.');
    } finally {
      setIsFileExtracting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleClearResume = () => {
    setResumeText('');
    setUploadedFileName('');
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClearJd = () => {
    setJobDescriptionText('');
  };

  const handlePasteClipboardJd = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setJobDescriptionText(text);
    } catch (e) {
      console.error('Clipboard access error:', e);
    }
  };

  const handlePasteClipboardResume = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setResumeText(text);
    } catch (e) {
      console.error('Clipboard access error:', e);
    }
  };

  return (
    <section className="space-y-6">
      {/* 2-Column Split: Resume on Left, Job Description on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ================= LEFT: RESUME INPUT ================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">1. Candidate Resume</h2>
                <p className="text-xs text-slate-500">Upload PDF/DOCX or paste resume text</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {resumeText && <CopyButton textToCopy={resumeText} label="Copy" size="sm" />}
              {resumeText && (
                <button
                  type="button"
                  onClick={handleClearResume}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100 transition-colors"
                  title="Clear resume"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="p-5 space-y-4 flex-1 flex flex-col">
            {/* File Drag and Drop / Picker Box */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                isDragging
                  ? 'border-indigo-500 bg-indigo-50/50'
                  : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt,.md,.json"
                onChange={handleFileChange}
                className="hidden"
                id="resume-file-input"
              />

              {isFileExtracting ? (
                <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 py-2">
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  <span>Extracting text from resume file...</span>
                </div>
              ) : uploadedFileName ? (
                <div className="flex items-center justify-between w-full bg-indigo-50/80 border border-indigo-200 px-3 py-2 rounded-lg text-xs">
                  <div className="flex items-center gap-2 text-indigo-900 font-medium truncate">
                    <FileCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="truncate">{uploadedFileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClearResume();
                    }}
                    className="text-indigo-500 hover:text-rose-600 p-1 rounded-sm"
                    title="Remove file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <UploadCloud className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-indigo-600 hover:underline">
                      Click to upload
                    </span>{' '}
                    <span className="text-xs text-slate-500">or drag and drop</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Supports PDF, DOCX, TXT, Markdown (Max 10MB)
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Error banner if upload fails */}
            {uploadError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Large Resume Text Area */}
            <div className="flex-1 flex flex-col space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Resume Text / Extracted Content</span>
                <div className="flex items-center gap-2">
                  {!resumeText && (
                    <button
                      type="button"
                      onClick={handlePasteClipboardResume}
                      className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <ClipboardPaste className="w-3 h-3" /> Paste text
                    </button>
                  )}
                  <span>
                    {resumeWords} words ({resumeText.length} chars)
                  </span>
                </div>
              </div>

              <textarea
                id="resume-textarea"
                rows={12}
                value={resumeText}
                onChange={(e) => {
                  setResumeText(e.target.value);
                  if (uploadError) setUploadError(null);
                }}
                placeholder="Paste your resume text here (Skills, Experience, Education, Projects)... or upload a PDF/DOCX file above."
                className="w-full flex-1 p-3.5 text-xs text-slate-800 bg-slate-50/40 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono transition-all resize-y leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* ================= RIGHT: JOB DESCRIPTION INPUT ================= */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">2. Target Job Description</h2>
                <p className="text-xs text-slate-500">Paste requirements, duties & qualifications</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {jobDescriptionText && <CopyButton textToCopy={jobDescriptionText} label="Copy" size="sm" />}
              {jobDescriptionText && (
                <button
                  type="button"
                  onClick={handleClearJd}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-slate-100 transition-colors"
                  title="Clear job description"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="p-5 space-y-4 flex-1 flex flex-col">
            {/* Quick helper tip / paste helper */}
            <div className="flex items-center justify-between bg-blue-50/50 border border-blue-100 px-3.5 py-2.5 rounded-xl text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Paste the complete job posting including required skills & experience.</span>
              </div>
              {!jobDescriptionText && (
                <button
                  type="button"
                  onClick={handlePasteClipboardJd}
                  className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <ClipboardPaste className="w-3 h-3" /> Paste JD
                </button>
              )}
            </div>

            {/* Large Job Description Text Area */}
            <div className="flex-1 flex flex-col space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Job Description Content</span>
                <span>
                  {jdWords} words ({jobDescriptionText.length} chars)
                </span>
              </div>

              <textarea
                id="job-description-textarea"
                rows={16}
                value={jobDescriptionText}
                onChange={(e) => setJobDescriptionText(e.target.value)}
                placeholder="Paste the target job description here... (e.g., Company, Role, Responsibilities, Core Requirements, Preferred Skills)"
                className="w-full flex-1 p-3.5 text-xs text-slate-800 bg-slate-50/40 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono transition-all resize-y leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ================= ANALYZE ACTION BAR ================= */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left Side: Validation helper / sample loader */}
        <div className="flex items-center gap-3 text-xs text-slate-600 w-full sm:w-auto">
          {!isResumeValid || !isJdValid ? (
            <div className="flex items-center gap-1.5 text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {!isResumeValid && !isJdValid
                  ? 'Please provide both resume and job description to analyze.'
                  : !isResumeValid
                  ? 'Resume is empty or too short.'
                  : 'Job description is empty or too short.'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Ready for AI Analysis ({resumeWords + jdWords} total words)</span>
            </div>
          )}

          {(!resumeText || !jobDescriptionText) && (
            <button
              id="load-sample-quick-btn"
              type="button"
              onClick={onLoadSample}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer ml-auto sm:ml-0"
            >
              Load Sample Pair
            </button>
          )}
        </div>

        {/* Right Side: Prominent Analyze Button */}
        <button
          id="analyze-resume-btn"
          type="button"
          disabled={!canAnalyze}
          onClick={onAnalyze}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-98 cursor-pointer ${
            canAnalyze
              ? 'bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-indigo-500/20'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Analyzing Compatibility...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>Analyze Resume</span>
              <ArrowRight className="w-4 h-4 opacity-80" />
            </>
          )}
        </button>
      </div>
    </section>
  );
};
