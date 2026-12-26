'use client';

import React, { useEffect, useMemo, useState } from 'react';

export interface QuizQuestionInput {
  id: string | number;
  badge?: string | null;
  subBadge?: string | null;
  passage?: string | null;
  prompt: string;
  subPrompt?: string | null;
  example?: string | null;
  options: string[];
  correctAnswer: string;
  explanation?: string | null;
  speakText?: string | null;
}

interface QuizSectionProps {
  title: string;
  questions: QuizQuestionInput[];
  defaultLimit?: number | 'ALL';
  onSpeak?: (text: string) => void;
  onExit?: () => void;
}

interface PreparedQuestion extends QuizQuestionInput {
  displayOptions: string[];
  cleanCorrect: string;
}

function cleanDisplayText(text: string): string {
  return text
    .replace(/\s*#\d+\s*$/g, '')
    .replace(/\s*\[[A-Za-z0-9_-]+\]\s*$/g, '')
    .replace(/\s*\((?:A1|A2|B1|B2|C1|C2)[^)]*\)\s*$/gi, '')
    .trim();
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function QuizSection({
  title,
  questions,
  defaultLimit = 15,
  onSpeak,
  onExit,
}: QuizSectionProps) {
  const [sessionLimit, setSessionLimit] = useState<number | 'ALL'>(defaultLimit);
  const [deck, setDeck] = useState<PreparedQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [skippedIndices, setSkippedIndices] = useState<number[]>([]);
  const [reviewingSkipped, setReviewingSkipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  useEffect(() => {
    setSessionLimit(defaultLimit);
  }, [defaultLimit, title]);

  const deckKey = useMemo(() => {
    const firstId = questions[0]?.id ?? '';
    const lastId = questions[questions.length - 1]?.id ?? '';
    return `${title}:${questions.length}:${firstId}:${lastId}:${sessionLimit}`;
  }, [title, questions, sessionLimit]);

  function startNewDeck() {
    if (!questions || questions.length === 0) {
      setDeck([]);
      return;
    }

    // Deduplicate questions by normalized prompt so words don't repeat in the same run
    const seenPrompts = new Set<string>();
    const uniqueQuestions: QuizQuestionInput[] = [];
    for (const q of shuffleArray(questions)) {
      const normPrompt = cleanDisplayText(q.prompt)
        .replace(/^(der|die|das|ein|eine|___)\s+/i, '')
        .toLowerCase();
      if (!seenPrompts.has(normPrompt)) {
        seenPrompts.add(normPrompt);
        uniqueQuestions.push(q);
      }
    }

    const picked =
      sessionLimit === 'ALL'
        ? uniqueQuestions
        : uniqueQuestions.slice(0, sessionLimit);

    const prepared: PreparedQuestion[] = picked.map((q) => {
      const cleanCorrect = cleanDisplayText(q.correctAnswer);
      const uniqueOptions: string[] = [];
      const seen = new Set<string>();

      for (const rawOpt of [q.correctAnswer, ...q.options]) {
        if (!rawOpt) continue;
        const cleaned = cleanDisplayText(rawOpt);
        const key = cleaned.toLowerCase();
        if (cleaned && !seen.has(key)) {
          seen.add(key);
          uniqueOptions.push(cleaned);
        }
      }

      return {
        ...q,
        prompt: cleanDisplayText(q.prompt),
        subPrompt: q.subPrompt ? cleanDisplayText(q.subPrompt) : null,
        cleanCorrect,
        displayOptions: shuffleArray(uniqueOptions),
      };
    });

    setDeck(prepared);
    setCurrentIndex(0);
    setAnswers({});
    setSkippedIndices([]);
    setReviewingSkipped(false);
    setFinished(false);
    setElapsedSeconds(0);
    setTimerRunning(true);
  }

  useEffect(() => {
    startNewDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckKey]);

  useEffect(() => {
    if (!timerRunning || finished || deck.length === 0) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, finished, deck.length]);

  const current = deck[currentIndex];
  const selectedChoice = answers[currentIndex];
  const isAnswered = Boolean(selectedChoice);

  const score = useMemo(() => {
    return deck.reduce((acc, item, idx) => {
      return answers[idx] === item.cleanCorrect ? acc + 1 : acc;
    }, 0);
  }, [deck, answers]);

  function moveToNextUnanswered(updatedSkipped: number[], fromIndex: number) {
    for (let i = fromIndex + 1; i < deck.length; i += 1) {
      if (!answers[i]) {
        setCurrentIndex(i);
        return;
      }
    }

    for (let i = 0; i < fromIndex; i += 1) {
      if (!answers[i]) {
        setCurrentIndex(i);
        setReviewingSkipped(true);
        return;
      }
    }

    if (!answers[fromIndex] && updatedSkipped.includes(fromIndex)) {
      setFinished(true);
      setTimerRunning(false);
      return;
    }

    setFinished(true);
    setTimerRunning(false);
  }

  function handleSelectOption(opt: string) {
    if (isAnswered || !current) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: opt }));
    setSkippedIndices((prev) => prev.filter((i) => i !== currentIndex));
    if (onSpeak && current.speakText) {
      onSpeak(current.speakText);
    }
  }

  function handleSkip() {
    if (!current || isAnswered) return;
    const updatedSkipped = Array.from(new Set([...skippedIndices, currentIndex]));
    setSkippedIndices(updatedSkipped);
    moveToNextUnanswered(updatedSkipped, currentIndex);
  }

  function handleNextOrFinish() {
    const unanswered = deck
      .map((_, idx) => idx)
      .filter((idx) => !answers[idx]);

    if (unanswered.length === 0) {
      setFinished(true);
      setTimerRunning(false);
      return;
    }

    const nextIdx =
      unanswered.find((idx) => idx > currentIndex) ?? unanswered[0];
    setCurrentIndex(nextIdx);
  }

  function jumpToSkipped() {
    const active = skippedIndices.filter((idx) => !answers[idx]);
    if (active.length === 0) return;
    const target = active.find((idx) => idx > currentIndex) ?? active[0];
    setCurrentIndex(target);
    setReviewingSkipped(true);
  }

  if (deck.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Not enough items available for {title} at this filter level.
      </div>
    );
  }

  if (finished) {
    const total = deck.length;
    const accuracy = Math.round((score / total) * 100);
    return (
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            {title} Completed
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            ⏱ Time: {formatTime(elapsedSeconds)}
          </span>
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
          Score: {score} / {total} ({accuracy}%)
        </h2>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {deck.map((item, idx) => {
            const userAns = answers[idx];
            const right = userAns === item.cleanCorrect;
            return (
              <div
                key={`${item.id}-${idx}`}
                className={`rounded-xl border p-3 text-sm ${
                  right
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-rose-200 bg-rose-50/60'
                }`}
              >
                <div className="font-semibold text-slate-900">
                  {idx + 1}. {item.prompt}
                </div>
                <div className="mt-0.5 text-xs text-slate-700">
                  Your answer: <strong>{userAns || 'Skipped'}</strong> •
                  Correct: <strong>{item.cleanCorrect}</strong>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startNewDeck}
            className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Play Again
          </button>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Back
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!current) return null;

  const activeSkipped = skippedIndices.filter((idx) => !answers[idx]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Question <strong>{currentIndex + 1}</strong> of{' '}
            <strong>{deck.length}</strong>{' '}
            <span className="text-xs text-slate-400">
              (Pool: {questions.length})
            </span>
          </span>
          {reviewingSkipped && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              Reviewing Skipped
            </span>
          )}
          {activeSkipped.length > 0 && (
            <button
              type="button"
              onClick={jumpToSkipped}
              className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Skipped ({activeSkipped.length}) → Jump
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={String(sessionLimit)}
            onChange={(e) => {
              const val = e.target.value;
              setSessionLimit(val === 'ALL' ? 'ALL' : Number(val));
            }}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
            title="Questions per session"
          >
            <option value="15">15 Qs</option>
            <option value="25">25 Qs</option>
            <option value="50">50 Qs</option>
            <option value="ALL">All ({questions.length})</option>
          </select>

          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
            ⏱ {formatTime(elapsedSeconds)}
          </span>
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {timerRunning ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        {(current.badge || current.subBadge) && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {current.badge && (
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-700">
                {current.badge}
              </span>
            )}
            {current.subBadge && <span>{current.subBadge}</span>}
          </div>
        )}

        {current.passage && (
          <p className="mt-2.5 rounded-lg border border-slate-200/80 bg-white p-3.5 text-sm leading-relaxed text-slate-800">
            {current.passage}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-2">
          <h2 className="text-2xl font-bold text-slate-900">
            {current.prompt}
          </h2>
          {onSpeak && current.speakText && (
            <button
              type="button"
              onClick={() => onSpeak(current.speakText!)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              🔊 Listen
            </button>
          )}
        </div>

        {current.subPrompt && (
          <p className="mt-1 text-sm text-slate-700">{current.subPrompt}</p>
        )}
        {current.example && (
          <p className="mt-1.5 text-sm italic text-slate-600">
            „{current.example}“
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {current.displayOptions.map((opt) => {
          const chosen = selectedChoice === opt;
          const isRight = opt === current.cleanCorrect;

          let style =
            'border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/40';
          if (isAnswered) {
            if (isRight) {
              style =
                'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
            } else if (chosen) {
              style = 'border-rose-400 bg-rose-50 text-rose-900';
            } else {
              style = 'border-slate-200 bg-slate-50 text-slate-400';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(opt)}
              className={`rounded-xl border p-3.5 text-left text-sm transition ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {isAnswered && current.explanation && (
        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          {current.explanation}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          {!isAnswered && (
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-medium text-amber-900 hover:bg-amber-100"
            >
              Skip & Come Back Later
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleNextOrFinish}
          className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          {Object.keys(answers).length === deck.length
            ? 'Finish Quiz'
            : 'Next Question'}
        </button>
      </div>
    </div>
  );
}