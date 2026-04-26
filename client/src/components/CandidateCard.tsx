import { useDraggable } from "@dnd-kit/core";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Candidate, Stage } from "../api";
import { STAGE_ORDER, STAGE_LABEL } from "../stages";
import styles from "./CandidateCard.module.css";

type DragData = { candidateId: string };

function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join("") || "?";
}

export function CandidateCard(props: {
  candidate: Candidate;
  onOpen: () => void;
  onMove: (stage: Stage) => void;
}) {
  const { candidate, onOpen, onMove } = props;

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node | null;
      if (!target) return;
      if (menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false);
    }
    if (!menuOpen) return;
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  const stageOptions = useMemo(
    () => STAGE_ORDER.filter((s) => s !== candidate.stage),
    [candidate.stage]
  );

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({
    id: candidate.id,
    data: { candidateId: candidate.id } satisfies DragData,
  });

  const style: React.CSSProperties | undefined = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      className={styles.card}
      style={style}
      data-dragging={isDragging ? "true" : "false"}
    >
      <button type="button" className={styles.main} onClick={onOpen}>
        <div className={styles.rowTop}>
          <div className={styles.avatar} aria-hidden="true">
            {initials(candidate.name)}
          </div>
          <div className={styles.nameWrap}>
            <div className={styles.name}>{candidate.name}</div>
            <div className={styles.meta}>Applied at {candidate.applicationDate}</div>
          </div>
        </div>

        <div className={styles.badges}>
          <span className={styles.badgeScore}>★ {candidate.overallScore} Overall</span>
          {candidate.isReferred && <span className={styles.badgeMuted}>Referred</span>}
        </div>
      </button>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.addAssessmentLink}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
        >
          + Add Assessment
        </button>

        <div className={styles.menu} ref={menuRef}>
          <button
            type="button"
            className={styles.kebab}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Candidate actions"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
          >
            ⋯
          </button>

          {menuOpen && (
            <div
              className={styles.menuPopup}
              role="menu"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.menuTitle}>Move to</div>
              {stageOptions.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="menuitem"
                  className={styles.menuItem}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    setMenuOpen(false);
                    onMove(s);
                  }}
                >
                  {STAGE_LABEL[s]}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          ref={setActivatorNodeRef}
          type="button"
          className={styles.dragHandle}
          aria-label="Drag"
          {...attributes}
          {...listeners}
        />
      </div>
    </div>
  );
}
