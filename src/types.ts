export interface CandidateEvaluation {
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  extractedSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  additionalSkills: string[];
  matchScore: number;
  strengths: string[];
  weaknesses: string[];
  areasForImprovement: string[];
  summary: string;
  recommendation: "Highly Recommended" | "Recommended" | "Consider with Reservations" | "Not Recommended";
  recommendedQuestions?: string[];
}

export interface ScreenHistoryItem {
  id: string;
  timestamp: string;
  jobTitle: string;
  evaluation: CandidateEvaluation;
  rawResumeText: string;
  rawJobDescription: string;
}
