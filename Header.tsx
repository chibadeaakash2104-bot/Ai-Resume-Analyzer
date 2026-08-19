import React from 'react';
import { Sparkles, FileText, RotateCcw, Download, Cpu, CheckCircle2 } from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/samples';
import { ResumeAnalysisResult, SampleDataPreset } from '../types';
import { CopyButton } from './CopyButton';
import { generateMarkdownReport } from '../utils/exportReport';

interface HeaderProps {
  onSelectPreset: (preset: SampleDataPreset) => void;
  onReset: () => void;
  onOpenInspector: () => void;
  result: ResumeAnalysisResult | null;
  hasInput: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onSelectPreset,
  onReset,
  onOpenInspector,
  result,
  hasInput,
}) => {
  const handleDownloadReport = () => {
    if (!result) return;
    const md = generateMarkdownReport(result);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Resume-Job-Match-Report-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-3">
          {/* Logo and Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-sm ring-1 ring-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">AI Resume Analyzer</h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                  Job Matcher
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal">
                Analyze your resume against any job description using AI.
              </p>
            </div>
          </div>

          {/* Actions & Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Presets dropdown */}
            <div className="relative inline-block text-left">
              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
                <span className="text-xs font-medium text-slate-500 px-2 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Try Demo:
                </span>
                {SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    id={`preset-btn-${preset.id}`}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-indigo-600 hover:bg-white rounded-md transition-all border border-transparent hover:border-slate-200 hover:shadow-2xs cursor-pointer"
                  >
                    {preset.role.replace('Engineer', '').trim()}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Architecture Inspector Modal Trigger */}
            <button
              id="open-inspector-btn"
              type="button"
              onClick={onOpenInspector}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
              title="Inspect System Prompt, Role Engineering & JSON Schema"
            >
              <Cpu className="w-3.5 h-3.5 text-indigo-600" />
              <span>Prompt Details</span>
            </button>

            {/* If result is available: Copy & Export Report Buttons */}
            {result && (
              <>
                <CopyButton
                  textToCopy={generateMarkdownReport(result)}
                  label="Copy Full Report"
                  copiedLabel="Report Copied!"
                  size="sm"
                  className="bg-indigo-50/70 text-indigo-700 border-indigo-200 hover:bg-indigo-50"
                />
                <button
                  id="download-report-btn"
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
                  title="Download Markdown summary"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download .md</span>
                </button>
              </>
            )}

            {/* Reset Button */}
            {hasInput && (
              <button
                id="reset-inputs-btn"
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                title="Clear all inputs and results"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
