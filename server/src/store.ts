import crypto from "node:crypto";
import type { Pool } from "pg";
import type { Candidate, Stage } from "./types.js";

export type ListCandidatesArgs = {
  stage?: Stage;
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
};

export interface CandidateStore {
  mode: "postgres" | "memory";
  list(args: ListCandidatesArgs): Promise<Candidate[]>;
  get(id: string): Promise<Candidate | null>;
  create(input: Omit<Candidate, "id">): Promise<Candidate>;
  update(id: string, patch: Partial<Omit<Candidate, "id">>): Promise<Candidate | null>;
  updateStage(id: string, stage: Stage): Promise<Candidate | null>;
  remove(id: string): Promise<boolean>;
}

function seedCandidates(): Candidate[] {
  return [
    {
      id: crypto.randomUUID(),
      name: "Marlon Reynolds",
      stage: "APPLYING",
      applicationDate: "2023-10-29",
      overallScore: 3.5,
      isReferred: true,
      assessmentStatus: "NONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Regina Hane",
      stage: "APPLYING",
      applicationDate: "2023-10-29",
      overallScore: 2.0,
      isReferred: false,
      assessmentStatus: "NONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Curtis Baumbach",
      stage: "APPLYING",
      applicationDate: "2023-10-29",
      overallScore: 3.0,
      isReferred: true,
      assessmentStatus: "NONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Jaime Anderson",
      stage: "APPLYING",
      applicationDate: "2023-10-29",
      overallScore: 0.0,
      isReferred: false,
      assessmentStatus: "NONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Kristi Sipes",
      stage: "SCREENING",
      applicationDate: "2023-10-20",
      overallScore: 3.5,
      isReferred: false,
      assessmentStatus: "NONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Randy Dibbert",
      stage: "SCREENING",
      applicationDate: "2023-10-18",
      overallScore: 3.5,
      isReferred: false,
      assessmentStatus: "NONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Jane Anderson",
      stage: "SCREENING",
      applicationDate: "2023-10-18",
      overallScore: 0.0,
      isReferred: false,
      assessmentStatus: "PENDING",
    },
    {
      id: crypto.randomUUID(),
      name: "Shelia Doyle",
      stage: "SCREENING",
      applicationDate: "2023-10-13",
      overallScore: 4.5,
      isReferred: true,
      assessmentStatus: "DONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Cameron Dickens",
      stage: "INTERVIEW",
      applicationDate: "2023-09-03",
      overallScore: 4.0,
      isReferred: false,
      assessmentStatus: "PENDING",
    },
    {
      id: crypto.randomUUID(),
      name: "Merle Vandervort",
      stage: "INTERVIEW",
      applicationDate: "2023-09-09",
      overallScore: 4.0,
      isReferred: false,
      assessmentStatus: "PENDING",
    },
    {
      id: crypto.randomUUID(),
      name: "Jasmine Wiza",
      stage: "INTERVIEW",
      applicationDate: "2023-09-10",
      overallScore: 0.0,
      isReferred: false,
      assessmentStatus: "PENDING",
    },
    {
      id: crypto.randomUUID(),
      name: "Lola Kirlin",
      stage: "TEST",
      applicationDate: "2023-09-03",
      overallScore: 4.5,
      isReferred: true,
      assessmentStatus: "DONE",
    },
    {
      id: crypto.randomUUID(),
      name: "Virgil Larkin",
      stage: "TEST",
      applicationDate: "2023-09-03",
      overallScore: 0.0,
      isReferred: true,
      assessmentStatus: "DONE",
    },
  ];
}

function compare(a: Candidate, b: Candidate, sort: string, order: "asc" | "desc") {
  const dir = order === "asc" ? 1 : -1;

  switch (sort) {
    case "name":
      return a.name.localeCompare(b.name) * dir;
    case "overall_score":
    case "overallScore":
      return (a.overallScore - b.overallScore) * dir;
    case "application_date":
    case "applicationDate":
      return a.applicationDate.localeCompare(b.applicationDate) * dir;
    default:
      return a.applicationDate.localeCompare(b.applicationDate) * dir;
  }
}

export class MemoryCandidateStore implements CandidateStore {
  mode: CandidateStore["mode"] = "memory";
  private map = new Map<string, Candidate>();

  constructor(seed: Candidate[] = seedCandidates()) {
    for (const c of seed) this.map.set(c.id, c);
  }

  async list(args: ListCandidatesArgs): Promise<Candidate[]> {
    const stage = args.stage;
    const page = Math.max(1, Number(args.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(args.limit ?? 100)));
    const offset = (page - 1) * limit;
    const sort = String(args.sort ?? "application_date");
    const order = (String(args.order).toLowerCase() === "asc" ? "asc" : "desc") as "asc" | "desc";

    const all = Array.from(this.map.values());
    const filtered = stage ? all.filter((c) => c.stage === stage) : all;
    filtered.sort((a, b) => compare(a, b, sort, order));
    return filtered.slice(offset, offset + limit);
  }

