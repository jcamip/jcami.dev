"use client";

import { useScrollReveal } from "@/lib/useScrollReveal";
import RevealText from "./RevealText";
import styles from "./ProjectWall.module.css";

type ProjectWallHeaderProps = {
  title: string;
  intro: string;
};

// Heading + intro line, revealed character by character as the wall
// scrolls in, the same treatment as the Services page intro.
export default function ProjectWallHeader({ title, intro }: ProjectWallHeaderProps) {
  const revealRef = useScrollReveal<HTMLElement>();

  return (
    <header ref={revealRef} className={styles.header}>
      <h2 id="projects-title" className={styles.heading}>
        <RevealText text={title} />
      </h2>
      <p className={styles.intro}>
        <RevealText text={intro} />
      </p>
    </header>
  );
}
