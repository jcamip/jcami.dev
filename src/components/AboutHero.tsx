"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import RevealText, { getRevealChars } from "./RevealText";
import { SPLASH_DONE_EVENT, splashState } from "./Splashscreen";
import styles from "./AboutHero.module.css";

type Phase = "idle" | "appear" | "grow" | "split" | "revealed";


const INTRO_PAUSE_MS = 200;
const APPEAR_MS = 350;
const GROW_MS = 850;
const SPLIT_MS = 650;
const SPLASH_FALLBACK_MS = 4000;

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));


const BIO_SETTLE_PX = 250;

// How many of the last visible bio lines carry the red reveal fade.
const REVEAL_LINES = 2;

const bio = `Joane Camille has always moved between two worlds: one led by imagination, the other grounded in logic. Where they meet, scattered thoughts find structure, complex ideas become clear, and creativity takes tangible form.

A creative thinker by nature, Cami connects fragments, recognizes patterns, and shapes ideas as they unfold. She began coding at an early age and later studied Computer Engineering, building a strong foundation in systems and problem-solving. Front-end development became the meeting point between her technical and creative sides—where structure becomes visual, ideas become interactive, and technology feels more human.

Cami began her professional journey as a Software Engineer at Accenture. Since then, she has built software for the healthcare and events industries, progressing from Software Developer to her current role as a Senior Software Developer. Along the way, she discovered that being a creator and an operator were never opposing qualities. Technical discipline amplifies her creativity, providing the clarity and structure needed to turn ideas into reality.

Cami's work has also evolved into entrepreneurship through PALCANA, a UAE-registered company licensed for computer systems and software design. Through PALCANA, she brings her technical expertise and creative perspective into independent client engagements, developing purposeful digital solutions for businesses and brands.

That perspective also shapes the way Cami thinks about AI. For her, the challenge is no longer simply adding an AI feature or chatbox to a product, but understanding what an interface should feel like when AI becomes an active participant—taking action and making decisions on someone’s behalf. When that happens, clarity becomes the foundation of trust. Cami is drawn to creating experiences that make AI’s actions understandable, preserve human agency, and give users a clear path forward—especially where established patterns do not yet exist.

At the heart of Cami’s identity is ᜃᜋᜒ, the Baybayin rendering of Ka-mi. In this pre-colonial Philippine writing system, ᜃ represents ka, while ᜋᜒ represents mi. Together, they form Cami’s name and a personal emblem rooted in Filipino heritage.

More than a visual signature, ᜃᜋᜒ represents the creative identity Cami brings to everything she builds. It reflects her approach: understanding the structure behind an idea, then shaping it into something personal, relevant, and tangible. Just as Baybayin gives her name a visual form, code gives her imagination a way to become real.

Based in Dubai and working worldwide, Cami brings clarity to complexity and transforms ideas into experiences that feel thoughtful, purposeful, and distinctly human.
`;

const BIO_PARAGRAPHS = bio.trim().split(/\n{2,}/);

const PALCANA_URL = "https://palcana.com";

function renderBioParagraph(paragraph: string, reveal: boolean) {
  const renderText = (text: string) => (reveal ? <RevealText text={text} /> : text);
  const [before, ...rest] = paragraph.split("PALCANA");
  if (rest.length === 0) return renderText(paragraph);
  return (
    <>
      {renderText(before)}
      <a
        href={PALCANA_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.bioLink}
      >
        {renderText("PALCANA")}
      </a>
      {renderText(rest.join("PALCANA"))}
    </>
  );
}


