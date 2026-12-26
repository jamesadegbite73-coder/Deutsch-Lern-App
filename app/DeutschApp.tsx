'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { getSupabaseBrowserClient } from './supabaseClient';
import HoerenSection, { type HoerenItem } from './HoerenSection';
import SprechenSection from './SprechenSection';
import SchreibenSection from './SchreibenSection';
import QuizSection, { QuizQuestionInput } from './QuizSection';

const supabase = getSupabaseBrowserClient();
 

type Lesson = {
  id: number;
  cefr_level: string;
  title: string;
  topic: string | null;
};

type Word = {
  id: number;
  lesson_id: number;
  german_word: string;
  article: string | null;
  plural_form: string | null;
  english_meaning: string;
  synonyms: string | null;
  example_sentence: string | null;
  cefr_level?: string | null;
  word_type?: string | null;
  reflexive_pronoun?: string | null;
  preposition_case?: string | null;
  lessons?: {
    cefr_level: string;
    title: string;
  } | null;
};

type GrammarQuestion = {
  id: number;
  cefr_level: string;
  topic: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  explanation: string | null;
};

type LesenQuestion = {
  id: number;
  cefr_level: 'A1' | 'A2' | 'B1' | string;
  title: string;
  passage_de: string;
  passage_en: string | null;
  question_text: string;
  options: string[];
  correct_answer: string;
  explanation: string | null;
};

type GrammarNote = {
  id: string;
  cefr_level: 'A1' | 'A2';
  title: string;
  summary: string;
  rule: string;
  examples: { de: string; en: string }[];
};

type QuizMode =
  | 'lesen'
  | 'grammarQuiz'
  | 'articleQuiz'
  | 'meaningQuiz'
  | 'synonymQuiz';

const FALLBACK_LESEN: LesenQuestion[] = [
  {
    id: 1,
    cefr_level: 'A1',
    title: 'Im Büro und in der Pause',
    passage_de:
      'Lukas arbeitet seit Montag in einer Firma in Berlin. Er steht jeden Morgen um 6:30 Uhr auf, frühstückt und fährt mit der S-Bahn ins Büro. Um 12:30 Uhr macht er Pause und isst mit seinen Kollegen in der Kantine.',
    passage_en:
      'Lukas has been working at a company in Berlin since Monday. He gets up every morning at 6:30 AM, has breakfast, and takes the S-Bahn to the office. At 12:30 PM he takes a break and eats with his colleagues in the canteen.',
    question_text: 'Wann macht Lukas Pause?',
    options: ['Um 6:30 Uhr', 'Um 12:30 Uhr', 'Am Montag', 'In der S-Bahn'],
    correct_answer: 'Um 12:30 Uhr',
    explanation: 'Der Text sagt: „Um 12:30 Uhr macht er Pause“.',
  },
  {
    id: 2,
    cefr_level: 'A2',
    title: 'Wohnungssuche',
    passage_de:
      'Clara sucht eine neue Wohnung, weil ihre aktuelle Wohnung zu klein ist. Sie interessiert sich für eine Wohnung mit Balkon und möchte sich schnell entscheiden.',
    passage_en:
      'Clara is looking for a new apartment because her current apartment is too small. She is interested in an apartment with a balcony and wants to decide quickly.',
    question_text: 'Warum sucht Clara eine neue Wohnung?',
    options: [
      'Die Miete ist zu niedrig',
      'Ihre aktuelle Wohnung ist zu klein',
      'Sie hat keinen Job',
      'Sie mag keinen Balkon',
    ],
    correct_answer: 'Ihre aktuelle Wohnung ist zu klein',
    explanation: 'Grund: „weil ihre aktuelle Wohnung zu klein ist“.',
  },
  {
    id: 3,
    cefr_level: 'B1',
    title: 'Flexibles Lernen',
    passage_de:
      'Immer mehr Berufstätige nutzen digitale Lernplattformen, um sich flexibel weiterzubilden. Entscheidend für den Erfolg sind feste Lernzeiten und die Anwendung im Alltag.',
    passage_en:
      'More and more working professionals use digital learning platforms for flexible continuing education. Key to success are fixed study times and everyday application.',
    question_text: 'Was hilft laut dem Text beim erfolgreichen Lernen?',
    options: [
      'Nur zufälliges Lesen',
      'Feste Lernzeiten und Anwendung im Alltag',
      'Verzicht auf Übungen',
      'Keine festen Ziele',
    ],
    correct_answer: 'Feste Lernzeiten und Anwendung im Alltag',
    explanation:
      'Im Text werden feste Lernzeiten und die Anwendung im Alltag genannt.',
  },
];

