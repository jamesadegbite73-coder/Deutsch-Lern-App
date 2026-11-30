import { createClient } from '@supabase/supabase-js';
import { Suspense } from 'react';
import AuthGate from './AuthGate';
import DeutschApp from './DeutschApp';
const FALLBACK_LESSONS = [
  {
    id: 1,
    cefr_level: 'A1',
    title: 'Alltag & Gegenstände',
    topic: 'Everyday objects & articles',
  },
  {
    id: 2,
    cefr_level: 'A2',
    title: 'Unterwegs & Kommunikation',
    topic: 'Travel & conversation',
  },
  {
    id: 3,
    cefr_level: 'B1',
    title: 'Beruf & Gesellschaft',
    topic: 'Work & society',
  },
];

const FALLBACK_WORDS = [
  {
    id: 1,
    lesson_id: 1,
    german_word: 'Tisch',
    article: 'der',
    plural_form: 'die Tische',
    english_meaning: 'table',
    synonyms: 'der Esstisch, die Tafel',
    example_sentence: 'Das Buch liegt auf dem Tisch.',
    lessons: { cefr_level: 'A1', title: 'Alltag & Gegenstände' },
  },
  {
    id: 2,
    lesson_id: 1,
    german_word: 'Lampe',
    article: 'die',
    plural_form: 'die Lampen',
    english_meaning: 'lamp',
    synonyms: 'die Leuchte',
    example_sentence: 'Die Lampe brennt am Abend.',
    lessons: { cefr_level: 'A1', title: 'Alltag & Gegenstände' },
  },
  {
    id: 3,
    lesson_id: 1,
    german_word: 'Buch',
    article: 'das',
    plural_form: 'die Bücher',
    english_meaning: 'book',
    synonyms: 'das Werk, der Band',
    example_sentence: 'Ich lese ein deutsches Buch.',
    lessons: { cefr_level: 'A1', title: 'Alltag & Gegenstände' },
  },
  {
    id: 4,
    lesson_id: 2,
    german_word: 'Bahnhof',
    article: 'der',
    plural_form: 'die Bahnhöfe',
    english_meaning: 'train station',
    synonyms: 'die Station, der Hauptbahnhof',
    example_sentence: 'Der Zug kommt pünktlich am Bahnhof an.',
    lessons: { cefr_level: 'A2', title: 'Unterwegs & Kommunikation' },
  },
  {
    id: 5,
    lesson_id: 2,
    german_word: 'Nachricht',
    article: 'die',
    plural_form: 'die Nachrichten',
    english_meaning: 'message / news',
    synonyms: 'die Mitteilung, die Information',
    example_sentence: 'Ich habe deine Nachricht erhalten.',
    lessons: { cefr_level: 'A2', title: 'Unterwegs & Kommunikation' },
  },
  {
    id: 6,
    lesson_id: 3,
    german_word: 'Nachteil',
    article: 'der',
    plural_form: 'die Nachteile',
    english_meaning: 'disadvantage',
    synonyms: 'das Minus, die Schattenseite',
    example_sentence: 'Jede Entscheidung hat Vor- und Nachteile.',
    lessons: { cefr_level: 'B1', title: 'Beruf & Gesellschaft' },
  },
];
async function loadInitialData() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return { words: FALLBACK_WORDS, lessons: FALLBACK_LESSONS };
  }

  try {
    const supabase = createClient(url, key);
    const [{ data: wordsData }, { data: lessonsData }] = await Promise.all([
      supabase.from('vocabulary').select('*'),
      supabase.from('lessons').select('*'),
    ]);

    return {
      words: wordsData && wordsData.length > 0 ? wordsData : FALLBACK_WORDS,
      lessons: lessonsData && lessonsData.length > 0 ? lessonsData : FALLBACK_LESSONS,
    };
  } catch {
    return { words: FALLBACK_WORDS, lessons: FALLBACK_LESSONS };
  }
}
async function DeutschAppLoader() {
  const { words, lessons } = await loadInitialData();

  return (
    <DeutschApp
      initialWords={words}
      lessons={lessons}
      grammarQuestions={[]}
    />
  );
}

export default function HomePage() {
  return (
    <AuthGate>
      <Suspense fallback={<div className="p-6 text-slate-300">Loading German app...</div>}>
        <DeutschAppLoader />
      </Suspense>
    </AuthGate>
  );
}