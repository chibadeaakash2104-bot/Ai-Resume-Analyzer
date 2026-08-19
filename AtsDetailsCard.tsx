import React from 'react';
import { FileCheck, AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';
import { AtsAnalysis } from '../types';
import { CopyButton } from './CopyButton';

interface AtsDetailsCardProps {
  atsAnalysis: AtsAnalysis;
}

export const AtsDetailsCard: React.FC<AtsDetailsCardProps> = ({ atsAnalysis }) => {
  const { score, passedChecks, warnings, formattingTips } = atsAnalysis;

  const atsSummaryText = `ATS Score: ${score}/100\n\nPassed Checks:\n${passedChecks.map((p) => `✓ ${p}`).join('\n')}\n\nWarnings to Resolve:\n${warnings.map((w) => `! ${w}`).join('\n')}\n\nFormatting Tips:\n${formattingTips.map((f) => `• ${f}`).join('\n')}`;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">ATS Parser Diagnostics</h3>
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                  score >= 75
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : score >= 50
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {score}/100 ATS Score
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Analysis of how enterprise applicant tracking systems (Workday, Greenhouse, Lever, Taleo) parse this resume.
            </p>
          </div>
        </div>

        <CopyButton textToCopy={atsSummaryText} label="Copy ATS Audit" size="sm" />
      </div>

      {/* 2 Column breakdown: Passed Checks vs Warnings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Passed Checks */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Passed ATS Syntax Checks ({passedChecks.length})</span>
          </div>

          <div className="space-y-2">
            {passedChecks.map((check, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 text-xs text-slate-700 flex items-start gap-2.5"
              >
                <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                <span className="leading-relaxed">{check}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Warnings / Risks */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>ATS Parsing Risks & Ambiguities ({warnings.length})</span>
          </div>

          {warnings.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
              No critical parsing warnings detected. Resume structure is clean!
            </div>
          ) : (
            <div className="space-y-2">
              {warnings.map((warn, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-amber-50/50 border border-amber-200 text-xs text-slate-800 flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{warn}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
