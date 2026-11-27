"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import styles from "./services.module.css";

const SERVICES = [
    {
        title: "Brand Strategy",
        description:
            "Clarify what your brand stands for, who it serves, and why it matters—then turn that strategy into messaging and an identity people remember.",
        deliverables: [
            "Positioning & differentiation",
            "Audience & value proposition",
            "Messaging framework",
            "Visual identity direction",
        ],
    },
    {
        title: "Product Design",
        description:
            "Turn user needs and business goals into intuitive digital experiences—from early concepts and prototypes to polished, scalable interfaces.",
        deliverables: [
            "Product discovery & research",
            "User journeys & flows",
            "Wireframes & prototypes",
            "UI & design systems",
        ],
    },
    {
        title: "Technical Strategy & Architecture",
        description:
            "Reduce risk before development with a clear technical direction, practical system architecture, and a roadmap aligned with your product goals.",
        deliverables: [
            "Technical discovery & scoping",
            "System architecture",
            "Technology selection",
            "Delivery roadmap",
        ],
    },
    {
        title: "Web Development",
        description:
            "Build and launch fast, accessible digital products—from high-performing websites to secure SaaS platforms, dashboards, and customer portals.",
        deliverables: [
            "Responsive websites",
            "SaaS applications & dashboards",
            "CMS, APIs & integrations",
            "Authentication & subscriptions",
        ],
    },
    {
        title: "Growth & Expansion Consulting",
        description:
            "Turn customer and performance insights into a focused strategy for increasing conversion, entering new markets, and scaling sustainable growth.",
        deliverables: [
            "Growth opportunity analysis",
            "Conversion optimization",
            "Market expansion strategy",
            "Prioritized scaling roadmap",
        ],
    },
];

const INTRO_TITLE = "Services";
const INTRO_TEXT =
    "I bring design, technology, and strategy together to create exceptional digital experiences. From brand identity and digital design to web development and e-commerce, my approach is rooted in simplicity, functionality, and attention to detail. Whether it’s a focused project or a complete digital solution, I adapt to your needs and build with purpose, quality, and long-term sustainability in mind.";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function RevealText({ text }: { text: string }) {
    return (
        <>
            <span className={styles.srOnly}>{text}</span>
            <span aria-hidden="true">
                {text.split(" ").map((word, wordIndex) => (
                    <Fragment key={wordIndex}>
                        {wordIndex > 0 && " "}
                        <span className={styles.revealWord}>
                            {Array.from(word).map((char, charIndex) => (
                                <span key={charIndex} className={styles.revealChar} data-reveal-char>
                                    {char}
                                </span>
                            ))}
                        </span>
                    </Fragment>
                ))}
            </span>
        </>
    );
}

export default function ServicesOffer() {
    const [activeIndex, setActiveIndex] = useState(0);
    const introRef = useRef<HTMLDivElement | null>(null);
    const itemsRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const intro = introRef.current;
        const items = itemsRef.current;
        if (!intro || !items) return;

        const chars = Array.from(intro.querySelectorAll<HTMLElement>("[data-reveal-char]"));
        const cards = Array.from(items.children) as HTMLElement[];
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const smoothing = 0.1;
        let frame = 0;
        let textCurrent = -1;
        let cardsCurrent: number[] = [];

        const ease = (from: number, to: number, snap: boolean) => {
            if (snap || Math.abs(to - from) < 0.001) return to;
            return from + (to - from) * smoothing;
        };

        const update = () => {
            frame = 0;
            const viewport = window.innerHeight;
            const snap = reducedMotion.matches || textCurrent < 0;

            const isSticky = getComputedStyle(intro).position === "sticky";
            const startLine = viewport * (isSticky ? 0.35 : 0.85);
            const distance = viewport * (isSticky ? 1.3 : 0.9);
            const introStart = intro.parentElement?.getBoundingClientRect().top ?? 0;
            const textTarget = reducedMotion.matches ? 1 : clamp((startLine - introStart) / distance);
            const cardsTarget = cards.map((card) =>
                reducedMotion.matches ? 1 : clamp((viewport - card.getBoundingClientRect().top) / (viewport * 0.7))
            );

            textCurrent = ease(textCurrent, textTarget, snap);
            cardsCurrent = cardsTarget.map((target, index) => ease(cardsCurrent[index] ?? target, target, snap));

            const spread = 40;
            const position = textCurrent * (chars.length + spread);
            chars.forEach((char, index) => {
                char.style.setProperty("--reveal", clamp((position - index) / spread).toFixed(3));
            });

            cards.forEach((card, index) => {
                const eased = 1 - Math.pow(1 - cardsCurrent[index], 3);
                card.style.setProperty("--card-shift", `${((1 - eased) * 40).toFixed(2)}%`);
            });

            const settled =
                textCurrent === textTarget && cardsCurrent.every((value, index) => value === cardsTarget[index]);
            if (!settled) frame = requestAnimationFrame(update);
        };

        const requestUpdate = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", requestUpdate, { passive: true });
        window.addEventListener("resize", requestUpdate);
        reducedMotion.addEventListener("change", requestUpdate);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", requestUpdate);
            window.removeEventListener("resize", requestUpdate);
            reducedMotion.removeEventListener("change", requestUpdate);
        };
    }, []);

    return (
        <section id="offer" className={`section ${styles.list}`}>
            <div className="container">
                <div className={styles.offerLayout}>
                    <div ref={introRef} className={styles.offerIntro}>
                        <span className="eyebrow">What I Offer</span>
                        <h2>
                            <RevealText text={INTRO_TITLE} />
                        </h2>
                        <p>
                            <RevealText text={INTRO_TEXT} />
                        </p>
                    </div>

                    <div ref={itemsRef} className={styles.serviceItems}>
                        {SERVICES.map((service, index) => {
                            const isActive = activeIndex === index;

                            return (
                                <article
                                    key={service.title}
                                    className={`${styles.serviceItem} ${isActive ? styles.active : ""}`.trim()}
                                    tabIndex={0}
                                    onClick={() => setActiveIndex(index)}
                                    onKeyDown={(event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            setActiveIndex(index);
                                        }
                                    }}
                                >
                                    <div className={styles.serviceItemHeader}>
                                        <span className={styles.serviceIndex}>{String(index + 1).padStart(2, "0")}</span>
                                        <h3 className={styles.serviceTitle}>{service.title}</h3>
                                    </div>

                                    <div className={styles.serviceItemBody}>
                                        <p>{service.description}</p>
                                        <ul className={styles.deliverables}>
                                            {service.deliverables.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
