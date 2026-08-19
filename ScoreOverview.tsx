import React from 'react';
import {
  Sparkles,
  Award,
  GraduationCap,
  Briefcase,
  FolderGit2,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  TrendingUp,
  Target,
  Copy,
} from 'lucide-react';
import { ResumeAnalysisResult } from '../types';
import { CopyButton } from './CopyButton';

interface ScoreOverviewProps {
  result: ResumeAnalysisResult;
}

export const ScoreOverview: React.FC<ScoreOverviewProps> = ({ result }) => {
  const {
    matchScore,
    atsScore,
    summary,
    educationMatch,
    experienceMatch,
    projectRelevance,
    strengths,
    weaknesses,
    atsAnalysis,
  } = result;

  // Match score rating configuration
  const getMatchLabel = (score: number) => {
    if (score >= 85) return { text: 'Exceptional Match', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (score >= 70) return { text: 'Strong Match', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    if (score >= 50) return { text: 'Moderate Match', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { text: 'Needs Optimization', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const matchLabel = getMatchLabel(matchScore);

  // Circular gauge calculations
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (matchScore / 100) * circumference;
  const atsStrokeDashoffset = circumference - (atsScore / 100) * circumference;

  return (
    <section className="space-y-6">
      {/* Top Hero Cards: Match Score + ATS Score + Executive Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Match Score Card (Left 4 cols) */}
        <div className="md:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-600" />

          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-4 uppercase tracking-wider">
            <Target className="w-4 h-4 text-indigo-600" />
            <span>Overall Compatibility</span>
          </div>

          {/* Circular Progress Meter */}
          <div className="relative w-36 h-36 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="text-slate-100"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="text-indigo-600 transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {matchScore}
                <span className="text-lg font-semibold text-indigo-600">%</span>
              </span>
              <span className="text-[11px] font-medium text-slate-500">Match Score</span>
            </div>
          </div>

          {/* Match Label Badge */}
          <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${matchLabel.color}`}>
            {matchLabel.text}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 w-full grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-2 rounded-lg bg-slate-50">
              <span className="block text-slate-400 text-[10px]">Skills Matched</span>
              <span className="font-bold text-slate-800">{result.matchingSkills.length} Verified</span>
            </div>
            <div className="p-2 rounded-lg bg-slate-50">
              <span className="block text-slate-400 text-[10px]">Skill Gaps</span>
              <span className="font-bold text-slate-800">{result.missingSkills.length} Missing</span>
            </div>
          </div>
        </div>

        {/* ATS Score & Recruiter Summary (Right 8 cols) */}
        <div className="md:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Executive Recruiter Summary</h3>
                  <p className="text-xs text-slate-500">AI synthesis of qualification alignment and competitive positioning</p>
                </div>
              </div>
              <CopyButton textToCopy={summary} label="Copy Summary" />
            </div>

            <p className="text-sm text-slate-700 leading-relaxed font-normal bg-slate-50/60 p-4 rounded-xl border border-slate-100">
              {summary}
            </p>
          </div>

          {/* ATS Mini Banner */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-xl p-4 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-indigo-300 shrink-0">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-indigo-300 uppercase tracking-wider">
                    ATS Readability Score
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {atsScore >= 75 ? 'ATS Optimized' : atsScore >= 50 ? 'Moderate Parsing' : 'Format Risk'}
                  </span>
                </div>
                <h4 className="text-xl font-bold tracking-tight text-white mt-0.5">
                  {atsScore} / 100 <span className="text-xs font-normal text-slate-300">Parser Compatibility</span>
                </h4>
              </div>
            </div>

            <div className="text-xs text-slate-300 flex flex-col gap-1 sm:text-right">
              <span>Passed checks: {atsAnalysis.passedChecks.length}</span>
              {atsAnalysis.warnings.length > 0 && (
                <span className="text-amber-300 font-medium">{atsAnalysis.warnings.length} parsing warnings to resolve</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Alignment Breakdown Grid: Experience, Education, Project Relevance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Experience Match Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Experience Alignment</h4>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  experienceMatch.status === 'Match'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : experienceMatch.status === 'Partial Match'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {experienceMatch.status}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs py-1.5 px-3 bg-slate-50 rounded-lg text-slate-600">
              <span>Candidate: <strong>{experienceMatch.candidateYears || 'Not stated'}</strong></span>
              <span>Required: <strong>{experienceMatch.requiredYears || 'Not specified'}</strong></span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {experienceMatch.details}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Seniority Score</span>
            <span className="font-bold text-slate-900">{experienceMatch.score}%</span>
          </div>
        </div>

        {/* Education Match Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Education Alignment</h4>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  educationMatch.status === 'Match'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : educationMatch.status === 'Partial Match'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {educationMatch.status}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs py-1.5 px-3 bg-slate-50 rounded-lg text-slate-600">
              <span className="truncate max-w-[140px]" title={educationMatch.candidateEducation}>
                Degree: <strong>{educationMatch.candidateEducation || 'Detected'}</strong>
              </span>
              <span className="truncate max-w-[120px]" title={educationMatch.requiredEducation}>
                Req: <strong>{educationMatch.requiredEducation || 'Standard'}</strong>
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {educationMatch.details}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 text-xs text-slate-400">
            Degree requirements verification
          </div>
        </div>

        {/* Project Relevance Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                  <FolderGit2 className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Project Relevance</h4>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                {projectRelevance.score}% Relevant
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {projectRelevance.assessment}
            </p>

            {projectRelevance.relevantProjects.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                  Top Relevant Work:
                </span>
                <ul className="text-xs text-slate-700 space-y-0.5 list-disc list-inside">
                  {projectRelevance.relevantProjects.slice(0, 2).map((proj, i) => (
                    <li key={i} className="truncate" title={proj}>{proj}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Portfolio Alignment</span>
            <span className="font-bold text-slate-900">{projectRelevance.score}/100</span>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Split Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-50 pb-3">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <span>Candidate Strengths ({strengths.length})</span>
            </div>
            <CopyButton
              textToCopy={strengths.map((s) => `• ${s}`).join('\n')}
              label="Copy"
              size="sm"
            />
          </div>
          <ul className="space-y-2 text-xs text-slate-700">
            {strengths.map((st, i) => (
              <li key={i} className="flex items-start gap-2 bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-100/60">
                <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                <span className="leading-relaxed">{st}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses / Gaps */}
        <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-rose-50 pb-3">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <div className="w-6 h-6 rounded-full bg-rose-100 flex items-center justify-center text-rose-700">
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
              <span>Areas for Improvement & Risks ({weaknesses.length})</span>
            </div>
            <CopyButton
              textToCopy={weaknesses.map((w) => `• ${w}`).join('\n')}
              label="Copy"
              size="sm"
            />
          </div>
          <ul className="space-y-2 text-xs text-slate-700">
            {weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 bg-rose-50/40 p-2.5 rounded-lg border border-rose-100/60">
                <span className="text-rose-600 font-bold mt-0.5">!</span>
                <span className="leading-relaxed">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
