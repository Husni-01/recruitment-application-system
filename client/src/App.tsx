import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type { Candidate, Stage } from "./api";
import { createCandidate, listCandidates, updateCandidateStage, type CreateCandidateInput } from "./api";
import { demoCandidates } from "./demoData";
import { STAGE_ORDER } from "./stages";
import { CandidateDrawer } from "./components/CandidateDrawer";
import { RightRail } from "./components/RightRail";
import { Sidebar } from "./components/Sidebar";
import { StageColumn } from "./components/StageColumn";
import styles from "./App.module.css";

type DragData = { candidateId: string };

function groupByStage(items: Candidate[]) {
  const map = new Map<Stage, Candidate[]>();
  for (const s of STAGE_ORDER) map.set(s, []);
  for (const c of items) map.get(c.stage)!.push(c);
  return map;
}

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [scoreMin, setScoreMin] = useState<string>("");
  const [scoreMax, setScoreMax] = useState<string>("");
  const [assessment, setAssessment] = useState<"" | Candidate["assessmentStatus"]>("");
  const [referred, setReferred] = useState<"" | "yes" | "no">("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  useEffect(() => {
    listCandidates()
      .then((items) => {
        setCandidates(items);
        setUsingDemoData(false);
      })
      .catch(() => {
        setCandidates(demoCandidates);
        setUsingDemoData(true);
      });
  }, []);

  const selected = useMemo(
    () => candidates.find((c) => c.id === selectedId) ?? null,
    [candidates, selectedId]
  );

  const visibleCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = scoreMin.trim() === "" ? null : Number(scoreMin);
    const max = scoreMax.trim() === "" ? null : Number(scoreMax);

    return candidates.filter((c) => {
      if (q && !c.name.toLowerCase().includes(q)) return false;
      if (dateFrom && c.applicationDate < dateFrom) return false;
      if (dateTo && c.applicationDate > dateTo) return false;
      if (min !== null && !Number.isNaN(min) && c.overallScore < min) return false;
      if (max !== null && !Number.isNaN(max) && c.overallScore > max) return false;
      if (assessment && c.assessmentStatus !== assessment) return false;
      if (referred === "yes" && !c.isReferred) return false;
      if (referred === "no" && c.isReferred) return false;
      return true;
    });
  }, [
    assessment,
    candidates,
    dateFrom,
    dateTo,
    query,
    referred,
    scoreMax,
    scoreMin,
  ]);

  const filteredByStage = useMemo(
    () => groupByStage(visibleCandidates),
    [visibleCandidates]
  );

  function resetAdvancedFilters() {
    setDateFrom("");
    setDateTo("");
    setScoreMin("");
    setScoreMax("");
    setAssessment("");
    setReferred("");
  }

  async function moveCandidate(id: string, stage: Stage) {
    setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, stage } : c)));
    try {
      if (!usingDemoData) {
        const updated = await updateCandidateStage(id, stage);
        setCandidates((prev) => prev.map((c) => (c.id === id ? updated : c)));
      }
    } catch {
      const fresh = await listCandidates();
      setCandidates(fresh);
      setUsingDemoData(false);
    }
  }

  async function addCandidate(input: CreateCandidateInput) {
    const local: Candidate = {
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      ...input,
    };

    // Optimistic insert for snappy UI.
    setCandidates((prev) => [local, ...prev]);

    try {
      if (!usingDemoData) {
        const created = await createCandidate(input);
        setCandidates((prev) => prev.map((c) => (c.id === local.id ? created : c)));
      }
    } catch {
      // If API fails, stick with the optimistic local candidate and mark as demo.
      setUsingDemoData(true);
    }
  }

  function onDragEnd(e: DragEndEvent) {
    const data = e.active.data.current as DragData | undefined;
    const overStage = e.over?.id as Stage | undefined;
    if (!data || !overStage) return;
    moveCandidate(data.candidateId, overStage);
  }

  return (
    <div className={styles.shell}>
      <div className={styles.topNav}>
        <div className={styles.brand}>
          <span className={styles.brandLogo}>tiimi</span>
          <span className={styles.brandText}>Recruitment</span>
        </div>

        <nav className={styles.topLinks} aria-label="Top navigation">
          <button type="button" className={styles.topLink}>
            Jobs <span className={styles.topBadge}>8</span>
          </button>
          <button type="button" className={styles.topLinkActive}>
            Candidate <span className={styles.topBadgeOrange}>551</span>
          </button>
          <button type="button" className={styles.topLink}>
            Career Site
          </button>
        </nav>

        <div className={styles.navRight}>
          <button type="button" className={styles.plusBtn} aria-label="Add">
            +
          </button>
          <button type="button" className={styles.iconBtn} aria-label="Search">
            <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
              <circle cx="11" cy="11" r="6" />
              <path d="M16 16L21 21" />
            </svg>
          </button>
          <button type="button" className={styles.iconBtn} aria-label="Notifications">
            <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
              <path d="M12 4a4 4 0 0 0-4 4v2.5c0 1.2-.4 2.3-1.2 3.2L5.8 15h12.4l-1-1.3a4.9 4.9 0 0 1-1.2-3.2V8a4 4 0 0 0-4-4Z" />
              <path d="M10 18a2 2 0 0 0 4 0" />
            </svg>
          </button>
          <button type="button" className={styles.avatarBtn} aria-label="Profile">
            <span className={styles.avatarCircle} aria-hidden="true">
              BF
            </span>
          </button>
        </div>
      </div>

      <Sidebar />

      <RightRail />

      <div className={styles.content}>
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <div className={styles.titleLeft}>
              <div className={styles.backRow}>
                <button type="button" className={styles.circleBtn} aria-label="Back">
                  ←
                </button>
              </div>

              <div className={styles.titleWithCaret}>
                <h1 className={styles.title}>Research and Development Officer</h1>
                <button type="button" className={styles.titleCaretBtn} aria-label="Open job actions">
                  ▾
                </button>
              </div>
              <div className={styles.jobNav} aria-label="Job navigation">
                <button type="button" className={styles.jobNavBtn} aria-label="Previous">
                  ‹
                </button>
                <button type="button" className={styles.jobNavBtn} aria-label="Next">
                  ›
                </button>
                <span className={styles.jobCount}>1 of 8</span>
              </div>
              <div className={styles.subtitleRow}>
                <span className={styles.pillGreen}>Open</span>
                <span className={styles.metaTag}>Researcher</span>
                <span className={styles.dot}>•</span>
                <span className={styles.metaTag}>Onsite</span>
                <span className={styles.dot}>•</span>
                <span className={styles.subtle}>Created by</span>
                <span className={styles.createdBy}>
                  <span className={styles.createdAvatar} aria-hidden="true">
                    BF
                  </span>
                  Bagus Fikri
                </span>
              </div>
            </div>

            <div className={styles.headerActions}>
              <button type="button" className={styles.meatballBtn} aria-label="More actions">
                ⋯
              </button>
              <button type="button" className={styles.primaryBtn}>
                <span className={styles.primaryIcon} aria-hidden="true">
                  ↗
                </span>
                Share &amp; Promote
              </button>
            </div>
          </div>

          <div className={styles.tabs} role="tablist" aria-label="Job tabs">
            <button type="button" className={styles.tabActive} role="tab" aria-selected="true">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <circle cx="12" cy="8" r="3" />
                  <path d="M6 18c1.4-2.7 3.4-4 6-4s4.6 1.3 6 4" />
                </svg>
              </span>
              Candidates
            </button>
            <button type="button" className={styles.tab} role="tab" aria-selected="false">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <rect x="5" y="8" width="14" height="10" rx="2" />
                  <path d="M9 8V6h6v2" />
                </svg>
              </span>
              Job Info
            </button>
            <button type="button" className={styles.tab} role="tab" aria-selected="false">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <rect x="4" y="6" width="16" height="14" rx="2" />
                  <path d="M4 10h16" />
                  <path d="M8 4v4" />
                  <path d="M16 4v4" />
                </svg>
              </span>
              Calendar
            </button>
            <button type="button" className={styles.tab} role="tab" aria-selected="false">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <path d="m12 5 2 4 4 .6-3 3 .7 4.4-3.7-2-3.7 2 .7-4.4-3-3 4-.6Z" />
                </svg>
              </span>
              Score Card
            </button>
            <button type="button" className={styles.tab} role="tab" aria-selected="false">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <path d="M19 9A7 7 0 1 0 20 12" />
                  <path d="M20 5v5h-5" />
                </svg>
              </span>
              Activity
            </button>
            <button type="button" className={styles.tab} role="tab" aria-selected="false">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <rect x="7" y="4" width="10" height="14" rx="2" />
                  <path d="M9 8h6" />
                  <path d="M9 11h6" />
                </svg>
              </span>
              Application Form
            </button>
            <button type="button" className={styles.tab} role="tab" aria-selected="false">
              <span className={styles.tabIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" className={styles.tabIconSvg}>
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4.8a7 7 0 0 0-1.7-1l-.3-2.5h-4l-.3 2.5a7 7 0 0 0-1.7 1L5 6.1l-2 3.4L5 11a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-.8a7 7 0 0 0 1.7 1l.3 2.5h4l.3-2.5a7 7 0 0 0 1.7-1l2.4.8 2-3.4-2-1.5c.1-.3.1-.7.1-1Z" />
                </svg>
              </span>
              Automation <span className={styles.tabBadge}>5</span>
            </button>
          </div>

          <div className={styles.filterWrap}>
            <div className={styles.filterRow}>
              <input
                className={styles.search}
                placeholder="Search"
                aria-label="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                type="button"
                className={`${styles.pill} ${styles.pillBtn}`}
                aria-expanded={advancedOpen}
                aria-controls="advanced-filter-panel"
                onClick={() => setAdvancedOpen((v) => !v)}
              >
                Date Range <span className={styles.caret} aria-hidden="true">▾</span>
              </button>
              <button
                type="button"
                className={`${styles.pill} ${styles.pillBtn}`}
                aria-expanded={advancedOpen}
                aria-controls="advanced-filter-panel"
                onClick={() => setAdvancedOpen((v) => !v)}
              >
                Score Range <span className={styles.caret} aria-hidden="true">▾</span>
              </button>
              <button
                type="button"
                className={`${styles.pill} ${styles.pillBtn} ${advancedOpen ? styles.pillActive : ""}`}
                aria-expanded={advancedOpen}
                aria-controls="advanced-filter-panel"
                onClick={() => setAdvancedOpen((v) => !v)}
              >
                Advanced Filter <span className={styles.caret} aria-hidden="true">▾</span>
              </button>

              <button type="button" className={styles.referBtn}>
                ↪ Refer People
              </button>
              <button type="button" className={styles.settingsBtn} aria-label="Settings">
                ⚙
              </button>

              <button type="button" className={`${styles.pill} ${styles.pillBtn}`}>
                ▦ Kanban <span className={styles.caret} aria-hidden="true">▾</span>
              </button>
            </div>

            {advancedOpen && (
              <div className={styles.advancedPanel} id="advanced-filter-panel" role="region" aria-label="Advanced filter">
                <div className={styles.advancedGrid}>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>From</span>
                    <input
                      className={styles.fieldInput}
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>To</span>
                    <input
                      className={styles.fieldInput}
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Min Score</span>
                    <input
                      className={styles.fieldInput}
                      type="number"
                      inputMode="numeric"
                      value={scoreMin}
                      onChange={(e) => setScoreMin(e.target.value)}
                      placeholder="0"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Max Score</span>
                    <input
                      className={styles.fieldInput}
                      type="number"
                      inputMode="numeric"
                      value={scoreMax}
                      onChange={(e) => setScoreMax(e.target.value)}
                      placeholder="5"
                    />
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Assessment</span>
                    <select
                      className={styles.fieldInput}
                      value={assessment}
                      onChange={(e) => setAssessment(e.target.value as typeof assessment)}
                    >
                      <option value="">Any</option>
                      <option value="NONE">None</option>
                      <option value="PENDING">Pending</option>
                      <option value="DONE">Done</option>
                    </select>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Referred</span>
                    <select
                      className={styles.fieldInput}
                      value={referred}
                      onChange={(e) => setReferred(e.target.value as typeof referred)}
                    >
                      <option value="">Any</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                </div>

                <div className={styles.advancedActions}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      resetAdvancedFilters();
                    }}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => setAdvancedOpen(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>

          {usingDemoData && (
            <div className={styles.banner}>API not reachable — showing demo data.</div>
          )}
        </header>

        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <main className={styles.board}>
            {STAGE_ORDER.map((stage) => (
              <StageColumn
                key={stage}
                stage={stage}
                candidates={filteredByStage.get(stage) ?? []}
                onOpenCandidate={(id) => {
                  setCreateOpen(false);
                  setSelectedId(id);
                }}
                onMoveCandidate={(id, next) => moveCandidate(id, next)}
              />
            ))}
          </main>
        </DndContext>

        {selected && (
          <CandidateDrawer
            candidate={selected}
            onClose={() => setSelectedId(null)}
            onMove={(next) => moveCandidate(selected.id, next)}
          />
        )}

        {createOpen && (
          <CandidateDrawer
            mode="create"
            onClose={() => setCreateOpen(false)}
            onCreate={addCandidate}
          />
        )}
      </div>
    </div>
  );
}
