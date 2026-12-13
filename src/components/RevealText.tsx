import { Fragment } from "react";
import styles from "./RevealText.module.css";

// How many characters the fade overlaps across: a soft leading edge rather
// than each character switching on one at a time.
const REVEAL_SPREAD = 40;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Text split into characters for the scroll-driven reveal used on the
 * Services intro and the home page's Project Wall heading: each character
 * fades in bright red, deepens to the brand red, then settles to the body
 * color as `setRevealProgress` sweeps across it. Screen readers get the
 * plain text; the split copy is aria-hidden.
 */
export default function RevealText({ text }: { text: string }) {
  return (
    <>
      <span className="visuallyHidden">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, wordIndex) => (
          <Fragment key={wordIndex}>
            {wordIndex > 0 && " "}
            <span className={styles.word}>
              {Array.from(word).map((char, charIndex) => (
                <span key={charIndex} className={styles.char} data-reveal-char>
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

/** Collects the reveal characters rendered by every RevealText inside `root`, in reading order. */
export function getRevealChars(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>("[data-reveal-char]"));
}

/** Reveals `chars` up to `progress` (0 = hidden, 1 = fully settled). */
export function setRevealProgress(chars: HTMLElement[], progress: number) {
  const position = progress * (chars.length + REVEAL_SPREAD);
  chars.forEach((char, index) => {
    char.style.setProperty("--reveal", clamp((position - index) / REVEAL_SPREAD).toFixed(3));
  });
}
