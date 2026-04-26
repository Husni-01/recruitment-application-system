import { useDroppable } from "@dnd-kit/core";
import type { Candidate, Stage } from "../api";
import { STAGE_LABEL } from "../stages";
import { CandidateCard } from "./CandidateCard";
import styles from "./StageColumn.module.css";

export function StageColumn(props: {
  stage: Stage;
  candidates: Candidate[];
  onOpenCandidate: (id: string) => void;
  onMoveCandidate: (id: string, nextStage: Stage) => void;
}) {
  const { stage, candidates, onOpenCandidate, onMoveCandidate } = props;
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <section className={styles.column}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.stagePill} data-stage={stage}>
            {STAGE_LABEL[stage]}
          </span>
          <span className={styles.count}>{candidates.length}</span>
        </div>
        <button type="button" className={styles.detailBtn} aria-label="Detail">
          Detail ›
        </button>
      </div>

      <div ref={setNodeRef} className={styles.body} data-over={isOver ? "true" : "false"}>
        {candidates.map((c) => (
          <CandidateCard
            key={c.id}
            candidate={c}
            onOpen={() => onOpenCandidate(c.id)}
            onMove={(next) => onMoveCandidate(c.id, next)}
          />
        ))}

        {stage === "TEST" && (
          <button type="button" className={styles.addAssessment}>
            + Add Assessment
          </button>
        )}
      </div>
    </section>
  );
}
