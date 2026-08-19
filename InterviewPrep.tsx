import React, { useState } from 'react';
import {
  MessageSquareCode,
  Terminal,
  Building,
  Users,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lightbulb,
  Copy,
} from 'lucide-react';
import { InterviewQuestions, InterviewQuestionItem } from '../types';
import { CopyButton } from './CopyButton';

interface InterviewPrepProps {
  interviewQuestions: InterviewQuestions;
}

export const InterviewPrep: React.FC<InterviewPrepProps> = ({ interviewQuestions }) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'technical' | 'roleSpecific' | 'behavioral'>('all');
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>({});
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'tech-0': true,
    'role-0': true,
    'behav-0': true,
  });

  const togglePracticed = (id: string) => {
    setPracticedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const { technical, roleSpecific, behavioral } = interviewQuestions;

  const allQuestionsCount = technical.length + roleSpecific.length + behavioral.length;

  const formatQuestionForCopy = (q: InterviewQuestionItem, index: number, categoryName: string) => {
    return `[${categoryName} Q${index + 1}] ${q.question}\n• Why Asked: ${q.whyAsked}\n• Suggested Answer Points:\n${q.suggestedAnswerPoints.map((p) => `  - ${p}`).join('\n')}`;
  };

  const fullInterviewSheet = [
    '=== TECHNICAL QUESTIONS ===',
    ...technical.map((q, i) => formatQuestionForCopy(q, i, 'Technical')),
    '\n=== ROLE-SPECIFIC QUESTIONS ===',
    ...roleSpecific.map((q, i) => formatQuestionForCopy(q, i, 'Role-Specific')),
    '\n=== BEHAVIORAL QUESTIONS ===',
    ...behavioral.map((q, i) => formatQuestionForCopy(q, i, 'Behavioral')),
  ].join('\n\n');

  const renderQuestionList = (questions: InterviewQuestionItem[], prefix: string, categoryLabel: string) => {
    return questions.map((item, idx) => {
      const qId = `${prefix}-${idx}`;
      const isPracticed = Boolean(practicedIds[qId]);
      const isExpanded = expandedIds[qId] !== false; // default true or open

      return (
        <div
          key={qId}
          className={`rounded-xl border transition-all overflow-hidden ${
            isPracticed
              ? 'bg-emerald-50/30 border-emerald-200/80'
              : 'bg-white border-slate-200 shadow-2xs hover:border-indigo-200'
          }`}
        >
          {/* Question Bar */}
          <div className="p-4 flex items-start justify-between gap-3 bg-slate-50/40">
            <div className="flex items-start gap-3 flex-1">
              <button
                type="button"
                onClick={() => togglePracticed(qId)}
                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isPracticed
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-300 hover:border-indigo-400 text-transparent'
                }`}
                title={isPracticed ? 'Mark as unpracticed' : 'Mark as practiced'}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>

              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                    {categoryLabel} #{idx + 1}
                  </span>
                  {isPracticed && (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Practiced
                    </span>
                  )}
                </div>
                <h4
                  onClick={() => toggleExpanded(qId)}
                  className={`text-xs sm:text-sm font-bold text-slate-900 cursor-pointer hover:text-indigo-600 transition-colors ${
                    isPracticed ? 'line-through text-slate-500' : ''
                  }`}
                >
                  {item.question}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <CopyButton
                textToCopy={formatQuestionForCopy(item, idx, categoryLabel)}
                label="Copy"
                size="sm"
              />
              <button
                type="button"
                onClick={() => toggleExpanded(qId)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
              >
                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Expanded Details: Why Asked & Suggested Answer Points */}
          {isExpanded && (
            <div className="p-4 border-t border-slate-100 space-y-3 text-xs">
              {/* Recruiter intent */}
              <div className="flex items-start gap-2 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/60 text-slate-700">
                <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-indigo-950 font-semibold">What Interviewers Assess:</strong>{' '}
                  {item.whyAsked}
                </span>
              </div>

              {/* Talking points */}
              <div className="space-y-1.5 pl-1">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                  Suggested Key Points to Cover:
                </span>
                <ul className="space-y-1.5">
                  {item.suggestedAnswerPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2 text-slate-700">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      );
    });
  };

  const practicedCount = Object.values(practicedIds).filter(Boolean).length;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <MessageSquareCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Custom Interview Questions</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200">
                {allQuestionsCount} Questions
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Generated from candidate resume context & target job requirements with answer frameworks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {practicedCount > 0 && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              {practicedCount} / {allQuestionsCount} Practiced
            </span>
          )}
          <CopyButton
            textToCopy={fullInterviewSheet}
            label="Copy All Q&A"
            size="sm"
            className="bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3 text-xs">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-slate-900 text-white shadow-2xs'
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Questions ({allQuestionsCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('technical')}
          className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeCategory === 'technical'
              ? 'bg-indigo-600 text-white shadow-2xs'
              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Technical (5)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('roleSpecific')}
          className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeCategory === 'roleSpecific'
              ? 'bg-blue-600 text-white shadow-2xs'
              : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Role-Specific (5)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveCategory('behavioral')}
          className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeCategory === 'behavioral'
              ? 'bg-purple-600 text-white shadow-2xs'
              : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Behavioral / STAR (3)</span>
        </button>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {(activeCategory === 'all' || activeCategory === 'technical') && (
          <div className="space-y-3">
            {activeCategory === 'all' && (
              <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-600" />
                <span>Technical Interview Questions (5)</span>
              </h4>
            )}
            <div className="space-y-3">{renderQuestionList(technical, 'tech', 'Technical')}</div>
          </div>
        )}

        {(activeCategory === 'all' || activeCategory === 'roleSpecific') && (
          <div className="space-y-3 pt-2">
            {activeCategory === 'all' && (
              <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-4 h-4 text-blue-600" />
                <span>Role-Specific & Architecture Scenarios (5)</span>
              </h4>
            )}
            <div className="space-y-3">{renderQuestionList(roleSpecific, 'role', 'Role-Specific')}</div>
          </div>
        )}

        {(activeCategory === 'all' || activeCategory === 'behavioral') && (
          <div className="space-y-3 pt-2">
            {activeCategory === 'all' && (
              <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-purple-600" />
                <span>Behavioral & STAR Questions (3)</span>
              </h4>
            )}
            <div className="space-y-3">{renderQuestionList(behavioral, 'behav', 'Behavioral')}</div>
          </div>
        )}
      </div>
    </section>
  );
};
