import styles from "./Sidebar.module.css";

export function Sidebar() {
  return (
    <aside className={styles.sidebar} aria-label="Sidebar">
      <div className={styles.logo}>ti</div>
      <nav className={styles.nav}>
        <button type="button" className={`${styles.navBtn} ${styles.homeBtn}`} aria-label="Alerts">
          <span className={styles.iconGlyph}>◌</span>
        </button>
        <button
          type="button"
          className={`${styles.navBtn} ${styles.navBtnActive} ${styles.recruitBtn}`}
          aria-label="Recruitment"
        >
          <span className={styles.iconGlyph}>▦</span>
        </button>
        <button type="button" className={`${styles.navBtn} ${styles.peopleBtn}`} aria-label="People">
          <span className={styles.iconGlyph}>◉</span>
        </button>
      </nav>
      <div className={styles.bottom}>
        <button type="button" className={styles.helpBtn} aria-label="Settings">
          ⚙
        </button>
      </div>
    </aside>
  );
}