const GRAMMAR_NOTES: GrammarNote[] = [
  {
    id: 'a1-verb-position',
    cefr_level: 'A1',
    title: 'Satzbau: Verb auf Position 2 & W-Fragen',
    summary:
      'In standard German statements, the conjugated verb always sits in Position 2.',
    rule: 'Aussagesatz: [Position 1] + [Konjugiertes Verb] + ... | W-Frage: [Fragewort] + [Verb] + [Subjekt] + ...',
    examples: [
      { de: 'Ich reise gern. / Gern reise ich.', en: 'I like to travel.' },
      {
        de: 'Woher kommen Sie? — Ich komme aus München.',
        en: 'Where are you from? — I come from Munich.',
      },
    ],
  },
  {
    id: 'a2-verben-praepositionen',
    cefr_level: 'A2',
    title: 'Reflexivverben & Verben mit festen Präpositionen',
    summary:
      'Many German verbs take a reflexive pronoun (sich) or require a fixed preposition with Akkusativ or Dativ.',
    rule: 'sich freuen auf (+Akk) | sich interessieren für (+Akk) | warten auf (+Akk) | sich erinnern an (+Akk)',
    examples: [
      {
        de: 'Ich freue mich auf den Deutschkurs.',
        en: 'I am looking forward to the German course.',
      },
      {
        de: 'Worauf wartest du? — Auf den Bus.',
        en: 'What are you waiting for? — For the bus.',
      },
    ],
  },
];

function cleanText(s: string): string {
  return s
    .replace(/\s*#\d+\s*$/g, '')
    .replace(/\s*\[[A-Za-z0-9_-]+\]\s*$/g, '')
    .replace(/\s*\((?:A1|A2|B1|B2|C1|C2)[^)]*\)\s*$/gi, '')
    .trim();
}

function isPlaceholderMeaning(meaning: string): boolean {
  const cleaned = cleanText(meaning).toLowerCase();
  if (!cleaned) return true;
  return (
    cleaned.includes('verb with fixed preposition') ||
    cleaned.includes('reflexive verb expression') ||
    cleaned.includes('reflexive verb') ||
    cleaned.includes('fixed preposition') ||
    /^(a1|a2|b1|b2)\s+(verb|noun|adjective|adverb|phrase|expression)\b/i.test(
      cleaned
    )
  );
}

