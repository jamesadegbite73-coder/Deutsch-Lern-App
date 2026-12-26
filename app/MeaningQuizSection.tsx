'use client';

import React, { useEffect, useMemo, useState } from 'react';

export interface MeaningQuizWord {
  id: number | string;
  german_word: string;
  article?: string | null;
  plural_form?: string | null;
  english_meaning: string;
  example_sentence?: string | null;
  cefr_level?: string | null;
  word_type?: string | null;
}

interface MeaningQuizSectionProps {
  words: MeaningQuizWord[];
  selectedLevel: string;
  onExit?: () => void;
}

interface QuizQuestionItem {
  word: MeaningQuizWord;
  options: string[];
  correctAnswer: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeType(t?: string | null): string {
  return (t || '').trim().toLowerCase();
}

function normalizeLevel(l?: string | null): string {
  return (l || '').trim().toUpperCase();
}

function buildSmartOptions(
  target: MeaningQuizWord,
  pool: MeaningQuizWord[],
  optionCount = 4
): string[] {
  const correct = target.english_meaning.trim();
  const targetType = normalizeType(target.word_type);
  const targetLevel = normalizeLevel(target.cefr_level);
  const targetLen = correct.length;

  const candidates = pool.filter(
    (w) =>
      String(w.id) !== String(target.id) &&
      w.english_meaning &&
      w.english_meaning.trim().toLowerCase() !== correct.toLowerCase()
  );

  // Score each candidate so distractors match part of speech, level, and length
  const scored = candidates.map((cand) => {
    let score = Math.random() * 15; // controlled randomness so decks feel fresh
    const candType = normalizeType(cand.word_type);
    const candLevel = normalizeLevel(cand.cefr_level);
    const candLen = cand.english_meaning.trim().length;

    if (targetType && candType === targetType) score += 50;
    if (targetLevel && candLevel === targetLevel) score += 25;

    const lenDiff = Math.abs(candLen - targetLen);
    if (lenDiff <= 6) score += 15;
    else if (lenDiff <= 15) score += 7;

    return { meaning: cand.english_meaning.trim(), score };
  });

  scored.sort((a, b) => b.score - a.score);

  const distractors: string[] = [];
  const seen = new Set<string>([correct.toLowerCase()]);

  for (const item of scored) {
    const key = item.meaning.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      distractors.push(item.meaning);
    }
    if (distractors.length >= optionCount - 1) break;
  }

  return shuffleArray([correct, ...distractors]);
}

