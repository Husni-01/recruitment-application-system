import { Router } from "express";
import { createCandidateSchema, updateCandidateSchema, updateStageSchema } from "./validation.js";
import { STAGES } from "./types.js";
import type { CandidateStore } from "./store.js";

function asyncHandler(
  fn: (req: any, res: any) => Promise<any>
): (req: any, res: any, next: any) => void {
  return (req, res, next) => {
    Promise.resolve(fn(req, res)).catch(next);
  };
}

export function createRouter(store: CandidateStore) {
  const router = Router();

  router.get(
    "/candidates",
    asyncHandler(async (req, res) => {
      const stage = req.query.stage?.toString();

      if (stage && !STAGES.includes(stage as any)) {
        return res.status(400).json({ error: "Invalid stage" });
      }

      const items = await store.list({
        stage: stage as any,
        page: Number(req.query.page ?? 1),
        limit: Number(req.query.limit ?? 100),
        sort: req.query.sort?.toString(),
        order: String(req.query.order).toLowerCase() === "asc" ? "asc" : "desc",
      });

      res.json(items);
    })
  );

  router.get(
    "/candidates/:id",
    asyncHandler(async (req, res) => {
      const item = await store.get(req.params.id);
      if (!item) return res.status(404).json({ error: "Not found" });
      res.json(item);
    })
  );

  router.post(
    "/candidates",
    asyncHandler(async (req, res) => {
      const parsed = createCandidateSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json(parsed.error);
      const created = await store.create(parsed.data);
      res.status(201).json(created);
    })
  );

  router.patch(
    "/candidates/:id",
    asyncHandler(async (req, res) => {
      const parsed = updateCandidateSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json(parsed.error);
      const updated = await store.update(req.params.id, parsed.data);
      if (!updated) return res.status(404).json({ error: "Not found" });
      res.json(updated);
    })
  );

  router.patch(
    "/candidates/:id/stage",
    asyncHandler(async (req, res) => {
      const parsed = updateStageSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json(parsed.error);
      const updated = await store.updateStage(req.params.id, parsed.data.stage);
      if (!updated) return res.status(404).json({ error: "Not found" });
      res.json(updated);
    })
  );

  router.delete(
    "/candidates/:id",
    asyncHandler(async (req, res) => {
      const ok = await store.remove(req.params.id);
      if (!ok) return res.status(404).json({ error: "Not found" });
      res.status(204).send();
    })
  );

  router.get("/meta", (_req, res) => {
    res.json({ storage: store.mode });
  });

  return router;
}
