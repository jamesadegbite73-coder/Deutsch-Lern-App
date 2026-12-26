'use client';

import React, { useEffect, useMemo, useState } from 'react';

export interface HoerenItem {
  id: string;
  level: 'A1' | 'A2' | 'B1';
  title: string;
  audioText: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

const HOEREN_ITEMS: HoerenItem[] = [
  // A1 (10)
  { id: 'h-a1-1', level: 'A1', title: 'Im Café', audioText: 'Guten Tag! Ich hätte gern einen Kaffee und ein Croissant, bitte.', question: 'Was möchte die Person bestellen?', options: ['Einen Kaffee und ein Croissant', 'Einen Tee und ein Brötchen', 'Ein Wasser und einen Kuchen', 'Zwei Bier und Pizza'], correctAnswer: 'Einen Kaffee und ein Croissant' },
  { id: 'h-a1-2', level: 'A1', title: 'Am Bahnhof', audioText: 'Der Zug nach Hamburg fährt heute um 14:15 Uhr von Gleis 6 ab.', question: 'Von welchem Gleis fährt der Zug ab?', options: ['Gleis 2', 'Gleis 4', 'Gleis 6', 'Gleis 9'], correctAnswer: 'Gleis 6' },
  { id: 'h-a1-3', level: 'A1', title: 'Uhrzeit', audioText: 'Entschuldigung, wie spät ist es? Es ist jetzt Viertel vor acht.', question: 'Wie spät ist es?', options: ['7:45 Uhr', '8:15 Uhr', '7:15 Uhr', '8:45 Uhr'], correctAnswer: '7:45 Uhr' },
  { id: 'h-a1-4', level: 'A1', title: 'Im Supermarkt', audioText: 'Die Tomaten kosten heute zwei Euro fünfzig das Kilo.', question: 'Was kosten die Tomaten?', options: ['1,50 Euro', '2,50 Euro', '3,00 Euro', '2,15 Euro'], correctAnswer: '2,50 Euro' },
  { id: 'h-a1-5', level: 'A1', title: 'Telefonnummer', audioText: 'Meine Nummer ist null eins sieben zwei, vier fünf sechs, sieben acht.', question: 'Wie beginnt die Telefonnummer?', options: ['0172', '0152', '0162', '0176'], correctAnswer: '0172' },
  { id: 'h-a1-6', level: 'A1', title: 'Wetter', audioText: 'Heute ist es kalt und es regnet den ganzen Nachmittag.', question: 'Wie ist das Wetter am Nachmittag?', options: ['Sonnig und warm', 'Kalt und regnerisch', 'Windig und trocken', 'Es schneit stark'], correctAnswer: 'Kalt und regnerisch' },
  { id: 'h-a1-7', level: 'A1', title: 'Geburtstag', audioText: 'Ich habe am zwölften Mai Geburtstag und feiere mit meiner Familie.', question: 'Wann hat die Person Geburtstag?', options: ['Am 2. Mai', 'Am 12. Mai', 'Am 20. Mai', 'Am 12. März'], correctAnswer: 'Am 12. Mai' },
  { id: 'h-a1-8', level: 'A1', title: 'Adresse', audioText: 'Ich wohne in der Berliner Straße Nummer vierzehn in Köln.', question: 'In welcher Stadt wohnt die Person?', options: ['Berlin', 'Hamburg', 'Köln', 'München'], correctAnswer: 'Köln' },
  { id: 'h-a1-9', level: 'A1', title: 'Arbeit', audioText: 'Mein Bruder arbeitet als Lehrer in einer Schule im Zentrum.', question: 'Was ist der Bruder von Beruf?', options: ['Arzt', 'Lehrer', 'Koch', 'Ingenieur'], correctAnswer: 'Lehrer' },
  { id: 'h-a1-10', level: 'A1', title: 'Im Restaurant', audioText: 'Haben Sie noch einen Tisch für zwei Personen frei? Ja, gern am Fenster.', question: 'Für wie viele Personen ist der Tisch?', options: ['Eine Person', 'Zwei Personen', 'Drei Personen', 'Vier Personen'], correctAnswer: 'Zwei Personen' },
  // A2 (10)
  { id: 'h-a2-1', level: 'A2', title: 'Arzttermin verschieben', audioText: 'Hallo Frau Weber, ich kann am Dienstag leider nicht kommen. Können wir den Termin auf Donnerstag um zehn Uhr verschieben?', question: 'Wann möchte die Person den Termin haben?', options: ['Dienstag um 10:00 Uhr', 'Donnerstag um 10:00 Uhr', 'Freitag um 14:00 Uhr', 'Montag um 08:00 Uhr'], correctAnswer: 'Donnerstag um 10:00 Uhr' },
  { id: 'h-a2-2', level: 'A2', title: 'Einkaufen', audioText: 'Wir brauchen heute noch Brot, Milch und Äpfel. Käse haben wir noch genug im Kühlschrank.', question: 'Was müssen sie noch kaufen?', options: ['Käse und Butter', 'Brot, Milch und Äpfel', 'Fleisch und Reis', 'Nur Milch'], correctAnswer: 'Brot, Milch und Äpfel' },
  { id: 'h-a2-3', level: 'A2', title: 'Verspätung', audioText: 'Achtung, die S-Bahn Richtung Flughafen hat wegen Bauarbeiten etwa zwanzig Minuten Verspätung.', question: 'Warum hat die S-Bahn Verspätung?', options: ['Wegen eines Unfalls', 'Wegen Bauarbeiten', 'Wegen des Wetters', 'Wegen zu vieler Fahrgäste'], correctAnswer: 'Wegen Bauarbeiten' },
  { id: 'h-a2-4', level: 'A2', title: 'Sprachkurs', audioText: 'Der Deutschkurs A2 findet immer montags und mittwochs von achtzehn bis zwanzig Uhr statt.', question: 'Wie oft pro Woche findet der Kurs statt?', options: ['Einmal', 'Zweimal', 'Dreimal', 'Jeden Tag'], correctAnswer: 'Zweimal' },
  { id: 'h-a2-5', level: 'A2', title: 'Paket', audioText: 'Guten Tag, ich habe ein Paket für Herrn Müller. Da er nicht da ist, gebe ich es bei der Nachbarin im zweiten Stock ab.', question: 'Wo ist das Paket jetzt?', options: ['Bei Herrn Müller', 'Bei der Nachbarin im 2. Stock', 'Im Büro', 'Bei der Post'], correctAnswer: 'Bei der Nachbarin im 2. Stock' },
  { id: 'h-a2-6', level: 'A2', title: 'Wochenende', audioText: 'Am Samstag fahren wir an den See und am Sonntag besuchen wir unsere Großeltern auf dem Land.', question: 'Was machen sie am Sonntag?', options: ['An den See fahren', 'Ins Kino gehen', 'Die Großeltern besuchen', 'Zu Hause bleiben'], correctAnswer: 'Die Großeltern besuchen' },
  { id: 'h-a2-7', level: 'A2', title: 'Hotel', audioText: 'Das Frühstück gibt es von sieben bis halb zehn im Erdgeschoss. Der Check-out ist um elf Uhr.', question: 'Bis wann kann man frühstücken?', options: ['Bis 9:00 Uhr', 'Bis 9:30 Uhr', 'Bis 10:30 Uhr', 'Bis 11:00 Uhr'], correctAnswer: 'Bis 9:30 Uhr' },
  { id: 'h-a2-8', level: 'A2', title: 'Sport', audioText: 'Früher bin ich oft gejoggt, aber seit meinem Umzug gehe ich lieber zweimal pro Woche schwimmen.', question: 'Welchen Sport macht die Person jetzt?', options: ['Joggen', 'Fußball', 'Schwimmen', 'Tennis'], correctAnswer: 'Schwimmen' },
  { id: 'h-a2-9', level: 'A2', title: 'Kleidung', audioText: 'Die Jacke gefällt mir sehr gut, aber Größe M ist mir zu eng. Haben Sie sie auch in Größe L?', question: 'Was ist das Problem mit der Jacke?', options: ['Sie ist zu teuer', 'Sie ist zu eng', 'Die Farbe gefällt nicht', 'Sie ist kaputt'], correctAnswer: 'Sie ist zu eng' },
  { id: 'h-a2-10', level: 'A2', title: 'Öffnungszeiten', audioText: 'Die Apotheke hat heute bis zwanzig Uhr geöffnet. Am Wochenende gibt es einen Notdienst.', question: 'Wann schließt die Apotheke heute?', options: ['Um 18:00 Uhr', 'Um 19:00 Uhr', 'Um 20:00 Uhr', 'Um 22:00 Uhr'], correctAnswer: 'Um 20:00 Uhr' },
  // B1 (10)
  { id: 'h-b1-1', level: 'B1', title: 'Homeoffice und Teamarbeit', audioText: 'Seit wir zweimal pro Woche im Homeoffice arbeiten, sparen viele Kollegen Fahrzeit, aber wir planen längere Meetings für den Austausch im Team.', question: 'Was ist laut der Aussage ein Vorteil des Homeoffices?', options: ['Keine Meetings mehr', 'Man spart Fahrzeit', 'Man arbeitet weniger Stunden', 'Kein Team-Austausch nötig'], correctAnswer: 'Man spart Fahrzeit' },
  { id: 'h-b1-2', level: 'B1', title: 'Wohnung mieten', audioText: 'Die Wohnung liegt zwar zentral und hat einen schönen Balkon, doch die Nebenkosten sind ziemlich hoch.', question: 'Was ist der Nachteil der Wohnung?', options: ['Sie liegt zu weit draußen', 'Sie hat keinen Balkon', 'Die Nebenkosten sind hoch', 'Sie ist zu klein für eine Person'], correctAnswer: 'Die Nebenkosten sind hoch' },
  { id: 'h-b1-3', level: 'B1', title: 'Weiterbildung', audioText: 'Obwohl der Online-Kurs viel Zeit kostet, lohnt er sich, weil man das Zertifikat für viele Bewerbungen braucht.', question: 'Warum lohnt sich der Kurs laut Sprecher?', options: ['Er ist kostenlos', 'Er dauert nur eine Stunde', 'Das Zertifikat hilft bei Bewerbungen', 'Man bekommt sofort einen Urlaub'], correctAnswer: 'Das Zertifikat hilft bei Bewerbungen' },
  { id: 'h-b1-4', level: 'B1', title: 'Umweltschutz', audioText: 'Viele Bürger verzichten öfter auf das Auto und nutzen öffentliche Verkehrsmittel, um die Luft in der Innenstadt zu verbessern.', question: 'Welches Ziel haben die Bürger?', options: ['Schneller zur Arbeit fahren', 'Die Luft in der Innenstadt verbessern', 'Mehr Parkplätze bauen', 'Neue Autos kaufen'], correctAnswer: 'Die Luft in der Innenstadt verbessern' },
  { id: 'h-b1-5', level: 'B1', title: 'Bewerbungsgespräch', audioText: 'Bitte bringen Sie zum Gespräch Ihren aktuellen Lebenslauf sowie Kopien Ihrer letzten Arbeitszeugnisse mit.', question: 'Was soll der Bewerber mitbringen?', options: ['Nur seinen Ausweis', 'Lebenslauf und Kopien der Arbeitszeugnisse', 'Ein Foto vom Büro', 'Einen Arbeitsvertrag'], correctAnswer: 'Lebenslauf und Kopien der Arbeitszeugnisse' },
  { id: 'h-b1-6', level: 'B1', title: 'Reiseplanung', audioText: 'Wenn wir den Flug schon drei Monate vorher buchen, bekommen wir deutlich günstigere Preise als kurz vor den Ferien.', question: 'Wie kann man Geld sparen?', options: ['Mit dem Taxi fahren', 'Den Flug früh buchen', 'Erst am Flughafen buchen', 'Ohne Gepäck fliegen'], correctAnswer: 'Den Flug früh buchen' },
  { id: 'h-b1-7', level: 'B1', title: 'Gesunde Ernährung', audioText: 'Es reicht nicht aus, nur weniger Zucker zu essen. Wichtig sind auch regelmäßige Bewegung und genug Schlaf.', question: 'Was gehört noch zu einem gesunden Lebensstil?', options: ['Bewegung und genug Schlaf', 'Viel Kaffee trinken', 'Nur abends essen', 'Lange arbeiten'], correctAnswer: 'Bewegung und genug Schlaf' },
  { id: 'h-b1-8', level: 'B1', title: 'Kundenservice', audioText: 'Es tut uns leid, dass die Lieferung beschädigt angekommen ist. Wir schicken Ihnen heute noch kostenlos Ersatz.', question: 'Wie löst die Firma das Problem?', options: ['Sie verlangt doppelten Preis', 'Sie schickt kostenlos Ersatz', 'Sie schließt das Konto', 'Sie bittet um Geduld bis nächstes Jahr'], correctAnswer: 'Sie schickt kostenlos Ersatz' },
  { id: 'h-b1-9', level: 'B1', title: 'Nachbarschaft', audioText: 'Seit die neue Familie eingezogen ist, organisieren wir einmal im Monat ein gemeinsames Abendessen im Hof.', question: 'Was hat sich im Haus verändert?', options: ['Alle sind ausgezogen', 'Es gibt ein monatliches gemeinsames Abendessen', 'Der Hof wurde geschlossen', 'Es gibt keinen Aufzug mehr'], correctAnswer: 'Es gibt ein monatliches gemeinsames Abendessen' },
  { id: 'h-b1-10', level: 'B1', title: 'Digitalisierung', audioText: 'Digitale Werkzeuge erleichtern den Alltag zwar enorm, aber man sollte bewusst Pausen vom Bildschirm einlegen.', question: 'Was empfiehlt die Person?', options: ['Alle Geräte abschaffen', 'Den ganzen Tag online bleiben', 'Bewusst Pausen vom Bildschirm machen', 'Nur nachts arbeiten'], correctAnswer: 'Bewusst Pausen vom Bildschirm machen' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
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

export default function HoerenSection({
  selectedLevel = 'ALL',
  extraItems = [],
}: {
  selectedLevel?: string;
  extraItems?: HoerenItem[];
}) {
  const items = useMemo(() => {
    const combined = [...HOEREN_ITEMS, ...extraItems];
    const base =
      !selectedLevel || selectedLevel === 'ALL'
        ? combined
        : combined.filter((i) => i.level === selectedLevel);
    const list = base.length > 0 ? base : combined;
    return list.map((item) => ({
      ...item,
      options: shuffleArray(item.options),
    }));
  }, [selectedLevel, extraItems]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [skippedIndices, setSkippedIndices] = useState<number[]>([]);
  const [reviewingSkipped, setReviewingSkipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [speed, setSpeed] = useState<number>(0.92);

  function resetSession() {
    setCurrentIndex(0);
    setAnswers({});
    setSkippedIndices([]);
    setReviewingSkipped(false);
    setFinished(false);
    setElapsedSeconds(0);
    setTimerRunning(true);
  }

  useEffect(() => {
    resetSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLevel, extraItems.length]);

  useEffect(() => {
    if (!timerRunning || finished) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, finished]);

  function playAudio(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = speed;
    window.speechSynthesis.speak(utterance);
  }

  const current = items[currentIndex];
  const selectedChoice = answers[currentIndex];
  const isAnswered = Boolean(selectedChoice);

  const score = useMemo(() => {
    return items.reduce((acc, item, idx) => {
      return answers[idx] === item.correctAnswer ? acc + 1 : acc;
    }, 0);
  }, [items, answers]);

  function moveToNextUnanswered(updatedSkipped: number[], fromIndex: number) {
    for (let i = fromIndex + 1; i < items.length; i += 1) {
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

  function handleSelect(opt: string) {
    if (isAnswered || !current) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: opt }));
    setSkippedIndices((prev) => prev.filter((i) => i !== currentIndex));
  }

  function handleSkip() {
    if (!current || isAnswered) return;
    const updatedSkipped = Array.from(new Set([...skippedIndices, currentIndex]));
    setSkippedIndices(updatedSkipped);
    moveToNextUnanswered(updatedSkipped, currentIndex);
  }

  function handleNextOrFinish() {
    const unanswered = items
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

  if (finished) {
    const total = items.length;
    const accuracy = Math.round((score / total) * 100);
    return (
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Hören Completed
          </span>
          <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            ⏱ Time: {formatTime(elapsedSeconds)}
          </span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          Score: {score} / {total} ({accuracy}%)
        </h2>
        <button
          type="button"
          onClick={resetSession}
          className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Play Again
        </button>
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
            Audio <strong>{currentIndex + 1}</strong> of{' '}
            <strong>{items.length}</strong>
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
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
            title="Audio speed"
          >
            <option value={0.8}>0.8x Slow</option>
            <option value={0.92}>Normal</option>
            <option value={1.1}>1.1x Fast</option>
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
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
            {current.level} • {current.title}
          </span>
          <button
            type="button"
            onClick={() => playAudio(current.audioText)}
            className="rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
          >
            🔊 Play Audio
          </button>
        </div>
        <p className="mt-3 text-lg font-bold text-slate-900">
          {current.question}
        </p>
        {isAnswered && (
          <p className="mt-2 text-xs italic text-slate-600">
            Transkript: „{current.audioText}“
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {current.options.map((opt) => {
          const chosen = selectedChoice === opt;
          const isRight = opt === current.correctAnswer;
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
              onClick={() => handleSelect(opt)}
              className={`rounded-xl border p-3.5 text-left text-sm transition ${style}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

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
          {Object.keys(answers).length === items.length
            ? 'Finish Quiz'
            : 'Next Question'}
        </button>
      </div>
    </div>
  );
}