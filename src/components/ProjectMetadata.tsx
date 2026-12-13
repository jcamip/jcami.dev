import styles from "./ProjectWall.module.css";

type ProjectMetadataProps = {
  title: string;
  category: string;
  description: string;
  hasLink: boolean;
};

// Title row (title left, "Visit Website" right — as on the reference wall),
// then the category and the description.
export default function ProjectMetadata({ title, category, description, hasLink }: ProjectMetadataProps) {
  return (
    <div className={styles.meta}>
      <div className={styles.row}>
        <h3 className={styles.title}>{title}</h3>
        {hasLink ? (
          <span className={styles.visit}>
            <svg
              className={styles.visitArrow}
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              aria-hidden="true"
            >
              <path d="M2 8L8 2M8 2H3M8 2V7" stroke="currentColor" strokeWidth="1.25" />
            </svg>
            Visit Website
            <span className="visuallyHidden"> (opens in a new tab)</span>
          </span>
        ) : null}
      </div>
      <p className={styles.category}>{category}</p>
      <p className={styles.description}>{description}</p>
    </div>
  );
}
