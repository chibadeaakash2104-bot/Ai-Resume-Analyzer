import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  Search,
  Filter,
  Layers,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import { SkillMatch, PartialSkill, MissingSkill } from '../types';
import { CopyButton } from './CopyButton';

interface SkillsMatrixProps {
  matchingSkills: SkillMatch[];
  partialSkills: PartialSkill[];
  missingSkills: MissingSkill[];
}

export const SkillsMatrix: React.FC<SkillsMatrixProps> = ({
  matchingSkills,
  partialSkills,
  missingSkills,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'matched' | 'partial' | 'missing'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filterText = (text: string) => text.toLowerCase().includes(searchTerm.toLowerCase().trim());

  const filteredMatched = matchingSkills.filter(
    (s) => filterText(s.skill) || filterText(s.category) || (s.context && filterText(s.context))
  );

  const filteredPartial = partialSkills.filter(
    (s) => filterText(s.skill) || filterText(s.gap) || filterText(s.recommendation)
  );

  const filteredMissing = missingSkills.filter(
    (s) => filterText(s.skill) || filterText(s.reason) || filterText(s.importance)
  );

  const totalFilteredCount =
    (activeTab === 'all' ? filteredMatched.length + filteredPartial.length + filteredMissing.length : 0) +
    (activeTab === 'matched' ? filteredMatched.length : 0) +
    (activeTab === 'partial' ? filteredPartial.length : 0) +
    (activeTab === 'missing' ? filteredMissing.length : 0);

  const missingSkillsText = missingSkills.map((m) => `${m.skill} [${m.importance} Priority] - ${m.reason}`).join('\n');
  const matchedSkillsText = matchingSkills.map((m) => `${m.skill} (${m.category})`).join(', ');

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Skills Comparison Matrix</h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
              {matchingSkills.length + partialSkills.length + missingSkills.length} Evaluated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Detailed breakdown of matched qualifications, partial overlaps, and critical skill gaps.
          </p>
        </div>

        {/* Action Controls & Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search skills..."
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white w-40 sm:w-48 transition-all"
            />
          </div>

          <CopyButton
            textToCopy={missingSkillsText}
            label="Copy Missing Skills"
            size="sm"
            className="bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/60"
          />

          <CopyButton
            textToCopy={matchedSkillsText}
            label="Copy Matched Skills"
            size="sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-slate-900 text-white shadow-2xs'
              : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Skills ({matchingSkills.length + partialSkills.length + missingSkills.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('matched')}
          className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'matched'
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Matching ({matchingSkills.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('partial')}
          className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'partial'
              ? 'bg-amber-600 text-white shadow-2xs'
              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Partially Matching ({partialSkills.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('missing')}
          className={`px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'missing'
              ? 'bg-rose-600 text-white shadow-2xs'
              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
          }`}
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Missing Requirements ({missingSkills.length})</span>
        </button>
      </div>

      {/* Grid Content */}
      <div className="space-y-6">
        {/* Section 1: Matching Skills */}
        {(activeTab === 'all' || activeTab === 'matched') && filteredMatched.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Direct Skill Matches ({filteredMatched.length})</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredMatched.map((skill, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-emerald-50/40 border border-emerald-100 flex flex-col justify-between hover:border-emerald-200 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-900 text-xs">{skill.skill}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium shrink-0">
                      {skill.category}
                    </span>
                  </div>
                  {skill.context && (
                    <p className="text-[11px] text-slate-500 mt-2 leading-relaxed italic">
                      "{skill.context}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 2: Partial Skills */}
        {(activeTab === 'all' || activeTab === 'partial') && filteredPartial.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Partially Matching / Adjacent Skills ({filteredPartial.length})</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPartial.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/70 space-y-2 hover:border-amber-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-xs">{item.skill}</span>
                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      Partial Overlap
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p><strong className="text-slate-700 font-semibold">Gap:</strong> {item.gap}</p>
                    <p className="text-amber-800/90 font-medium bg-amber-100/50 p-2 rounded-lg border border-amber-200/50 text-[11px]">
                      💡 <span className="font-semibold">Action:</span> {item.recommendation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Missing Skills */}
        {(activeTab === 'all' || activeTab === 'missing') && filteredMissing.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Missing Job Requirements ({filteredMissing.length})</span>
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredMissing.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-200/70 flex flex-col justify-between hover:border-rose-300 transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 text-xs">{item.skill}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0 ${
                        item.importance === 'High'
                          ? 'bg-rose-600 text-white'
                          : item.importance === 'Medium'
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.importance} Priority
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty Search Result */}
        {searchTerm && totalFilteredCount === 0 && (
          <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
            No skills found matching "{searchTerm}". Try clearing your search term.
          </div>
        )}
      </div>
    </section>
  );
};
