import { useMemo, useState } from "react";
import type { Candidate, CreateCandidateInput, Stage } from "../api";
import { STAGE_ORDER, STAGE_LABEL } from "../stages";
import styles from "./CandidateDrawer.module.css";

type ViewProps = {
  mode?: "view";
  candidate: Candidate;
  onClose: () => void;
  onMove: (stage: Stage) => void;
};

type CreateProps = {
  mode: "create";
  defaultStage?: Stage;
  onClose: () => void;
  onCreate: (input: CreateCandidateInput) => void | Promise<void>;
};

function CreateCandidateDrawer(props: Omit<CreateProps, "mode">) {
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [name, setName] = useState("");
  const [stage, setStage] = useState<Stage>(props.defaultStage ?? "APPLYING");
  const [applicationDate, setApplicationDate] = useState(today);
  const [overallScore, setOverallScore] = useState("0");
  const [isReferred, setIsReferred] = useState(false);
  const [assessmentStatus, setAssessmentStatus] = useState<Candidate["assessmentStatus"]>(
    "NONE"
  );

  const scoreNumber = Number(overallScore);
  const canSubmit =
    name.trim().length > 0 &&
    /^\d{4}-\d{2}-\d{2}$/.test(applicationDate) &&
    Number.isFinite(scoreNumber) &&
    scoreNumber >= 0 &&
    scoreNumber <= 5;

  return (
    <aside className={styles.drawer} aria-label="Add candidate">
      <div className={styles.header}>
        <div className={styles.title}>Add Candidate</div>
        <button type="button" className={styles.close} onClick={props.onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.row}>
          <div className={styles.label}>Name</div>
          <input
            className={styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Candidate name"
            autoFocus
          />
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Stage</div>
          <select
            className={styles.select}
            value={stage}
            onChange={(e) => setStage(e.target.value as Stage)}
          >
            {STAGE_ORDER.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABEL[s]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Application Date</div>
          <input
            className={styles.input}
            type="date"
            value={applicationDate}
            onChange={(e) => setApplicationDate(e.target.value)}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Overall Score</div>
          <input
            className={styles.input}
            type="number"
            inputMode="decimal"
            min={0}
            max={5}
            step={0.5}
            value={overallScore}
            onChange={(e) => setOverallScore(e.target.value)}
            placeholder="0"
          />
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Referral</div>
          <label className={styles.checkWrap}>
            <input
              type="checkbox"
              checked={isReferred}
              onChange={(e) => setIsReferred(e.target.checked)}
            />
            <span className={styles.value}>{isReferred ? "Referred" : "Not referred"}</span>
          </label>
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Assessment</div>
          <select
            className={styles.select}
            value={assessmentStatus}
            onChange={(e) => setAssessmentStatus(e.target.value as Candidate["assessmentStatus"])}
          >
            <option value="NONE">None</option>
            <option value="PENDING">Pending</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.secondary} onClick={props.onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={styles.primary}
            disabled={!canSubmit}
            onClick={async () => {
              if (!canSubmit) return;
              await props.onCreate({
                name: name.trim(),
                stage,
                applicationDate,
                overallScore: scoreNumber,
                isReferred,
                assessmentStatus,
              });
              props.onClose();
            }}
          >
            Create
          </button>
        </div>
      </div>
    </aside>
  );
}

function ViewCandidateDrawer(props: ViewProps) {
  const { candidate, onClose, onMove } = props;

  return (
    <aside className={styles.drawer} aria-label="Candidate details">
      <div className={styles.header}>
        <div className={styles.title}>{candidate.name}</div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.row}>
          <div className={styles.label}>Stage</div>
          <select
            className={styles.select}
            value={candidate.stage}
            onChange={(e) => onMove(e.target.value as Stage)}
          >
            {STAGE_ORDER.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABEL[s]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Application Date</div>
          <div className={styles.value}>{candidate.applicationDate}</div>
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Overall Score</div>
          <div className={styles.value}>{candidate.overallScore}</div>
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Referral</div>
          <div className={styles.value}>{candidate.isReferred ? "Referred" : "Not referred"}</div>
        </div>

        <div className={styles.row}>
          <div className={styles.label}>Assessment</div>
          <div className={styles.value}>{candidate.assessmentStatus}</div>
        </div>
      </div>
    </aside>
  );
}

export function CandidateDrawer(props: ViewProps | CreateProps) {
  if (props.mode === "create") {
    return (
      <CreateCandidateDrawer
        defaultStage={props.defaultStage}
        onClose={props.onClose}
        onCreate={props.onCreate}
      />
    );
  }

  return <ViewCandidateDrawer {...props} />;
}
