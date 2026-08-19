import React from 'react';
import { GraduationCap, Clock, Compass, BookOpen, ChevronRight } from 'lucide-react';
import { RecommendedSkill } from '../types';
import { CopyButton } from './CopyButton';

interface SkillsToLearnProps {
  recommendedSkills: RecommendedSkill[];
}

export const SkillsToLearn: React.FC<SkillsToLearnProps> = ({ recommendedSkills }) => {
  const roadmapText = recommendedSkills
    .map(
      (s) =>
        `[${s.priority} Priority] ${s.skill} (Est. ${s.learningTime})\n• Why: ${s.description}\n• Core Topics: ${s.topics.join(', ')}`
    )
    .join('\n\n');

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Skills You Should Learn</h3>
            <p className="text-xs text-slate-500">
              Prioritized learning roadmap to close qualification gaps for this position.
            </p>
          </div>
        </div>

        <CopyButton
          textToCopy={roadmapText}
          label="Copy Learning Plan"
          size="sm"
        />
      </div>

      {/* Grid of Recommended Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {recommendedSkills.map((item, idx) => {
          const isHigh = item.priority === 'High';
          const isMedium = item.priority === 'Medium';

          return (
            <div
              key={idx}
              className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-all hover:shadow-sm ${
                isHigh
                  ? 'bg-rose-50/20 border-rose-200/80 hover:border-rose-300'
                  : isMedium
                  ? 'bg-amber-50/20 border-amber-200/80 hover:border-amber-300'
                  : 'bg-slate-50/40 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                {/* Title & Priority Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Step {idx + 1}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{item.skill}</h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      isHigh
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : isMedium
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.priority} Priority
                  </span>
                </div>

                {/* Estimated Time Badge */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200/80 text-xs text-slate-600 font-medium shadow-2xs">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Est. Time: {item.learningTime}</span>
                </div>

                {/* Description / Why it matters */}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Core Topics */}
              {item.topics && item.topics.length > 0 && (
                <div className="pt-3 border-t border-slate-200/60 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>Focus Concepts:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.topics.map((top, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[11px] bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-700 font-medium"
                      >
                        {top}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
