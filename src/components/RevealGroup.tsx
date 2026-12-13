"use client";

import type { ReactNode } from "react";
import { useScrollReveal } from "@/lib/useScrollReveal";

type RevealGroupProps = {
  className?: string;
  trigger?: "scroll" | "view";
  children: ReactNode;
};

// Runs one character-reveal sweep across every RevealText inside it, in
// reading order — for server-rendered sections with more than one block.
export default function RevealGroup({ className, trigger, children }: RevealGroupProps) {
  const revealRef = useScrollReveal<HTMLDivElement>({ trigger });

  return (
    <div ref={revealRef} className={className}>
      {children}
    </div>
  );
}
