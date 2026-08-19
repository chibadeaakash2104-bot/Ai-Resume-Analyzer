import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  FileSearch,
  ArrowDown,
  Layers,
  Wand2,
  GraduationCap,
  MessageSquareCode,
  FileCheck,
} from 'lucide-react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { LoadingAnalysis } from './components/LoadingAnalysis';
import { ScoreOverview } from './components/ScoreOverview';
import { SkillsMatrix } from './components/SkillsMatrix';
import { ResumeImprovements } from './components/ResumeImprovements';
import { SkillsToLearn } from './components/SkillsToLearn';
import { InterviewPrep } from './components/InterviewPrep';
import { AtsDetailsCard } from './components/AtsDetailsCard';
import { PromptInspectorModal } from './components/PromptInspectorModal';
import { SAMPLE_PRESETS } from './data/samples';
import { ResumeAnalysisResult, SampleDataPreset } from './types';

export default function App() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState<'overview' | 'skills' | 'improvements' | 'learn' | 'interview' | 'ats'>('overview');

  // Load first sample by default if inputs are empty on initial load for instant evaluation
  const handleSelectPreset = (preset: SampleDataPreset) => {
    setResumeText(preset.resumeText);
    setJobDescriptionText(preset.jobDescriptionText);
    setUploadedFileName('');
    setError(null);
  };

  const handleLoadSample = () => {
    handleSelectPreset(SAMPLE_PRESETS[0]);
  };

  const handleReset = () => {
    setResumeText('');
    setJobDescriptionText('');
    setUploadedFileName('');
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescriptionText.trim()) {
      setError('Please provide both resume text and a job description.');
      return;
    }

    if (resumeText.trim().length < 25) {
      setError('Resume text is too short. Please provide at least 25 characters of meaningful resume content.');
      return;
    }

    if (jobDescriptionText.trim().length < 25) {
      setError('Job description is too short. Please provide at least 25 characters of job requirements.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: resumeText.trim(),
          jobDescriptionText: jobDescriptionText.trim(),
        }),
      });

      let json: any;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        json = await response.json();
      } else {
        const rawText = await response.text();
        try {
          json = JSON.parse(rawText);
        } catch {
          throw new Error(
            response.status === 404
              ? 'API server endpoint is initializing or unreachable. Please retry in a moment.'
              : `Server returned an unexpected response (${response.status}: ${response.statusText || 'Error'}). Please try again.`
          );
        }
      }

      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to analyze resume. Please check your inputs and try again.');
      }

      setResult(json.data);
      setActiveNavTab('overview');

      // Scroll smoothly down to results dashboard
      setTimeout(() => {
        const resultsEl = document.getElementById('results-dashboard');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err: any) {
      console.error('Analysis failed:', err);
      setError(err.message || 'An unexpected error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  // Keyboard shortcut Ctrl+Enter / Cmd+Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (resumeText.trim().length >= 25 && jobDescriptionText.trim().length >= 25 && !isLoading) {
          handleAnalyze();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resumeText, jobDescriptionText, isLoading]);

  const hasInput = Boolean(resumeText || jobDescriptionText || result);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header Bar */}
      <Header
        onSelectPreset={handleSelectPreset}
        onReset={handleReset}
        onOpenInspector={() => setIsInspectorOpen(true)}
        result={result}
        hasInput={hasInput}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Input Section */}
        <InputSection
          resumeText={resumeText}
          setResumeText={setResumeText}
          jobDescriptionText={jobDescriptionText}
          setJobDescriptionText={setJobDescriptionText}
          uploadedFileName={uploadedFileName}
          setUploadedFileName={setUploadedFileName}
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
          onLoadSample={handleLoadSample}
        />

        {/* Global Error Banner */}
        {error && (
          <div
            id="analysis-error-banner"
            className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-800 flex items-start gap-3 shadow-xs animate-in fade-in"
          >
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <span className="font-bold">Analysis Request Failed</span>
              <p className="text-rose-700 leading-relaxed">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-xs text-rose-600 hover:text-rose-900 font-semibold px-2 py-1"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Progress State */}
        {isLoading && <LoadingAnalysis />}

        {/* Results Dashboard */}
        {result && !isLoading && (
          <div id="results-dashboard" className="space-y-6 pt-4 border-t border-slate-200 animate-in fade-in duration-300">
            {/* Dashboard Header Bar & Navigation Pills */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  ✓
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">AI Compatibility Report Ready</h2>
                  <p className="text-xs text-slate-500">
                    Match score: <strong>{result.matchScore}%</strong> • ATS score: <strong>{result.atsScore}%</strong>
                  </p>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => setActiveNavTab('overview')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                    activeNavTab === 'overview'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Overview & Score
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('skills')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                    activeNavTab === 'skills'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Skills ({result.matchingSkills.length + result.missingSkills.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('improvements')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                    activeNavTab === 'improvements'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5 text-purple-600" />
                  Improvements
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('learn')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                    activeNavTab === 'learn'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                  Skills to Learn
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('interview')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                    activeNavTab === 'interview'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquareCode className="w-3.5 h-3.5 text-indigo-600" />
                  Interview Prep (13)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNavTab('ats')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer flex items-center gap-1 ${
                    activeNavTab === 'ats'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileCheck className="w-3.5 h-3.5 text-slate-700" />
                  ATS Diagnostics
                </button>
              </div>
            </div>

            {/* Dynamic Tab View or Full Scroll Section */}
            {activeNavTab === 'overview' && (
              <div className="space-y-6">
                <ScoreOverview result={result} />
                <SkillsMatrix
                  matchingSkills={result.matchingSkills}
                  partialSkills={result.partialSkills}
                  missingSkills={result.missingSkills}
                />
                <ResumeImprovements improvements={result.improvements} />
                <SkillsToLearn recommendedSkills={result.recommendedSkills} />
                <InterviewPrep interviewQuestions={result.interviewQuestions} />
                <AtsDetailsCard atsAnalysis={result.atsAnalysis} />
              </div>
            )}

            {activeNavTab === 'skills' && (
              <SkillsMatrix
                matchingSkills={result.matchingSkills}
                partialSkills={result.partialSkills}
                missingSkills={result.missingSkills}
              />
            )}

            {activeNavTab === 'improvements' && (
              <ResumeImprovements improvements={result.improvements} />
            )}

            {activeNavTab === 'learn' && (
              <SkillsToLearn recommendedSkills={result.recommendedSkills} />
            )}

            {activeNavTab === 'interview' && (
              <InterviewPrep interviewQuestions={result.interviewQuestions} />
            )}

            {activeNavTab === 'ats' && (
              <AtsDetailsCard atsAnalysis={result.atsAnalysis} />
            )}
          </div>
        )}

        {/* Empty State / Quick Help Guide when no report is generated yet */}
        {!result && !isLoading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs text-center max-w-3xl mx-auto space-y-6">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <FileSearch className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">How to Use AI Resume Analyzer</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto leading-relaxed">
                Paste your resume text or upload your resume document on the left, paste the target job description on the right, and click <strong>Analyze Resume</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                  1
                </div>
                <h4 className="text-xs font-bold text-slate-900">Input Resume & JD</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Upload PDF, DOCX, or paste text. Select preset templates for testing.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                  2
                </div>
                <h4 className="text-xs font-bold text-slate-900">AI Deep Matching</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Evaluates ATS score, skill coverage, education, and years of experience.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                  3
                </div>
                <h4 className="text-xs font-bold text-slate-900">Optimize & Prep</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Get XYZ bullet rewrites, high-impact keywords, and 13 tailored interview Q&As.
                </p>
              </div>
            </div>

            <button
              id="try-demo-empty-state-btn"
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-indigo-300" />
              <span>Load Sample Resume & Job Description</span>
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>AI Resume Analyzer & Job Matcher • Powered by Google Gemini 3.7 Flash</p>
          <div className="flex items-center gap-4 text-slate-500">
            <button
              type="button"
              onClick={() => setIsInspectorOpen(true)}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              System Prompt & Schema
            </button>
            <span>•</span>
            <span>Zero Data Hallucination Guardrails</span>
          </div>
        </div>
      </footer>

      {/* Prompt / AI Architecture Inspector Modal */}
      <PromptInspectorModal
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
      />
    </div>
  );
}
