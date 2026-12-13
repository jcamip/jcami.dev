import { PROJECTS, type Project } from "@/data/projects";
import ProjectCard from "./ProjectCard";
import ProjectWallHeader from "./ProjectWallHeader";
import styles from "./ProjectWall.module.css";

type ProjectWallProps = {
  title?: string;
  intro?: string;
  projects?: Project[];
};

// "Selected Projects" wall directly below the home hero, modelled on the
// Project Wall from offthewall.studio: a centered heading over an even grid
// of 1.6:1 previews (1 column on mobile, 2 from md, 3 on 1920px+ screens),
// each card a single link with its title, a "Visit Website" label, category
// and description underneath. Content comes from src/data/projects.ts.
export default function ProjectWall({
  title = "Selected Projects",
  intro = "A selection of committed projects that I’ve had the opportunity to work on.",
  projects = PROJECTS,
}: ProjectWallProps) {
  return (
    <section id="projects" className={styles.wall} aria-labelledby="projects-title">
      <ProjectWallHeader title={title} intro={intro} />
      <ul className={styles.grid}>
        {projects.map((project) => (
          <li
            key={project.id}
            id={`project-${project.id}`}
            className={styles.item}
            data-layout={project.layoutVariant ?? "default"}
          >
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}
