export interface SkillMatch {
  skill: string;
  category: string;
  context?: string;
}

export interface PartialSkill {
  skill: string;
  gap: string;
  recommendation: string;
}

export interface MissingSkill {
  skill: string;
  importance: 'High' | 'Medium' | 'Low';
  reason: string;
}

export interface EducationMatch {
  status: 'Match' | 'Partial Match' | 'Mismatch' | 'Not Specified';
  details: string;
  candidateEducation: string;
  requiredEducation: string;
}

export interface ExperienceMatch {
  status: 'Match' | 'Partial Match' | 'Mismatch';
  score: number;
  details: string;
  candidateYears: string;
  requiredYears: string;
}

export interface ProjectRelevance {
  score: number;
  assessment: string;
  relevantProjects: string[];
  recommendedProjectIdeas: string[];
}

export interface AtsAnalysis {
  score: number;
  passedChecks: string[];
  warnings: string[];
  formattingTips: string[];
}

export interface BulletPointRewrite {
  original: string;
  improved: string;
  explanation: string;
}

export interface SectionImprovement {
  section: string;
  critique: string;
  action: string;
}

export interface ResumeImprovements {
  skillsToAdd: string[];
  keywordsToInclude: string[];
  bulletPointRewrites: BulletPointRewrite[];
  missingAchievements: string[];
  formattingSuggestions: string[];
  sectionImprovements: SectionImprovement[];
}

export interface RecommendedSkill {
  skill: string;
  priority: 'High' | 'Medium' | 'Low';
  learningTime: string;
  description: string;
  topics: string[];
}

export interface InterviewQuestionItem {
  question: string;
  whyAsked: string;
  suggestedAnswerPoints: string[];
}

export interface InterviewQuestions {
  technical: InterviewQuestionItem[];
  roleSpecific: InterviewQuestionItem[];
  behavioral: InterviewQuestionItem[];
}

export interface ResumeAnalysisResult {
  matchScore: number;
  atsScore: number;
  summary: string;
  matchingSkills: SkillMatch[];
  partialSkills: PartialSkill[];
  missingSkills: MissingSkill[];
  educationMatch: EducationMatch;
  experienceMatch: ExperienceMatch;
  projectRelevance: ProjectRelevance;
  atsAnalysis: AtsAnalysis;
  strengths: string[];
  weaknesses: string[];
  improvements: ResumeImprovements;
  recommendedSkills: RecommendedSkill[];
  interviewQuestions: InterviewQuestions;
  extractedCandidateOverview?: {
    identifiedName?: string;
    targetRole?: string;
    detectedSkillsCount?: number;
    detectedExperienceYears?: string;
  };
}

export interface SampleDataPreset {
  id: string;
  title: string;
  role: string;
  experienceLevel: string;
  resumeText: string;
  jobDescriptionText: string;
}
