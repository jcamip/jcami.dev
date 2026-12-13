"use client";

import { useScrollReveal } from "@/lib/useScrollReveal";
import RevealText from "./RevealText";

type ScrollRevealTextProps = {
  as?: "h1" | "h2" | "h3" | "p";
  text: string;
  className?: string;
};

// A single heading or paragraph with the scroll-driven character reveal —
// for server-rendered pages that only need to animate one block of text.
export default function ScrollRevealText({ as: Tag = "p", text, className }: ScrollRevealTextProps) {
  const revealRef = useScrollReveal<HTMLElement>();

  return (
    <Tag ref={revealRef} className={className}>
      <RevealText text={text} />
    </Tag>
  );
}