export default function AboutHero() {
  const [phase, setPhase] = useState<Phase>("idle");
  const aliveRef = useRef(true);
  const pinWrapRef = useRef<HTMLDivElement>(null);
  const bioViewportRef = useRef<HTMLDivElement>(null);
  const bioInnerRef = useRef<HTMLDivElement>(null);
  const [scrollRange, setScrollRange] = useState(0);
  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);


  useEffect(() => {
    const wrap = pinWrapRef.current;
    if (wrap) wrap.setAttribute("data-js-ready", "true");

    const measure = () => {
      const viewport = bioViewportRef.current;
      const inner = bioInnerRef.current;
      if (!viewport || !inner) return;
      setScrollRange(Math.max(0, inner.scrollHeight - viewport.clientHeight));
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);


  useEffect(() => {
    const inner = bioInnerRef.current;
    const wrap = pinWrapRef.current;
    if (!inner || !wrap) return;

    if (scrollRange <= 0) {
      inner.style.transform = "";
      return;
    }

    const computeTarget = () => {
      const wrapTop = wrap.getBoundingClientRect().top + window.scrollY;
      return Math.min(scrollRange, Math.max(0, window.scrollY - wrapTop));
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      let ticking = false;
      const apply = () => {
        ticking = false;
        inner.style.transform = `translateY(-${computeTarget()}px)`;
      };
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(apply);
      };
      apply();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
    }

    let raf = 0;
    let current = computeTarget();
    inner.style.transform = `translateY(-${current}px)`;
    const tick = () => {
      const target = computeTarget();
      current += (target - current) * 0.15;
      // Snaps once close enough, so it actually settles instead of
      // approaching the target forever in ever-smaller fractions.
      if (Math.abs(target - current) < 0.5) current = target;
      inner.style.transform = `translateY(-${current}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollRange]);

  useEffect(() => {
    const inner = bioInnerRef.current;
    if (!inner) return;
    const chars = getRevealChars(inner);
    if (!chars.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      chars.forEach((char) => char.style.setProperty("--reveal", "1"));
      return;
    }

    // Text lines of the bio, as offsets from the top of .bioInner, and each
    // character's place in reading order measured in lines (line index plus
    // how far along its line it sits). Measured once (and on resize) so
    // scrolling only needs .bioInner's own position.
    let lineTops: number[] = [];
    let charLines: number[] = [];
    const measure = () => {
      const innerTop = inner.getBoundingClientRect().top;
      const charTops = chars.map((char) => char.getBoundingClientRect().top - innerTop);
      lineTops = [];
      const lineStarts: number[] = [];
      charTops.forEach((top, index) => {
        if (!lineTops.length || top > lineTops[lineTops.length - 1] + 1) {
          lineTops.push(top);
          lineStarts.push(index);
        }
      });
      charLines = [];
      lineStarts.forEach((start, line) => {
        const end = lineStarts[line + 1] ?? chars.length;
        for (let index = start; index < end; index++) {
          charLines.push(line + (index - start) / (end - start));
        }
      });
    };

    // One sweep across the whole bio: everything above the bottom edge of
    // the screen is shown, and the last REVEAL_LINES lines still on screen
    // carry the red fade-in, so it is clear there is more below. Past the
    // last line the front keeps advancing, so the final lines settle too.
    const render = () => {
      if (!lineTops.length) return;
      const edge = window.innerHeight - inner.getBoundingClientRect().top;
      const lastLine = lineTops.length - 1;
      const lastSpan = lastLine > 0 ? lineTops[lastLine] - lineTops[lastLine - 1] : 1;
      let front = 0;
      for (let line = 0; line <= lastLine && lineTops[line] <= edge; line++) {
        const span = line < lastLine ? lineTops[line + 1] - lineTops[line] : lastSpan;
        const progress = (edge - lineTops[line]) / span;
        front = line + (line < lastLine ? Math.min(1, progress) : progress);
      }
      chars.forEach((char, index) => {
        const reveal = Math.min(1, Math.max(0, (front - charLines[index]) / REVEAL_LINES));
        char.style.setProperty("--reveal", reveal.toFixed(3));
      });
    };

    // The bio's own transform eases toward the scroll position (see the
    // effect above), so this keeps rendering until it stops moving.
    let frame = 0;
    let lastTop = Number.NaN;
    const update = () => {
      frame = 0;
      render();
      const top = inner.getBoundingClientRect().top;
      if (Math.abs(top - lastTop) > 0.1 || Number.isNaN(lastTop)) frame = requestAnimationFrame(update);
      lastTop = top;
    };
    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      requestUpdate();
    };

    measure();
    update();
    // Line breaks shift once the web fonts swap in.
    void document.fonts.ready.then(onResize);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Reduced motion: leave `phase` at "idle" and never advance it — the
    // settled layout is what AboutHero.module.css renders outside its
    // `(prefers-reduced-motion: no-preference)` blocks, so there's nothing
    // left to orchestrate.
    if (reduceMotion) return;

    // The splash curtain only plays on the home page, so usually there's
    // nothing to wait for; only hold the intro while it's actually covering.
    let settle = () => {};
    const splashDone = splashState.covering
      ? new Promise<void>((resolve) => {
          settle = resolve;
          window.addEventListener(SPLASH_DONE_EVENT, settle, { once: true });
        })
      : Promise.resolve();

    const run = async () => {
      await Promise.race([splashDone, wait(SPLASH_FALLBACK_MS)]);
      if (!aliveRef.current) return;
      await wait(INTRO_PAUSE_MS);
      if (!aliveRef.current) return;
      setPhase("appear");
      await wait(APPEAR_MS);
      if (!aliveRef.current) return;
      setPhase("grow");
      await wait(GROW_MS);
      if (!aliveRef.current) return;
      setPhase("split");
      await wait(SPLIT_MS);
      if (!aliveRef.current) return;
      setPhase("revealed");
    };

    run();
    return () => {
      window.removeEventListener(SPLASH_DONE_EVENT, settle);
    };
  }, []);

  return (
    <div className={styles.pinWrap} ref={pinWrapRef}>
      <section className={styles.hero} data-phase={phase}>
        {/* Scroll-driven bio, masked (not clipped) around the
            name/mark/description band (see .bioViewport in
            AboutHero.module.css) — applies at every width once
            [data-js-ready] is set, see the effects above. A child of
            .hero specifically so it's included in .hero's own sticky box
            and therefore always moves together with the pinned name. */}
        <div className={styles.bioViewport} ref={bioViewportRef}>
          <div className={styles.bioInner} ref={bioInnerRef}>
            {BIO_PARAGRAPHS.map((paragraph, index) => (
              <p key={index} className={styles.bioParagraph}>
                {renderBioParagraph(paragraph, true)}
              </p>
            ))}
          </div>
        </div>

        <h1 className={styles.nameHeading}>
          <span className={styles.nameUnified} aria-hidden="true" data-glitch="JOANE CAMILLE">
            JOANE CAMILLE
          </span>

  
          <span className={styles.nameRow} aria-hidden="true">
            <Link href="/" tabIndex={-1} className={`${styles.name} ${styles.nameFirst}`}>
              JOANE
            </Link>
            <Link href="/" tabIndex={-1} className={`${styles.name} ${styles.nameLast}`}>
              CAMILLE
            </Link>
          </span>
   
          <Link href="/" className="visuallyHidden">
            Joane Camille
          </Link>
      
          <span className={styles.markWrap} aria-hidden="true">
            <Image
              src="/images/kami.png"
              alt=""
              width={34}
              height={56}
              className={styles.mark}
            />
          </span>
        </h1>
        <p className={styles.description}>
          WHERE CODE MEETS CREATIVITY
          <br />
          BASED IN DUBAI, WORKING WORLDWIDE
        </p>
      </section>


      <div
        className={styles.bioSpacer}
        style={{ height: scrollRange > 0 ? scrollRange + BIO_SETTLE_PX : 0 }}
        aria-hidden="true"
      />


      <div className={styles.bioMobile}>
        {BIO_PARAGRAPHS.map((paragraph, index) => (
          <p key={index} className={styles.bioParagraph}>
            {renderBioParagraph(paragraph, false)}
          </p>
        ))}
      </div>
    </div>
  );
}
