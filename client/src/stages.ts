import type { Stage } from "./api";

export const STAGE_ORDER: Stage[] = ["APPLYING", "SCREENING", "INTERVIEW", "TEST"];

export const STAGE_LABEL: Record<Stage, string> = {
  APPLYING: "Applying Period",
  SCREENING: "Screening",
  INTERVIEW: "Interview",
  TEST: "Test",
};
