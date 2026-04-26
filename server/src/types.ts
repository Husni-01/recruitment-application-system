export const STAGES = ["APPLYING", "SCREENING", "INTERVIEW", "TEST"] as const;
export type Stage = (typeof STAGES)[number];

export const ASSESSMENT_STATUSES = ["NONE", "PENDING", "DONE"] as const;
export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number];

export type Candidate = {
  id: string;
  name: string;
  stage: Stage;
  applicationDate: string; // YYYY-MM-DD
  overallScore: number;
  isReferred: boolean;
  assessmentStatus: AssessmentStatus;
};
