import React, { useEffect, useState } from 'react';
import { Sparkles, BrainCircuit, FileSearch, Target, CheckCircle2 } from 'lucide-react';

export const LoadingAnalysis: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    { title: 'Parsing Resume & Extracting Competencies', desc: 'Cataloging skills, experience, education, and achievements.' },
    { title: 'Scanning Job Description Requirements', desc: 'Extracting essential qualifications, tools, and seniority expectations.' },
    { title: 'Evaluating ATS Syntax & Semantic Keyword Match', desc: 'Computing parseability, keyword density, and formatting compliance.' },
    { title: 'Formulating Tailored Improvements & Interview Strategy', desc: 'Drafting XYZ bullet rewrites, learning roadmaps, and custom interview questions.' },
  ];

  useEffect(() => {
    const timer1 = setTimeout(() => setActiveStep(1), 1800);
    const timer2 = setTimeout(() => setActiveStep(2), 3600);
    const timer3 = setTimeout(() => setActiveStep(3), 5400);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-sm text-center max-w-2xl mx-auto my-8 space-y-8 animate-in fade-in duration-300">
      {/* Animated Icon Circle */}
      <div className="relative inline-flex items-center justify-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 animate-pulse">
          <BrainCircuit className="w-10 h-10 animate-spin-slow" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white shadow-xs">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold text-slate-900">AI Deep Compatibility Analysis In Progress</h3>
        <p className="text-sm text-slate-500">
          Gemini 3.7 Flash is evaluating your candidate profile against ATS benchmarks...
        </p>
      </div>

      {/* Progress Step List */}
      <div className="space-y-3 text-left max-w-md mx-auto">
        {steps.map((step, idx) => {
          const isDone = activeStep > idx;
          const isCurrent = activeStep === idx;

          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                isDone
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                  : isCurrent
                  ? 'bg-indigo-50/70 border-indigo-200 text-indigo-950 shadow-2xs'
                  : 'bg-slate-50/40 border-slate-200/60 text-slate-400 opacity-60'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : isCurrent ? (
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] text-slate-400">
                    {idx + 1}
                  </div>
                )}
              </div>
              <div className="space-y-0.5 flex-1">
                <div className="text-xs font-semibold">{step.title}</div>
                <div className="text-[11px] opacity-80">{step.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
