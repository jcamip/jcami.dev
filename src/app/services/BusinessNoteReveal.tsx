"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type BusinessNoteRevealProps = {
    className: string;
    labelledBy: string;
    children: ReactNode;
};

export default function BusinessNoteReveal({ className, labelledBy, children }: BusinessNoteRevealProps) {
    const sectionRef = useRef<HTMLElement | null>(null);
    const [state, setState] = useState<"static" | "pending" | "visible">("static");

    useEffect(() => {
        const node = sectionRef.current;
        if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setState("visible");
                observer.disconnect();
            },
            { threshold: 0.25 }
        );

        setState("pending");
        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    return (
        <section ref={sectionRef} className={className} aria-labelledby={labelledBy} data-reveal={state}>
            {children}
        </section>
    );
}