  async get(id: string): Promise<Candidate | null> {
    return this.map.get(id) ?? null;
  }

  async create(input: Omit<Candidate, "id">): Promise<Candidate> {
    const c: Candidate = { id: crypto.randomUUID(), ...input };
    this.map.set(c.id, c);
    return c;
  }

  async update(id: string, patch: Partial<Omit<Candidate, "id">>): Promise<Candidate | null> {
    const existing = this.map.get(id);
    if (!existing) return null;
    const updated: Candidate = { ...existing, ...patch };
    this.map.set(id, updated);
    return updated;
  }

  async updateStage(id: string, stage: Stage): Promise<Candidate | null> {
    return this.update(id, { stage });
  }

  async remove(id: string): Promise<boolean> {
    return this.map.delete(id);
  }
}

export class PostgresCandidateStore implements CandidateStore {
  mode: CandidateStore["mode"] = "postgres";

  constructor(private pool: Pool) {}

  private mapRow(row: any): Candidate {
    return {
      id: row.id,
      name: row.name,
      stage: row.stage,
      applicationDate: new Date(row.application_date).toISOString().slice(0, 10),
      overallScore: Number(row.overall_score),
      isReferred: row.is_referred,
      assessmentStatus: row.assessment_status,
    };
  }

  async list(args: ListCandidatesArgs): Promise<Candidate[]> {
    const stage = args.stage;
    const page = Math.max(1, Number(args.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(args.limit ?? 100)));
    const offset = (page - 1) * limit;

    const allowedSort = new Set(["application_date", "overall_score", "name", "created_at"]);
    const sort = allowedSort.has(String(args.sort)) ? String(args.sort) : "created_at";
    const order = String(args.order).toLowerCase() === "asc" ? "asc" : "desc";

    const params: any[] = [];
    const where = stage ? `WHERE stage = $1` : "";
    if (stage) params.push(stage);

    const query = `
      SELECT id, name, stage, application_date, overall_score, is_referred, assessment_status
      FROM candidates
      ${where}
      ORDER BY ${sort} ${order}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    const { rows } = await this.pool.query(query, params);
    return rows.map((r: any) => this.mapRow(r));
  }

  async get(id: string): Promise<Candidate | null> {
    const { rows } = await this.pool.query(
      `SELECT id, name, stage, application_date, overall_score, is_referred, assessment_status
       FROM candidates WHERE id = $1`,
      [id]
    );
    return rows[0] ? this.mapRow(rows[0]) : null;
  }

  async create(input: Omit<Candidate, "id">): Promise<Candidate> {
    const { rows } = await this.pool.query(
      `
      INSERT INTO candidates (name, stage, application_date, overall_score, is_referred, assessment_status)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING id, name, stage, application_date, overall_score, is_referred, assessment_status
      `,
      [
        input.name,
        input.stage,
        input.applicationDate,
        input.overallScore,
        input.isReferred,
        input.assessmentStatus,
      ]
    );
    return this.mapRow(rows[0]);
  }

  async update(id: string, patch: Partial<Omit<Candidate, "id">>): Promise<Candidate | null> {
    const keys = Object.keys(patch);
    if (keys.length === 0) return this.get(id);

    const columnMap: Record<string, string> = {
      name: "name",
      stage: "stage",
      applicationDate: "application_date",
      overallScore: "overall_score",
      isReferred: "is_referred",
      assessmentStatus: "assessment_status",
    };

    const sets: string[] = [];
    const values: any[] = [];
    for (const key of keys) {
      const col = columnMap[key];
      if (!col) continue;
      values.push((patch as any)[key]);
      sets.push(`${col} = $${values.length}`);
    }

    values.push(id);

    const { rows } = await this.pool.query(
      `
      UPDATE candidates
      SET ${sets.join(", ")}, updated_at = now()
      WHERE id = $${values.length}
      RETURNING id, name, stage, application_date, overall_score, is_referred, assessment_status
      `,
      values
    );

    return rows[0] ? this.mapRow(rows[0]) : null;
  }

  async updateStage(id: string, stage: Stage): Promise<Candidate | null> {
    const { rows } = await this.pool.query(
      `
      UPDATE candidates
      SET stage = $1, updated_at = now()
      WHERE id = $2
      RETURNING id, name, stage, application_date, overall_score, is_referred, assessment_status
      `,
      [stage, id]
    );

    return rows[0] ? this.mapRow(rows[0]) : null;
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM candidates WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }
}

export async function buildCandidateStore(pool: Pool | null): Promise<CandidateStore> {
  const forceMemory = String(process.env.FORCE_MEMORY ?? "").toLowerCase() === "true";
  if (!pool || forceMemory) {
    return new MemoryCandidateStore();
  }

  try {
    await pool.query("SELECT 1");
    return new PostgresCandidateStore(pool);
  } catch {
    return new MemoryCandidateStore();
  }
}
