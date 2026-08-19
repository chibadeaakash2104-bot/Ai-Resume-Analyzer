import { ResumeAnalysisResult } from '../types';

export function generateMarkdownReport(result: ResumeAnalysisResult): string {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return `# AI Resume Analysis & Job Match Report
**Generated on:** ${date}
**Overall Match Score:** ${result.matchScore}% | **ATS Compatibility:** ${result.atsScore}%

---

## 1. Executive Recruiter Summary
${result.summary}

---

## 2. Match Score Breakdown
- **Overall Compatibility:** ${result.matchScore}%
- **ATS Parser Score:** ${result.atsScore}%
- **Experience Match:** ${result.experienceMatch.status} (${result.experienceMatch.score}%) — Candidate: ${result.experienceMatch.candidateYears} vs Required: ${result.experienceMatch.requiredYears}
  - *Details:* ${result.experienceMatch.details}
- **Education Alignment:** ${result.educationMatch.status}
  - *Candidate:* ${result.educationMatch.candidateEducation}
  - *Required:* ${result.educationMatch.requiredEducation}
  - *Details:* ${result.educationMatch.details}
- **Project Relevance Score:** ${result.projectRelevance.score}%
  - *Assessment:* ${result.projectRelevance.assessment}

---

## 3. Skills Matrix

### ✅ Matching Skills (${result.matchingSkills.length})
${result.matchingSkills.map((s) => `- **${s.skill}** (${s.category})${s.context ? ` — *Context:* ${s.context}` : ''}`).join('\n')}

### ⚠️ Partially Matching Skills (${result.partialSkills.length})
${result.partialSkills.map((s) => `- **${s.skill}**\n  - *Gap:* ${s.gap}\n  - *Recommendation:* ${s.recommendation}`).join('\n')}

### ❌ Missing Skills (${result.missingSkills.length})
${result.missingSkills.map((s) => `- **${s.skill}** [Priority: ${s.importance}]\n  - *Reason:* ${s.reason}`).join('\n')}

---

## 4. Strengths & Weaknesses

### 🌟 Key Candidate Strengths
${result.strengths.map((st) => `- ${st}`).join('\n')}

### ⚠️ Critical Gaps / Risks
${result.weaknesses.map((w) => `- ${w}`).join('\n')}

---

## 5. Actionable Resume Improvements

### High-Impact Keywords to Include
\`${result.improvements.keywordsToInclude.join('`, `')}\`

### Skills to Incorporate
${result.improvements.skillsToAdd.map((sk) => `- ${sk}`).join('\n')}

### Recommended Bullet-Point Rewrites (XYZ Formula)
${result.improvements.bulletPointRewrites.map((b, i) => `
#### Rewrite #${i + 1}
- **Before (Original):** "${b.original}"
- **After (Optimized):** "${b.improved}"
- **Impact Rationale:** *${b.explanation}*
`).join('\n')}

### Missing Achievements & Quantification Suggestions
${result.improvements.missingAchievements.map((m) => `- ${m}`).join('\n')}

### Section Improvements
${result.improvements.sectionImprovements.map((sec) => `- **${sec.section}:** ${sec.critique} ➔ *Action:* ${sec.action}`).join('\n')}

---

## 6. Skills You Should Learn (Roadmap)
${result.recommendedSkills.map((rs) => `
### [${rs.priority} Priority] ${rs.skill}
- **Estimated Learning Curve:** ${rs.learningTime}
- **Why It Matters:** ${rs.description}
- **Core Topics:** ${rs.topics.join(', ')}
`).join('\n')}

---

## 7. Tailored Interview Preparation

### 💻 Technical Questions (5)
${result.interviewQuestions.technical.map((q, i) => `
**Q${i + 1}: ${q.question}**
- *Why Asked:* ${q.whyAsked}
- *Suggested Key Points:*
${q.suggestedAnswerPoints.map((p) => `  - ${p}`).join('\n')}
`).join('\n')}

### 🏢 Role-Specific Questions (5)
${result.interviewQuestions.roleSpecific.map((q, i) => `
**Q${i + 1}: ${q.question}**
- *Why Asked:* ${q.whyAsked}
- *Suggested Key Points:*
${q.suggestedAnswerPoints.map((p) => `  - ${p}`).join('\n')}
`).join('\n')}

### 🤝 Behavioral (STAR) Questions (3)
${result.interviewQuestions.behavioral.map((q, i) => `
**Q${i + 1}: ${q.question}**
- *Why Asked:* ${q.whyAsked}
- *Suggested Key Points:*
${q.suggestedAnswerPoints.map((p) => `  - ${p}`).join('\n')}
`).join('\n')}

---
*Report created with AI Resume Analyzer & Job Matcher*
`;
}
