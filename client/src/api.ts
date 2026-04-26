export type Stage = "APPLYING" | "SCREENING" | "INTERVIEW" | "TEST";
export type AssessmentStatus = "NONE" | "PENDING" | "DONE";

export type Candidate = {
  id: string;
  name: string;
  stage: Stage;
  applicationDate: string; // YYYY-MM-DD
  overallScore: number;
  isReferred: boolean;
  assessmentStatus: AssessmentStatus;
};

export type CreateCandidateInput = Omit<Candidate, "id">;

async function http<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function listCandidates(params?: {
  stage?: Stage;
}): Promise<Candidate[]> {
  const search = new URLSearchParams();
  if (params?.stage) search.set("stage", params.stage);
  const qs = search.toString();
  return http<Candidate[]>(`/api/candidates${qs ? `?${qs}` : ""}`);
}

export async function updateCandidateStage(id: string, stage: Stage): Promise<Candidate> {
  return http<Candidate>(`/api/candidates/${id}/stage`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stage }),
  });
}

export async function createCandidate(input: CreateCandidateInput): Promise<Candidate> {
  return http<Candidate>(`/api/candidates`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
