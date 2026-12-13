// Single source of truth for the home page "Selected Projects" wall
// (src/components/ProjectWall.tsx), the home page's JSON-LD (src/lib/seo.ts)
// and /llms.txt. Projects render in array order — add, remove or reorder
// entries here; no component changes needed.
//
// Media lives in public/projects/<id>/ — see the README section
// "Project Wall media" for how covers and previews are captured:
//   cover.webp    1920×1200 (1.6:1, the wall's media ratio) screenshot
//   preview.mp4   1280×800 H.264, 30fps, muted, ~10s seamless loop
//   preview.webm  same clip as VP9 (optional, smaller — preferred when present)
export type ProjectLayoutVariant = "default" | "wide";

export type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  /** Opens in a new tab. Omit to render the card without a link. */
  websiteUrl?: string;
  coverImage: string;
  previewVideo: string;
  webmSource?: string;
  /** Served below 768px instead of coverImage, when a different crop is needed. */
  mobileCoverImage?: string;
  /** Served below 768px instead of previewVideo/webmSource. */
  mobilePreviewVideo?: string;
  imageAlt: string;
  /** "wide" spans the full row of the grid. */
  layoutVariant?: ProjectLayoutVariant;
};

export const PROJECTS: Project[] = [
  {
    id: "palcana",
    title: "PALCANA",
    category: "Corporate Website",
    description:
      "A modern corporate website built with Next.js and TypeScript, featuring GSAP-powered animations, smooth transitions, and interactive elements that bring the brand’s digital identity to life.",
    websiteUrl: "https://www.palcana.com/",
    coverImage: "/projects/palcana/cover.webp",
    previewVideo: "/projects/palcana/preview.mp4",
    webmSource: "/projects/palcana/preview.webm",
    imageAlt: "PALCANA website homepage with the oversized PALCANA wordmark and the headline “Different ideas. One vision.”",
  },
  {
    id: "1bfs",
    title: "1 Billion Followers Summit",
    category: "Event & Digital Platform",
    description:
      "A large-scale event platform built with Next.js, featuring server-side rendering, interactive event schedules, ticket purchasing, a custom CMS, and an authenticated user portal where attendees can access and manage their purchases.",
    websiteUrl: "https://1bfs-2025.vercel.app/",
    coverImage: "/projects/1bfs/cover.webp",
    previewVideo: "/projects/1bfs/preview.mp4",
    webmSource: "/projects/1bfs/preview.webm",
    imageAlt: "1 Billion Followers Summit 2025 website homepage inviting visitors to join the largest content creator expo, 11–13 January 2025 at Emirates Towers, Museum of the Future and DIFC in Dubai",
  },
  {
    id: "secsolar",
    title: "SEC Solar",
    category: "Corporate Website",
    description:
      "A responsive corporate website featuring scroll-driven animations, seamless transitions, and interactive components designed to communicate solar energy solutions through an engaging digital experience.",
    websiteUrl: "https://www.secsolar.ae/",
    coverImage: "/projects/secsolar/cover.webp",
    previewVideo: "/projects/secsolar/preview.mp4",
    webmSource: "/projects/secsolar/preview.webm",
    imageAlt: "SEC Solar website homepage with the headline “Harvest Clean Energy. Help protect the environment.” over an illustrated solar-powered city",
  },
  {
    id: "aysha",
    title: "Aysha",
    category: "Real Estate & CMS Platform",
    description:
      "A real estate website featuring smooth scroll-based animations, interactive property showcases, and a headless Strapi CMS that allows the client to independently manage and update website content without technical assistance.",
    websiteUrl: "https://aysha-personal-website.vercel.app/",
    coverImage: "/projects/aysha/cover.webp",
    previewVideo: "/projects/aysha/preview.mp4",
    webmSource: "/projects/aysha/preview.webm",
    imageAlt: "Aysha’s website homepage with the oversized AYSHA wordmark over the Dubai skyline at dusk, introducing an independent real estate agent who helps people buy, sell and rent property in Dubai",
  },
];
