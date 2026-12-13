"use client";

import type { Project } from "@/data/projects";
import { useHoverVideoPreview } from "@/lib/useHoverVideoPreview";
import ProjectMetadata from "./ProjectMetadata";
import ProjectPreview from "./ProjectPreview";
import styles from "./ProjectWall.module.css";

type ProjectCardProps = {
  project: Project;
};

// One project on the wall. Like the reference, the whole card (media + text)
// is a single link to the live site; without a websiteUrl it renders as a
// plain block with the same layout and the same hover preview.
export default function ProjectCard({ project }: ProjectCardProps) {
  const { triggerRef, videoRef } = useHoverVideoPreview({
    mp4: project.previewVideo,
    webm: project.webmSource,
    mobileMp4: project.mobilePreviewVideo,
  });

  const content = (
    <>
      <ProjectPreview
        coverImage={project.coverImage}
        mobileCoverImage={project.mobileCoverImage}
        imageAlt={project.imageAlt}
        videoRef={videoRef}
      />
      <ProjectMetadata
        title={project.title}
        category={project.category}
        description={project.description}
        hasLink={Boolean(project.websiteUrl)}
      />
    </>
  );

  return project.websiteUrl ? (
    <a
      ref={triggerRef}
      className={styles.card}
      href={project.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  ) : (
    <div ref={triggerRef} className={styles.card}>
      {content}
    </div>
  );
}
