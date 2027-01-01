"use client";

import { useEffect, useRef, useState } from "react";

const SECONDS = 30;

type Problem = { text: string; answer: number };

const pick = (from: number, to: number) => from + Math.floor(Math.random() * (to - from + 1));

// The ranges of the app's Classic mode, which are Zetamac's.
function makeProblem(previous?: string): Problem {
  const kind = pick(0, 3);
  let problem: Problem;
  if (kind < 2) {
    const a = pick(2, 100);
    const b = pick(2, 100);
    problem = kind ? { text: `${a + b} − ${a}`, answer: b } : { text: `${a} + ${b}`, answer: a + b };
  } else {
    const a = pick(2, 12);
    const b = pick(2, 100);
    problem = kind === 2 ? { text: `${a} × ${b}`, answer: a * b } : { text: `${a * b} ÷ ${a}`, answer: b };
  }
  return problem.text === previous ? makeProblem(previous) : problem;
}

const FIRST: Problem = { text: "7 × 8", answer: 56 };

export default function MathGame() {
  const [state, setState] = useState<"idle" | "playing" | "over">("idle");
  const [problem, setProblem] = useState(FIRST);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const input = useRef<HTMLInputElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const ends = useRef(0);

  useEffect(() => {
    if (state !== "playing") return;
    const timer = window.setInterval(() => {
      const rest = Math.max(0, (ends.current - performance.now()) / 1000);
      setLeft(rest);
      if (rest === 0) {
        setState("over");
        setTyped("");
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [state]);

  useEffect(() => {
    if (state === "over") again.current?.focus({ preventScroll: true });
  }, [state]);

  const start = () => {
    ends.current = performance.now() + SECONDS * 1000;
    setScore(0);
    setLeft(SECONDS);
    setTyped("");
    setState("playing");
    input.current?.focus({ preventScroll: true });
  };

  const type = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 5);
    // The first answer starts the clock.
    if (Number(digits) === problem.answer && digits) {
      if (state !== "playing") start();
      setScore((value) => (state === "playing" ? value + 1 : 1));
      setProblem(makeProblem(problem.text));
      setTyped("");
    } else {
      setTyped(digits);
    }
  };

  const playAgain = () => {
    setProblem(makeProblem());
    setState("idle");
    setLeft(SECONDS);
    setScore(0);
    requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="rounded-[8px] border border-line bg-black">
      <div className="flex items-center justify-between px-5 pt-4 text-[14px] tabular-nums text-fg-2">
        <span>
          <span className="sr-only">Time left: </span>
          {Math.ceil(left)} s
        </span>
        <span className="text-fg">
          <span className="sr-only">Score: </span>
          {score}
        </span>
      </div>
      <div className="mx-5 mt-3 h-[2px] bg-white/10" aria-hidden>
        <div className="h-full origin-left bg-fg" style={{ transform: `scaleX(${left / SECONDS})` }} />
      </div>

      <div className="flex h-[230px] flex-col items-center justify-center px-5">
        {state === "over" ? (
          <div className="text-center">
            <p className="text-[56px] font-bold leading-none tabular-nums">{score}</p>
            <p className="mt-3 text-[14px] text-fg-2">
              {score === 0 ? "Zero. Happens to the best of us." : `right in ${SECONDS} seconds.`}
            </p>
            <button ref={again} type="button" onClick={playAgain} className="btn btn-solid mt-5">
              Again
            </button>
          </div>
        ) : (
          <label className="flex w-full cursor-text flex-col items-center">
            <span className="sr-only">What is {problem.text}?</span>
            <span
              key={problem.text}
              aria-hidden
              className="pop whitespace-nowrap text-[clamp(40px,7vw,60px)] font-bold leading-none tracking-[-0.02em] tabular-nums"
            >
              {problem.text}
            </span>
            <input
              ref={input}
              value={typed}
              onChange={(event) => type(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
              placeholder="?"
              className="mt-5 w-[5ch] border-b-2 border-white/25 bg-transparent text-center text-[32px] font-semibold leading-snug tabular-nums caret-amber outline-none transition-colors placeholder:text-white/25 focus:border-white"
            />
          </label>
        )}
      </div>
      <p className="px-5 pb-4 text-center text-[13px] text-fg-3">Type the answer to start.</p>
    </div>
  );
}