function shuffleList<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function DeutschApp({
  initialWords,
  lessons,
  grammarQuestions,
}: {
  initialWords: Word[];
  lessons: Lesson[];
  grammarQuestions: GrammarQuestion[];
}) {
  const [words, setWords] = useState<Word[]>(initialWords);
  const [liveGrammarQuestions, setLiveGrammarQuestions] =
    useState<GrammarQuestion[]>(grammarQuestions);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<number[]>([]);
  const [quizScores, setQuizScores] = useState<
    { quiz: string; score: number; total: number; date: string }[]
  >([]);

  const isAdmin = userEmail === 'jamesadegbite73@gmail.com';
  const isLoggedIn = Boolean(userId);

  useEffect(() => {
    let active = true;

    async function loadSessionAndProgress() {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user ?? null;
      if (!active) return;

      setUserId(currentUser?.id ?? null);
      setUserEmail(currentUser?.email ?? null);

      if (!currentUser) {
        setLearnedWordIds([]);
        setQuizScores([]);
        return;
      }

      const { data: progress } = await supabase
        .from('user_progress')
        .select('learned_word_ids, quiz_scores')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (active && progress) {
        setLearnedWordIds(progress.learned_word_ids ?? []);
        setQuizScores(
          Array.isArray(progress.quiz_scores) ? progress.quiz_scores : []
        );
      }
    }

    loadSessionAndProgress();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const nextUser = session?.user ?? null;
        setUserId(nextUser?.id ?? null);
        setUserEmail(nextUser?.email ?? null);
        if (!nextUser) {
          setLearnedWordIds([]);
          setQuizScores([]);
        } else {
          loadSessionAndProgress();
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const [lesenQuestions, setLesenQuestions] =
    useState<LesenQuestion[]>(FALLBACK_LESEN);
  const [dbHoerenItems, setDbHoerenItems] = useState<HoerenItem[]>([]);
  const [lesenError, setLesenError] = useState<string | null>(null);
  const [grammarError, setGrammarError] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('ALL');
  const [selectedWordType, setSelectedWordType] = useState<string>('ALL');
  const [selectedGrammarTopic, setSelectedGrammarTopic] = useState<string>('ALL');
  const [notesLevel, setNotesLevel] = useState<'ALL' | 'A1' | 'A2'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mode, setMode] = useState<
    | 'flashcards'
    | 'synonyms'
    | 'lesen'
    | 'hoeren'
    | 'sprechen'
    | 'schreiben'
    | 'grammarNotes'
    | 'grammarQuiz'
    | 'articleQuiz'
    | 'meaningQuiz'
    | 'synonymQuiz'
    | 'add'
  >('flashcards');

  const [flippedIds, setFlippedIds] = useState<Record<number, boolean>>({});
  const [showAllDetails, setShowAllDetails] = useState<boolean>(false);

  // Add Word / Verb form state
  const [lessonId, setLessonId] = useState<number>(lessons[0]?.id || 1);
  const [wordType, setWordType] = useState<string>('vocabulary');
  const [article, setArticle] = useState('der');
  const [germanWord, setGermanWord] = useState('');
  const [pluralForm, setPluralForm] = useState('');
  const [englishMeaning, setEnglishMeaning] = useState('');
  const [reflexivePronoun, setReflexivePronoun] = useState('');
  const [prepositionCase, setPrepositionCase] = useState('');
  const [synonymsInput, setSynonymsInput] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const getWordCefrLevel = (word: Word): string => {
    const rawLevel =
      word.cefr_level ||
      word.lessons?.cefr_level ||
      lessons.find((l) => l.id === word.lesson_id)?.cefr_level ||
      '';
    return rawLevel.toUpperCase().replace('CEFR', '').trim();
  };

  const detectWordType = (
    w: Word
  ): 'reflexive' | 'preposition' | 'vocabulary' => {
    if (w.word_type === 'reflexive' || w.word_type === 'preposition') {
      return w.word_type;
    }
    const lowerWord = w.german_word.toLowerCase();
    if (w.reflexive_pronoun || lowerWord.startsWith('sich ')) {
      return 'reflexive';
    }
    if (w.preposition_case) {
      return 'preposition';
    }
    return 'vocabulary';
  };

  const isVerbEntry = (w: Word): boolean => {
    const kind = detectWordType(w);
    if (kind === 'reflexive' || kind === 'preposition') return true;
    if (w.article && ['der', 'die', 'das'].includes(w.article.toLowerCase())) {
      return false;
    }
    const lower = cleanText(w.german_word).toLowerCase();
    return (
      lower.startsWith('sich ') ||
      /(?:en|ern|eln|ieren)$/.test(lower.split(/\s+/)[0] || '')
    );
  };

  useEffect(() => {
    const fetchAllVocabulary = async () => {
      const pageSize = 1000;
      const allRows: Word[] = [];

      for (let from = 0; from < 5000; from += pageSize) {
        const { data, error } = await supabase
          .from('vocabulary')
          .select('*')
          .order('id', { ascending: true })
          .range(from, from + pageSize - 1);

        if (error || !data || data.length === 0) break;
        allRows.push(...(data as Word[]));
        if (data.length < pageSize) break;
      }

      if (allRows.length > 0) {
        setWords(allRows);
      }
    };

    fetchAllVocabulary();

    supabase
      .from('grammar_questions')
      .select('*')
      .order('id', { ascending: true })
      .range(0, 4999)
      .then(({ data, error }) => {
        if (error) {
          setGrammarError(error.message);
        } else if (data) {
          setLiveGrammarQuestions(data);
        }
      });

    supabase
      .from('lesen_questions')
      .select('*')
      .order('id', { ascending: true })
      .range(0, 999)
      .then(({ data, error }) => {
        if (error) {
          setLesenError(error.message);
        } else if (data && data.length > 0) {
          const parsed = data.map((row: any) => ({
            ...row,
            options: Array.isArray(row.options)
              ? row.options
              : JSON.parse(row.options || '[]'),
          }));
          setLesenQuestions(parsed);
        }
      });

    supabase
      .from('hoeren_questions')
      .select('*')
      .order('id', { ascending: true })
      .range(0, 999)
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          const mapped: HoerenItem[] = data.map((row: any) => ({
            id: `db-${row.id}`,
            level: row.cefr_level,
            title: row.title,
            audioText: row.audio_text,
            question: row.question_text,
            options: Array.isArray(row.options)
              ? row.options
              : JSON.parse(row.options || '[]'),
            correctAnswer: row.correct_answer,
          }));
          setDbHoerenItems(mapped);
        }
      });
  }, []);

  const speakGerman = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const cleanSpeech = cleanText(text)
      .replace(/^[=≈]\s*/g, '')
      .replace(/___/g, '...')
      .replace(/\s*\(.*?\)\s*/g, '')
      .trim();
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.lang = 'de-DE';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  const isSynonymEntry = (w: Word) =>
    Boolean(w.synonyms && w.synonyms.trim().length > 0);

  const coreVocabularyWords = words.filter((w) => !isSynonymEntry(w));
  const allSynonymWords = words.filter((w) => isSynonymEntry(w));

  const visibleLessons =
    selectedLevel === 'ALL'
      ? lessons
      : lessons.filter((l) => l.cefr_level === selectedLevel);

  const filteredCoreWords = coreVocabularyWords.filter((w) => {
    const wordLevel = getWordCefrLevel(w);
    const matchesLevel =
      selectedLevel === 'ALL' || !wordLevel || wordLevel === selectedLevel;
    const matchesLesson =
      selectedLessonId === 'ALL' || String(w.lesson_id) === selectedLessonId;
    const inferredType = detectWordType(w);
    const matchesType =
      selectedWordType === 'ALL' || inferredType === selectedWordType;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      w.german_word.toLowerCase().includes(q) ||
      w.english_meaning.toLowerCase().includes(q) ||
      (w.preposition_case && w.preposition_case.toLowerCase().includes(q)) ||
      (w.example_sentence && w.example_sentence.toLowerCase().includes(q));
    return matchesLevel && matchesLesson && matchesType && matchesSearch;
  });

  const filteredSynonymEntries = allSynonymWords.filter((w) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      w.german_word.toLowerCase().includes(q) ||
      (w.synonyms && w.synonyms.toLowerCase().includes(q)) ||
      w.english_meaning.toLowerCase().includes(q) ||
      (w.example_sentence && w.example_sentence.toLowerCase().includes(q))
    );
  });

  const filteredLesenQuestions = lesenQuestions.filter(
    (item) =>
      selectedLevel === 'ALL' ||
      String(item.cefr_level).toUpperCase() === selectedLevel
  );

  const filteredHoerenItems = dbHoerenItems.filter(
    (item) =>
      selectedLevel === 'ALL' ||
      String(item.level || '').toUpperCase() === selectedLevel
  );

  const visibleGrammarNotes = GRAMMAR_NOTES.filter((n) => {
    const matchesLvl = notesLevel === 'ALL' || n.cefr_level === notesLevel;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q) ||
      n.rule.toLowerCase().includes(q);
    return matchesLvl && matchesQ;
  });

  const levelGrammarQuestions =
    selectedLevel === 'ALL'
      ? liveGrammarQuestions
      : liveGrammarQuestions.filter(
          (g) => g.cefr_level.toUpperCase() === selectedLevel
        );

  const grammarTopics = Array.from(
    new Set(levelGrammarQuestions.map((g) => g.topic))
  );

  const filteredGrammarQuestions = levelGrammarQuestions.filter(
    (g) => selectedGrammarTopic === 'ALL' || g.topic === selectedGrammarTopic
  );

  const nounQuizWords = filteredCoreWords.filter(
    (w) => w.article && ['der', 'die', 'das'].includes(w.article.toLowerCase())
  );

  const toggleFlip = (id: number) => {
    if (showAllDetails) return;
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetQuiz = (newMode: QuizMode) => {
    setMode(newMode);
  };

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!germanWord.trim() || !englishMeaning.trim()) return;

    setSaving(true);
    setFormMessage(null);

    const chosenLesson = lessons.find((l) => l.id === Number(lessonId));

    const { data, error } = await supabase
      .from('vocabulary')
      .insert([
        {
          lesson_id: Number(lessonId),
          cefr_level: chosenLesson?.cefr_level || null,
          word_type: wordType,
          german_word: germanWord.trim(),
          article: article === 'none' ? null : article,
          plural_form: pluralForm.trim() || null,
          english_meaning: englishMeaning.trim(),
          reflexive_pronoun: reflexivePronoun.trim() || null,
          preposition_case: prepositionCase.trim() || null,
          synonyms: synonymsInput.trim() || null,
          example_sentence: exampleSentence.trim() || null,
        },
      ])
      .select('*, lessons(cefr_level, title)')
      .single();

    setSaving(false);

    if (error) {
      setFormMessage(`Error: ${error.message}`);
      return;
    }

    if (data) {
      setWords((prev) => [...prev, data]);
      setGermanWord('');
      setPluralForm('');
      setEnglishMeaning('');
      setReflexivePronoun('');
      setPrepositionCase('');
      setSynonymsInput('');
      setExampleSentence('');
      setFormMessage(`Added "${data.german_word}" successfully!`);
    }
  };

  const activeQuizQuestions: QuizQuestionInput[] = useMemo(() => {
    if (mode === 'lesen') {
      return filteredLesenQuestions.map((item) => ({
        id: item.id,
        badge: item.cefr_level,
        subBadge: item.title,
        passage: item.passage_de,
        prompt: item.question_text,
        options: item.options,
        correctAnswer: item.correct_answer,
        explanation: item.explanation,
        speakText: item.passage_de,
      }));
    }

    if (mode === 'meaningQuiz') {
      const validWords = filteredCoreWords.filter(
        (w) => w.english_meaning && !isPlaceholderMeaning(w.english_meaning)
      );

      const uniqueByWord: Word[] = [];
      const seenGerman = new Set<string>();
      for (const w of shuffleList(validWords)) {
        const baseWord = cleanText(w.german_word)
          .replace(/^(der|die|das|ein|eine)\s+/i, '')
          .toLowerCase();
        if (baseWord && !seenGerman.has(baseWord)) {
          seenGerman.add(baseWord);
          uniqueByWord.push(w);
        }
      }

      const nouns = uniqueByWord.filter((w) => !isVerbEntry(w));
      const verbs = uniqueByWord.filter((w) => isVerbEntry(w));
      const mixed50: Word[] = [];
      const maxPairs = 25;
      for (let i = 0; i < maxPairs && mixed50.length < 50; i += 1) {
        if (nouns[i]) mixed50.push(nouns[i]);
        if (verbs[i] && mixed50.length < 50) mixed50.push(verbs[i]);
      }
      if (mixed50.length < 50) {
        const usedIds = new Set(mixed50.map((item) => item.id));
        for (const w of uniqueByWord) {
          if (mixed50.length >= 50) break;
          if (!usedIds.has(w.id)) {
            mixed50.push(w);
            usedIds.add(w.id);
          }
        }
      }

      const distractorUsage = new Map<string, number>();
      const allMeaningPool = shuffleList(validWords);

      return shuffleList(mixed50).map((w) => {
        const cleanAns = cleanText(w.english_meaning);
        const cleanTarget = cleanAns.toLowerCase();
        const wordLvl = getWordCefrLevel(w);
        const targetIsVerb = isVerbEntry(w);

        const sameLevelDifferentKind = shuffleList(
          allMeaningPool.filter(
            (cand) =>
              cand.id !== w.id &&
              getWordCefrLevel(cand) === wordLvl &&
              isVerbEntry(cand) !== targetIsVerb
          )
        );
        const sameLevelAny = shuffleList(
          allMeaningPool.filter(
            (cand) => cand.id !== w.id && getWordCefrLevel(cand) === wordLvl
          )
        );
        const anyLevelPool = shuffleList(
          allMeaningPool.filter((cand) => cand.id !== w.id)
        );

        const candidates = [
          ...sameLevelDifferentKind,
          ...sameLevelAny,
          ...anyLevelPool,
        ];

        const distractors: string[] = [];
        const seen = new Set<string>([cleanTarget]);

        const sortedCandidates = [...candidates].sort((a, b) => {
          const ka = cleanText(a.english_meaning).toLowerCase();
          const kb = cleanText(b.english_meaning).toLowerCase();
          return (distractorUsage.get(ka) || 0) - (distractorUsage.get(kb) || 0);
        });

        for (const cand of sortedCandidates) {
          if (distractors.length >= 4) break;
          const cleaned = cleanText(cand.english_meaning);
          const key = cleaned.toLowerCase();
          if (cleaned && !seen.has(key)) {
            seen.add(key);
            distractors.push(cleaned);
            distractorUsage.set(key, (distractorUsage.get(key) || 0) + 1);
          }
        }

        return {
          id: w.id,
          badge: wordLvl || null,
          subBadge: targetIsVerb ? 'Verb' : 'Nomen / Vocab',
          prompt: `${w.article ? `${w.article} ` : ''}${cleanText(w.german_word)}`,
          example: w.example_sentence ? cleanText(w.example_sentence) : null,
          options: [cleanAns, ...distractors],
          correctAnswer: cleanAns,
          speakText: `${w.article ? `${w.article} ` : ''}${cleanText(w.german_word)}`,
        };
      });
    }

    if (mode === 'grammarQuiz') {
      return filteredGrammarQuestions.map((g) => ({
        id: g.id,
        badge: g.cefr_level,
        subBadge: g.topic,
        prompt: g.question_text,
        options: g.options,
        correctAnswer: g.correct_answer,
        explanation: g.explanation,
        speakText: g.question_text.replace('___', g.correct_answer),
      }));
    }

    if (mode === 'articleQuiz') {
      return nounQuizWords.map((w) => ({
        id: w.id,
        badge: getWordCefrLevel(w) || null,
        subBadge: 'Artikel',
        prompt: `___ ${cleanText(w.german_word)}`,
        subPrompt: !isPlaceholderMeaning(w.english_meaning)
          ? cleanText(w.english_meaning)
          : null,
        example: w.example_sentence ? cleanText(w.example_sentence) : null,
        options: ['der', 'die', 'das'],
        correctAnswer: (w.article || '').toLowerCase(),
        speakText: `${w.article} ${cleanText(w.german_word)}`,
      }));
    }

    if (mode === 'synonymQuiz') {
      const validSyns = allSynonymWords.filter(
        (w) => w.synonyms && !isPlaceholderMeaning(w.synonyms)
      );
      const shuffledSyns = shuffleList(validSyns);

      return shuffledSyns.map((w) => {
        const cleanAns = cleanText(w.synonyms!);
        const cleanTarget = cleanAns.toLowerCase();
        const distractors: string[] = [];
        const seen = new Set<string>([cleanTarget]);

        for (const cand of shuffleList(validSyns)) {
          if (distractors.length >= 3) break;
          if (cand.id === w.id || !cand.synonyms) continue;
          const cleaned = cleanText(cand.synonyms);
          const key = cleaned.toLowerCase();
          if (cleaned && !seen.has(key)) {
            seen.add(key);
            distractors.push(cleaned);
          }
        }

        return {
          id: w.id,
          badge: getWordCefrLevel(w) || null,
          subBadge: 'Synonyme',
          prompt: cleanText(w.german_word),
          subPrompt: !isPlaceholderMeaning(w.english_meaning)
            ? cleanText(w.english_meaning)
            : null,
          example: w.example_sentence ? cleanText(w.example_sentence) : null,
          options: [cleanAns, ...distractors],
          correctAnswer: cleanAns,
          speakText: cleanAns,
        };
      });
    }

    return [];
  }, [
    mode,
    filteredLesenQuestions,
    filteredCoreWords,
    filteredGrammarQuestions,
    nounQuizWords,
    allSynonymWords,
  ]);

  return (
    <main className="min-h-screen bg-slate-50 p-6 sm:p-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4" />
        {/* Header */}
        <header className="mb-8 border-b border-slate-200 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                CEFR A1 – B1 • {coreVocabularyWords.length} Vocabulary •{' '}
                {allSynonymWords.length} Synonyme • {lesenQuestions.length} Lesen
              </span>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                Deutsch Lern-App
              </h1>
            </div>

            <div className="flex flex-wrap gap-1 rounded-xl bg-slate-200/80 p-1 text-xs sm:text-sm font-medium">
              <button
                onClick={() => {
                  setMode('flashcards');
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'flashcards'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Vocabulary ({coreVocabularyWords.length})
              </button>
              <button
                onClick={() => resetQuiz('lesen')}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'lesen'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Lesen ({filteredLesenQuestions.length}/{lesenQuestions.length})
              </button>
              <button
                onClick={() => {
                  setMode('hoeren');
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'hoeren'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hören
              </button>
              <button
                onClick={() => {
                  setMode('sprechen');
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'sprechen'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sprechen
              </button>
              <button
                onClick={() => {
                  setMode('schreiben');
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'schreiben'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Schreiben
              </button>
              <button
                onClick={() => {
                  setMode('synonyms');
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'synonyms'
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Synonyme ({allSynonymWords.length})
              </button>
              <button
                onClick={() => {
                  setMode('grammarNotes');
                  setSearchQuery('');
                }}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'grammarNotes'
                    ? 'bg-white text-amber-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Grammar Notes ({GRAMMAR_NOTES.length})
              </button>
              <button
                onClick={() => resetQuiz('grammarQuiz')}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'grammarQuiz'
                    ? 'bg-white text-amber-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Grammar Test ({filteredGrammarQuestions.length})
              </button>
              <button
                onClick={() => resetQuiz('articleQuiz')}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'articleQuiz'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Article Quiz ({nounQuizWords.length})
              </button>
              <button
                onClick={() => resetQuiz('meaningQuiz')}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'meaningQuiz'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Meaning Quiz ({filteredCoreWords.length})
              </button>
              <button
                onClick={() => resetQuiz('synonymQuiz')}
                className={`rounded-lg px-3 py-2 transition ${
                  mode === 'synonymQuiz'
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Synonym Quiz ({allSynonymWords.length})
              </button>
              {isAdmin && (
                <button
                  onClick={() => setMode('add')}
                  className={`rounded-lg px-3 py-2 transition ${
                    mode === 'add'
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  + Add Word
                </button>
              )}
            </div>
          </div>

          {!isLoggedIn ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">
                Mitgliederbereich – Bitte anmelden
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Melde dich oben mit deinem Konto an oder erstelle ein neues Konto,
                um Vokabeln, Grammatik und Tests zu nutzen.
              </p>
            </div>
          ) : (
            <>
              {/* Filters & Search Bar */}
              {mode !== 'add' && mode !== 'grammarNotes' && (
                <div className="mt-6 space-y-3">
                  {mode !== 'synonyms' && mode !== 'synonymQuiz' && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Level:
                        </span>
                        {['ALL', 'A1', 'A2', 'B1'].map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => {
                              setSelectedLevel(lvl);
                              setSelectedLessonId('ALL');
                              setSelectedGrammarTopic('ALL');
                            }}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                              selectedLevel === lvl
                                ? 'bg-slate-900 text-white'
                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {lvl === 'ALL' ? 'All (A1–B1)' : `CEFR ${lvl}`}
                          </button>
                        ))}
                      </div>

                      {mode === 'flashcards' && (
                        <select
                          value={selectedWordType}
                          onChange={(e) => setSelectedWordType(e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                        >
                          <option value="ALL">All Types (Vocab + Verbs)</option>
                          <option value="reflexive">Reflexive Verbs (sich)</option>
                          <option value="preposition">
                            Verbs + Prepositions
                          </option>
                          <option value="vocabulary">Standard Vocabulary</option>
                        </select>
                      )}

                      {mode === 'grammarQuiz' && (
                        <select
                          value={selectedGrammarTopic}
                          onChange={(e) =>
                            setSelectedGrammarTopic(e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                        >
                          <option value="ALL">All Grammar Topics</option>
                          {grammarTopics.map((topic) => (
                            <option key={topic} value={topic}>
                              {topic}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  {mode === 'flashcards' && (
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={selectedLessonId}
                        onChange={(e) => setSelectedLessonId(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        <option value="ALL">
                          All Lessons ({visibleLessons.length})
                        </option>
                        {visibleLessons.map((lesson) => (
                          <option key={lesson.id} value={String(lesson.id)}>
                            [{lesson.cefr_level}] {lesson.title}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search German word, meaning, preposition..."
                        className="flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-slate-400 focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowAllDetails((prev) => !prev)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {showAllDetails
                          ? 'Hide Meanings'
                          : 'Show All Meanings'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </header>

        {/* MODE: HÖREN */}
        
        {isLoggedIn && mode === 'hoeren' && (
          <HoerenSection
            selectedLevel={selectedLevel}
            extraItems={filteredHoerenItems}
          />
        )}

        {/* MODE: SPRECHEN */}
        {isLoggedIn && mode === 'sprechen' && (
          <SprechenSection selectedLevel={selectedLevel} />
        )}

        {/* MODE: SCHREIBEN */}
        {isLoggedIn && mode === 'schreiben' && (
          <SchreibenSection selectedLevel={selectedLevel} />
        )}
        {/* MODE: A1 & A2 GRAMMAR NOTES */}
        {isLoggedIn && mode === 'grammarNotes' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setNotesLevel(lvl)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                    notesLevel === lvl
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {lvl === 'ALL' ? 'All Notes' : `CEFR ${lvl}`}
                </button>
              ))}
            </div>

            {visibleGrammarNotes.map((note) => (
              <div
                key={note.id}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  {note.cefr_level}
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  {note.title}
                </h2>
                <p className="text-sm text-slate-600">{note.summary}</p>
                <div className="rounded-xl bg-slate-50 p-3 font-mono text-xs text-slate-800">
                  {note.rule}
                </div>
                <div className="space-y-1.5 text-sm">
                  {note.examples.map((ex) => (
                    <div
                      key={ex.de}
                      className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2"
                    >
                      <div>
                        <p className="font-medium text-slate-900">{ex.de}</p>
                        <p className="text-xs text-slate-500">{ex.en}</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => speakGerman(ex.de, e)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        🔊 Listen
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {isLoggedIn && mode === 'flashcards' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCoreWords.map((w) => {
              const isFlipped = showAllDetails || Boolean(flippedIds[w.id]);
              const levelLabel = getWordCefrLevel(w);

              return (
                <div
                  key={w.id}
                  onClick={() => toggleFlip(w.id)}
                  className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {levelLabel && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {levelLabel}
                        </span>
                      )}
                      {w.preposition_case && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                          {w.preposition_case}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) =>
                        speakGerman(
                          w.article
                            ? `${w.article} ${w.german_word}`
                            : w.german_word,
                          e
                        )
                      }
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      🔊
                    </button>
                  </div>

                  <p className="mt-3 text-lg font-bold text-slate-900">
                    {w.article ? `${w.article} ` : ''}
                    {cleanText(w.german_word)}
                  </p>
                  {w.plural_form && (
                    <p className="text-xs text-slate-400">Pl.: {w.plural_form}</p>
                  )}

                  {isFlipped ? (
                    <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
                      <p className="font-semibold text-teal-700">
                        {cleanText(w.english_meaning)}
                      </p>
                      {w.example_sentence && (
                        <p className="text-xs italic text-slate-600">
                          „{cleanText(w.example_sentence)}“
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-slate-400">
                      Click card to reveal meaning
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {isLoggedIn && mode === 'synonyms' && (
          <div className="space-y-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search synonym pairs or meanings..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredSynonymEntries.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900">
                      {cleanText(w.german_word)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) =>
                        speakGerman(w.synonyms || w.german_word, e)
                      }
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-50"
                    >
                      🔊
                    </button>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-purple-700">
                    ≈ {w.synonyms ? cleanText(w.synonyms) : ''}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {cleanText(w.english_meaning)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {isLoggedIn && mode === 'lesen' && lesenError && (
          <p className="mb-2 text-xs text-amber-700">
            Using fallback passage ({lesenError})
          </p>
        )}
        {isLoggedIn && mode === 'grammarQuiz' && grammarError && (
          <p className="mb-2 text-xs text-rose-600">{grammarError}</p>
        )}

        {isLoggedIn &&
          (mode === 'lesen' ||
            mode === 'meaningQuiz' ||
            mode === 'grammarQuiz' ||
            mode === 'articleQuiz' ||
            mode === 'synonymQuiz') && (
            <QuizSection
              title={
                mode === 'lesen'
                  ? 'Lesen Comprehension'
                  : mode === 'meaningQuiz'
                    ? 'Meaning Quiz'
                    : mode === 'grammarQuiz'
                      ? 'Grammar Test'
                      : mode === 'articleQuiz'
                        ? 'Article Quiz'
                        : 'Synonym Quiz'
              }
              defaultLimit={mode === 'meaningQuiz' ? 50 : 15}
              questions={activeQuizQuestions}
              onSpeak={(txt) => speakGerman(txt)}
              onExit={() => setMode('flashcards')}
            />
          )}

        {/* MODE 7: TEACHER FORM TO ADD NEW VOCABULARY OR SYNONYMS */}
        {isLoggedIn && isAdmin && mode === 'add' && (
          <form
            onSubmit={handleAddWord}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-slate-900">
              Add Vocabulary / Verb
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Lesson
                </label>
                <select
                  value={lessonId}
                  onChange={(e) => setLessonId(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      [{l.cefr_level}] {l.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Word Type
                </label>
                <select
                  value={wordType}
                  onChange={(e) => setWordType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="vocabulary">Standard Vocabulary</option>
                  <option value="reflexive">Reflexive Verb (sich)</option>
                  <option value="preposition">Verb + Preposition</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Article
                </label>
                <select
                  value={article}
                  onChange={(e) => setArticle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="der">der</option>
                  <option value="die">die</option>
                  <option value="das">das</option>
                  <option value="none">None (verb/adj/adv)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  German Word *
                </label>
                <input
                  type="text"
                  required
                  value={germanWord}
                  onChange={(e) => setGermanWord(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  English Meaning *
                </label>
                <input
                  type="text"
                  required
                  value={englishMeaning}
                  onChange={(e) => setEnglishMeaning(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Plural Form
                </label>
                <input
                  type="text"
                  value={pluralForm}
                  onChange={(e) => setPluralForm(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Preposition + Case
                </label>
                <input
                  type="text"
                  value={prepositionCase}
                  onChange={(e) => setPrepositionCase(e.target.value)}
                  placeholder="e.g. auf + Akk."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Synonyms
                </label>
                <input
                  type="text"
                  value={synonymsInput}
                  onChange={(e) => setSynonymsInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Example Sentence
              </label>
              <input
                type="text"
                value={exampleSentence}
                onChange={(e) => setExampleSentence(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            {formMessage && (
              <p className="text-sm font-medium text-emerald-700">
                {formMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Word'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}