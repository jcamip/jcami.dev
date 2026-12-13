import { getImageProps } from "next/image";
import type { Ref } from "react";
import styles from "./ProjectWall.module.css";

type ProjectPreviewProps = {
  coverImage: string;
  mobileCoverImage?: string;
  imageAlt: string;
  videoRef: Ref<HTMLVideoElement>;
};

// Covers are 1920×1200; the wall is 1 column on mobile, 2 from md, 3 from 1920px.
const COVER_WIDTH = 1920;
const COVER_HEIGHT = 1200;
const COVER_SIZES = "(min-width: 1920px) 33vw, (min-width: 768px) 50vw, 100vw";
const MOBILE_MEDIA = "(max-width: 767px)";

// Media frame for one card: the preview <video> sits underneath the cover
// image. It has no sources until useHoverVideoPreview arms it, so nothing is
// downloaded up front, and it stays hidden behind the cover until playback
// has painted a frame (see [data-playing] in ProjectWall.module.css).
export default function ProjectPreview({
  coverImage,
  mobileCoverImage,
  imageAlt,
  videoRef,
}: ProjectPreviewProps) {
  const common = { alt: imageAlt, sizes: COVER_SIZES, width: COVER_WIDTH, height: COVER_HEIGHT };
  const { props: coverProps } = getImageProps({ ...common, src: coverImage });
  const mobileSrcSet = mobileCoverImage
    ? getImageProps({ ...common, src: mobileCoverImage }).props.srcSet
    : undefined;

  return (
    <figure className={styles.media}>
      <video
        ref={videoRef}
        className={styles.video}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
        tabIndex={-1}
      />
      <picture className={styles.cover}>
        {mobileSrcSet ? <source media={MOBILE_MEDIA} srcSet={mobileSrcSet} sizes={COVER_SIZES} /> : null}
        <img
          {...coverProps}
          alt={imageAlt}
          className={styles.coverImage}
          loading="lazy"
          decoding="async"
        />
      </picture>
    </figure>
  );
}