function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MeaningQuizSection({
  words,
  selectedLevel,
  onExit,
}: MeaningQuizSectionProps) {
  const levelFilteredPool = useMemo(() => {
    const valid = words.filter(
      (w) => w.german_word && w.english_meaning && w.english_meaning.trim()
    );
    if (!selectedLevel || selectedLevel === 'ALL') return valid;
    const filtered = valid.filter(
      (w) => normalizeLevel(w.cefr_level) === selectedLevel.toUpperCase()
    );
    return filtered.length >= 4 ? filtered : valid;
  }, [words, selectedLevel]);

  const [questions, setQuestions] = useState<QuizQuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [skippedIndices, setSkippedIndices] = useState<number[]>([]);
  const [reviewingSkipped, setReviewingSkipped] = useState(false);
  const [finished, setFinished] = useState(false);

  // Timer state (counts up; can pause/resume or reset)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  function startNewDeck() {
    const deckSource = shuffleArray(levelFilteredPool).slice(0, 15);
    const built: QuizQuestionItem[] = deckSource.map((word) => ({
      word,
      correctAnswer: word.english_meaning.trim(),
      options: buildSmartOptions(word, levelFilteredPool, 4),
    }));
    setQuestions(built);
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
  }, [levelFilteredPool]);

  useEffect(() => {
    if (!timerRunning || finished) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, finished]);

  const currentQuestion = questions[currentIndex];
  const selectedChoice = answers[currentIndex];
  const isAnswered = Boolean(selectedChoice);

  const score = useMemo(() => {
    return questions.reduce((acc, q, idx) => {
      return answers[idx] === q.correctAnswer ? acc + 1 : acc;
    }, 0);
  }, [questions, answers]);

  function advanceAfterAction(wasSkipped = false) {
    // Remove currentIndex from skipped list once answered
    const updatedSkipped = wasSkipped
      ? Array.from(new Set([...skippedIndices, currentIndex]))
      : skippedIndices.filter((i) => i !== currentIndex);

    setSkippedIndices(updatedSkipped);

    // Find next unanswered question after currentIndex
    for (let i = currentIndex + 1; i < questions.length; i += 1) {
      if (!answers[i] && (!wasSkipped || i !== currentIndex)) {
        setCurrentIndex(i);
        return;
      }
    }

    // Wrap around to earlier unanswered/skipped questions
    for (let i = 0; i < currentIndex; i += 1) {
      if (!answers[i]) {
        setCurrentIndex(i);
        setReviewingSkipped(true);
        return;
      }
    }

    // If current question itself is still unanswered (e.g. skipped and no others left)
    if (!answers[currentIndex] && updatedSkipped.length > 0) {
      setCurrentIndex(updatedSkipped[0]);
      setReviewingSkipped(true);
      return;
    }

    setFinished(true);
    setTimerRunning(false);
  }

  function handleSelectOption(option: string) {
    if (isAnswered || !currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: option }));
    setSkippedIndices((prev) => prev.filter((i) => i !== currentIndex));
  }

  function handleSkipQuestion() {
    if (!currentQuestion || isAnswered) return;
    advanceAfterAction(true);
  }

  function handleNextOrFinish() {
    const unanswered = questions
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
    if (skippedIndices.length === 0) return;
    const target =
      skippedIndices.find((idx) => idx > currentIndex) ?? skippedIndices[0];
    setCurrentIndex(target);
    setReviewingSkipped(true);
  }

  if (questions.length < 4) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
        Need at least 4 vocabulary words with meanings to generate the quiz.
      </div>
    );
  }

  if (finished) {
    const total = questions.length;
    const accuracy = Math.round((score / total) * 100);
    return (
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Meaning Quiz Completed
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            ⏱ Time: {formatTime(elapsedSeconds)}
          </span>
        </div>

        <h2 className="text-2xl font-bold text-slate-900">
          Score: {score} / {total} ({accuracy}%)
        </h2>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const userAns = answers[idx];
            const right = userAns === q.correctAnswer;
            return (
              <div
                key={String(q.word.id)}
                className={`rounded-xl border p-3 text-sm ${
                  right
                    ? 'border-emerald-200 bg-emerald-50/60'
                    : 'border-rose-200 bg-rose-50/60'
                }`}
              >
                <div className="font-semibold text-slate-900">
                  {idx + 1}. {q.word.article ? `${q.word.article} ` : ''}
                  {q.word.german_word}
                </div>
                <div className="text-xs text-slate-700 mt-0.5">
                  Your answer: <strong>{userAns || 'Skipped'}</strong> •
                  Correct: <strong>{q.correctAnswer}</strong>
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

  const activeSkipped = skippedIndices.filter((idx) => !answers[idx]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      {/* Top Bar: Progress, Skipped Counter, Timer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            Question <strong>{currentIndex + 1}</strong> of{' '}
            <strong>{questions.length}</strong>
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

        <div className="flex items-center gap-2">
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

      {/* Question Prompt */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {currentQuestion.word.cefr_level && (
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-700">
              {currentQuestion.word.cefr_level}
            </span>
          )}
          {currentQuestion.word.word_type && (
            <span>{currentQuestion.word.word_type}</span>
          )}
        </div>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          {currentQuestion.word.article ? `${currentQuestion.word.article} ` : ''}
          {currentQuestion.word.german_word}
        </h2>
        {currentQuestion.word.example_sentence && (
          <p className="mt-1.5 text-sm italic text-slate-600">
            „{currentQuestion.word.example_sentence}“
          </p>
        )}
      </div>

      {/* 4 Options */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {currentQuestion.options.map((opt) => {
          const chosen = selectedChoice === opt;
          const isRight = opt === currentQuestion.correctAnswer;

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

      {/* Action Buttons: Skip, Next / Finish */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          {!isAnswered && (
            <button
              type="button"
              onClick={handleSkipQuestion}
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
          {Object.keys(answers).length === questions.length
            ? 'Finish Quiz'
            : 'Next Question'}
        </button>
      </div>
    </div>
  );
}