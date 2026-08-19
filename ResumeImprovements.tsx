import React, { useState } from 'react';
import {
  Wand2,
  KeyRound,
  FileEdit,
  TrendingUp,
  LayoutTemplate,
  CheckCircle,
  Copy,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ResumeImprovements as ResumeImprovementsType } from '../types';
import { CopyButton } from './CopyButton';

interface ResumeImprovementsProps {
  improvements: ResumeImprovementsType;
}

export const ResumeImprovements: React.FC<ResumeImprovementsProps> = ({ improvements }) => {
  const {
    skillsToAdd,
    keywordsToInclude,
    bulletPointRewrites,
    missingAchievements,
    formattingSuggestions,
    sectionImprovements,
  } = improvements;

  const [copiedKeyword, setCopiedKeyword] = useState<string | null>(null);

  const handleCopySingleKeyword = async (kw: string) => {
    try {
      await navigator.clipboard.writeText(kw);
      setCopiedKeyword(kw);
      setTimeout(() => setCopiedKeyword(null), 1500);
    } catch (e) {
      console.error('Failed to copy keyword', e);
    }
  };

  const allKeywordsText = keywordsToInclude.join(', ');

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-xs">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Actionable Resume Optimization</h3>
            <p className="text-xs text-slate-500">
              High-impact keyword additions, XYZ bullet rewrites, and ATS formatting enhancements.
            </p>
          </div>
        </div>

        <CopyButton
          textToCopy={allKeywordsText}
          label="Copy All Keywords"
          size="sm"
          className="bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
        />
      </div>

      {/* 1. Essential Keywords & Terms to Embed */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
            <KeyRound className="w-4 h-4 text-indigo-600" />
            <span>High-Priority ATS Keywords ({keywordsToInclude.length})</span>
          </div>
          <span className="text-[11px] text-slate-400">Click any keyword to copy</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {keywordsToInclude.map((kw, i) => {
            const isCopied = copiedKeyword === kw;
            return (
              <button
                key={i}
                id={`kw-badge-${i}`}
                type="button"
                onClick={() => handleCopySingleKeyword(kw)}
                className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  isCopied
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-200'
                    : 'bg-slate-50 hover:bg-indigo-50/80 text-slate-700 hover:text-indigo-700 border-slate-200 hover:border-indigo-300 shadow-2xs'
                }`}
                title="Click to copy keyword"
              >
                <span>{kw}</span>
                <span className="text-[10px] text-slate-400 group-hover:text-indigo-500 opacity-60">
                  {isCopied ? '✓' : '+'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Before vs After Bullet Point Rewrites (XYZ Formula) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
            <FileEdit className="w-4 h-4 text-purple-600" />
            <span>Bullet Point Rewrites (Google XYZ Formula)</span>
          </div>
          <span className="text-[11px] text-slate-500 bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-medium">
            Accomplished [X] measured by [Y] by doing [Z]
          </span>
        </div>

        <div className="space-y-4">
          {bulletPointRewrites.map((rewrite, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/40 hover:border-purple-200 transition-colors shadow-2xs"
            >
              <div className="p-4 space-y-3">
                {/* Original */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <span>Original Resume Phrasing</span>
                  </div>
                  <p className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200/80 font-mono">
                    "{rewrite.original}"
                  </p>
                </div>

                {/* Improved Rewrite */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Optimized High-Impact Rewrite</span>
                    </div>
                    <CopyButton textToCopy={rewrite.improved} label="Copy Bullet" size="sm" />
                  </div>
                  <p className="text-xs text-slate-900 bg-emerald-50/50 p-3 rounded-lg border border-emerald-200 font-mono font-medium leading-relaxed">
                    • {rewrite.improved}
                  </p>
                </div>

                {/* Recruiter Rationale */}
                <div className="text-xs text-slate-500 flex items-start gap-2 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/60">
                  <Zap className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-indigo-950 font-semibold">Why this works:</strong> {rewrite.explanation}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Missing Achievements & Quantification Ideas */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
          <TrendingUp className="w-4 h-4 text-blue-600" />
          <span>Missing Achievements & Quantification Ideas ({missingAchievements.length})</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {missingAchievements.map((ach, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-blue-50/40 border border-blue-100 text-xs text-slate-700 flex items-start gap-2.5"
            >
              <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                {i + 1}
              </div>
              <span className="leading-relaxed">{ach}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Section-by-Section Critiques */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
          <LayoutTemplate className="w-4 h-4 text-indigo-600" />
          <span>Section-by-Section Critiques ({sectionImprovements.length})</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sectionImprovements.map((sec, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2 hover:border-indigo-200 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-md">
                  {sec.section}
                </span>
                <span className="text-[10px] font-semibold text-indigo-600">Action Plan</span>
              </div>
              <p className="text-xs text-slate-500 italic">
                "{sec.critique}"
              </p>
              <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-xs text-emerald-900 font-medium leading-relaxed">
                ➔ <strong>Fix:</strong> {sec.action}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. ATS Formatting Suggestions */}
      {formattingSuggestions.length > 0 && (
        <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              ATS Formatting Guidelines
            </span>
            <CopyButton
              textToCopy={formattingSuggestions.map((f) => `• ${f}`).join('\n')}
              label="Copy Guidelines"
              size="sm"
              className="bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
            />
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
            {formattingSuggestions.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-indigo-400 font-bold">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
