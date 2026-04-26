import styles from "./RightRail.module.css";

export function RightRail() {
  return (
    <aside className={styles.rail} aria-label="Right navigation">
      <div className={styles.head}>
        <button type="button" className={styles.add} aria-label="Apps menu">
          +
        </button>
      </div>

      <button type="button" className={`${styles.iconBtn} ${styles.iconBtnActive}`} aria-label="Google Drive integration">
        <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
          <path d="M8 5h8l3 5h-8Z" />
          <path d="M5 15l3-5 4 7-3 5Z" />
          <path d="M12 17h8l-3 5H9Z" />
        </svg>
      </button>
      <button type="button" className={styles.iconBtn} aria-label="Notion integration">
        <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="2" />
          <path d="M9 15V9l6 6V9" />
        </svg>
      </button>
      <button type="button" className={styles.iconBtn} aria-label="Slack integration">
        <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
          <path d="M9 4v6" />
          <path d="M15 14v6" />
          <path d="M4 9h6" />
          <path d="M14 15h6" />
          <path d="M7 14a2 2 0 1 1-2 2" />
          <path d="M17 10a2 2 0 1 1 2-2" />
        </svg>
      </button>
      <button type="button" className={styles.iconBtn} aria-label="Calendar integration">
        <svg viewBox="0 0 24 24" className={styles.iconSvg} aria-hidden="true">
          <rect x="4" y="6" width="16" height="14" rx="2" />
          <path d="M4 10h16" />
          <path d="M8 4v4" />
          <path d="M16 4v4" />
        </svg>
      </button>
    </aside>
  );
}
