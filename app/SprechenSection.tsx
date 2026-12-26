'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export interface SprechenPrompt {
  id: number | string;
  cefr_level: 'A1' | 'A2' | 'B1' | string;
  title: string;
  task_type: string;
  prompt_de: string;
  prompt_en: string;
  sample_answer_de: string;
  useful_phrases?: string[];
}

interface SprechenSectionProps {
  selectedLevel: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

const SPRECHEN_A1_20: SprechenPrompt[] = [
  {
    id: 'sp-a1-01',
    cefr_level: 'A1',
    title: 'Sich kurz vorstellen',
    task_type: 'Vorstellung',
    prompt_de: 'Stellen Sie sich kurz vor: Wie heißen Sie, woher kommen Sie und wo wohnen Sie?',
    prompt_en: 'Introduce yourself briefly: What is your name, where are you from, and where do you live?',
    sample_answer_de: 'Ich heiße Pelumi, komme aus Nigeria und wohne in Lagos.',
    useful_phrases: ['Ich heiße ...', 'Ich komme aus ...', 'Ich wohne in ...'],
  },
  {
    id: 'sp-a1-02',
    cefr_level: 'A1',
    title: 'Hobbys und Freizeit',
    task_type: 'Präsentation',
    prompt_de: 'Erzählen Sie kurz: Was machen Sie gern in Ihrer Freizeit und wann?',
    prompt_en: 'Say briefly: What do you like doing in your free time and when?',
    sample_answer_de: 'In meiner Freizeit lese ich gern und höre Musik. Am Wochenende spiele ich oft Fußball.',
    useful_phrases: ['In meiner Freizeit ...', 'Ich mache gern ...', 'Am Wochenende ...'],
  },
  {
    id: 'sp-a1-03',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Kaffee trinken',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Planen Sie zusammen ein Treffen im Café: Wann treffen Sie sich und was möchten Sie trinken?',
    prompt_en: 'Plan a café meetup together: When will you meet and what would you like to drink?',
    sample_answer_de: 'Treffen wir uns am Freitag um 16 Uhr im Café? Ich möchte einen Kaffee und ein Stück Kuchen.',
    useful_phrases: ['Wann hast du Zeit?', 'Treffen wir uns um ...?', 'Ich möchte ...'],
  },
  {
    id: 'sp-a1-04',
    cefr_level: 'A1',
    title: 'Meine Familie',
    task_type: 'Präsentation',
    prompt_de: 'Berichten Sie kurz über Ihre Familie: Wer gehört dazu und was machen die Personen?',
    prompt_en: 'Report briefly on your family: Who is in it and what do they do?',
    sample_answer_de: 'Meine Familie ist nicht sehr groß. Mein Bruder studiert und meine Schwester arbeitet im Büro.',
    useful_phrases: ['Das ist mein/meine ...', 'Er/Sie arbeitet als ...', 'Er/Sie studiert ...'],
  },
  {
    id: 'sp-a1-05',
    cefr_level: 'A1',
    title: 'Einkaufen auf dem Markt',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie kaufen zusammen für das Abendessen ein. Sagen Sie, was Sie brauchen und wie viel.',
    prompt_en: 'You are shopping together for dinner. Say what you need and how much.',
    sample_answer_de: 'Wir brauchen Brot, Käse und zwei Tomaten. Kaufst du bitte auch Wasser?',
    useful_phrases: ['Wir brauchen ...', 'Wie viel kostet ...?', 'Kaufst du bitte ...?'],
  },
  {
    id: 'sp-a1-06',
    cefr_level: 'A1',
    title: 'Mein Tagesablauf',
    task_type: 'Präsentation',
    prompt_de: 'Erzählen Sie über Ihren Tag: Wann stehen Sie auf, wann arbeiten oder lernen Sie?',
    prompt_en: 'Talk about your day: When do you get up, when do you work or study?',
    sample_answer_de: 'Ich stehe um 7 Uhr auf, frühstücke und lerne von 9 bis 13 Uhr Deutsch.',
    useful_phrases: ['Um ... Uhr stehe ich auf.', 'Dann frühstücke ich.', 'Am Abend ...'],
  },
  {
    id: 'sp-a1-07',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Lernzeit',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie möchten zusammen Deutsch lernen. Machen Sie einen Vorschlag für Tag und Uhrzeit.',
    prompt_en: 'You want to study German together. Suggest a day and time.',
    sample_answer_de: 'Lernen wir am Mittwoch um 17 Uhr zusammen? Wir können Wörter und Grammatik üben.',
    useful_phrases: ['Lernen wir zusammen?', 'Passt dir ...?', 'Wir können ... üben.'],
  },
  {
    id: 'sp-a1-08',
    cefr_level: 'A1',
    title: 'Lieblingsessen',
    task_type: 'Präsentation',
    prompt_de: 'Was ist Ihr Lieblingsessen? Was essen Sie gern zum Frühstück oder Mittagessen?',
    prompt_en: 'What is your favorite food? What do you like to eat for breakfast or lunch?',
    sample_answer_de: 'Mein Lieblingsessen ist Reis mit Gemüse. Zum Frühstück esse ich gern Brot und Ei.',
    useful_phrases: ['Mein Lieblingsessen ist ...', 'Ich esse gern ...', 'Ich trinke ...'],
  },
  {
    id: 'sp-a1-09',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Kino oder Park',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Planen Sie den Samstagnachmittag: Ins Kino gehen oder in den Park?',
    prompt_en: 'Plan Saturday afternoon: Go to the cinema or to the park?',
    sample_answer_de: 'Das Wetter ist schön. Gehen wir in den Park oder ins Kino? Ich gehe gern in den Park.',
    useful_phrases: ['Gehen wir ...?', 'Ich finde ... gut.', 'Was meinst du?'],
  },
  {
    id: 'sp-a1-10',
    cefr_level: 'A1',
    title: 'Meine Wohnung / Mein Zimmer',
    task_type: 'Präsentation',
    prompt_de: 'Beschreiben Sie kurz Ihr Zimmer oder Ihre Wohnung: Welche Möbel gibt es?',
    prompt_en: 'Describe your room or apartment briefly: What furniture is there?',
    sample_answer_de: 'Mein Zimmer ist hell. Dort gibt es ein Bett, einen Schreibtisch, einen Stuhl und einen Schrank.',
    useful_phrases: ['Mein Zimmer ist ...', 'Es gibt ...', 'Der Tisch steht ...'],
  },
  {
    id: 'sp-a1-11',
    cefr_level: 'A1',
    title: 'Sprachen lernen',
    task_type: 'Präsentation',
    prompt_de: 'Welche Sprachen sprechen Sie und warum lernen Sie Deutsch?',
    prompt_en: 'Which languages do you speak and why are you learning German?',
    sample_answer_de: 'Ich spreche Englisch und Deutsch. Ich lerne Deutsch für Studium und Beruf.',
    useful_phrases: ['Ich spreche ...', 'Ich lerne Deutsch, weil ...', 'Ein bisschen ...'],
  },
  {
    id: 'sp-a1-12',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Geburtstagsparty',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie planen eine kleine Geburtstagsfeier. Fragen Sie nach Getränken, Essen und Musik.',
    prompt_en: 'You are planning a small birthday party. Ask about drinks, food, and music.',
    sample_answer_de: 'Wir machen eine Party. Wer bringt Getränke mit und wer macht Musik?',
    useful_phrases: ['Wer bringt ... mit?', 'Wir brauchen ...', 'Wann beginnt die Party?'],
  },
  {
    id: 'sp-a1-13',
    cefr_level: 'A1',
    title: 'Verkehrsmittel im Alltag',
    task_type: 'Präsentation',
    prompt_de: 'Wie fahren Sie zur Arbeit, zur Uni oder in die Stadt? Wie lange dauert es?',
    prompt_en: 'How do you travel to work, university, or town? How long does it take?',
    sample_answer_de: 'Ich fahre oft mit dem Bus. Die Fahrt dauert ungefähr dreißig Minuten.',
    useful_phrases: ['Ich fahre mit dem/der ...', 'Ich gehe zu Fuß.', 'Es dauert ... Minuten.'],
  },
  {
    id: 'sp-a1-14',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Einkaufsliste',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie kochen zusammen Nudeln. Einigen Sie sich auf die Zutaten.',
    prompt_en: 'You are cooking pasta together. Agree on the ingredients.',
    sample_answer_de: 'Für Nudeln brauchen wir Tomatensoße, Käse und Zwiebeln. Hast du schon Nudeln?',
    useful_phrases: ['Für ... brauchen wir ...', 'Hast du ...?', 'Perfekt, das machen wir.'],
  },
  {
    id: 'sp-a1-15',
    cefr_level: 'A1',
    title: 'Das Wetter heute',
    task_type: 'Präsentation',
    prompt_de: 'Wie ist das Wetter heute und welches Wetter mögen Sie?',
    prompt_en: 'How is the weather today and what weather do you like?',
    sample_answer_de: 'Heute ist es warm und sonnig. Ich mag warmes Wetter, aber nicht zu heiß.',
    useful_phrases: ['Heute ist es ...', 'Die Sonne scheint.', 'Ich mag ... Wetter.'],
  },
  {
    id: 'sp-a1-16',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Sport am Abend',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie möchten heute Abend Sport machen. Schlagen Sie eine Aktivität und Uhrzeit vor.',
    prompt_en: 'You want to do sports this evening. Suggest an activity and time.',
    sample_answer_de: 'Hast du heute um 18 Uhr Zeit für Sport? Wir können laufen gehen.',
    useful_phrases: ['Hast du heute Zeit?', 'Wir können ...', 'Um ... Uhr?'],
  },
  {
    id: 'sp-a1-17',
    cefr_level: 'A1',
    title: 'Arbeit oder Studium',
    task_type: 'Präsentation',
    prompt_de: 'Was machen Sie beruflich oder was studieren Sie? Was gefällt Ihnen daran?',
    prompt_en: 'What do you do for work or what do you study? What do you like about it?',
    sample_answer_de: 'Ich studiere Informatik. Das Thema ist interessant und macht mir Spaß.',
    useful_phrases: ['Ich arbeite als ...', 'Ich studiere ...', 'Das macht mir Spaß.'],
  },
  {
    id: 'sp-a1-18',
    cefr_level: 'A1',
    title: 'Gemeinsam planen: Geschenk kaufen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie suchen ein Geschenk für einen Freund. Machen Sie zwei Ideen.',
    prompt_en: 'You are looking for a gift for a friend. Make two ideas.',
    sample_answer_de: 'Was schenken wir ihm? Ein Buch oder eine Tasse? Ein Buch ist gut.',
    useful_phrases: ['Was schenken wir ...?', 'Wie wäre es mit ...?', 'Das kostet ...'],
  },
  {
    id: 'sp-a1-19',
    cefr_level: 'A1',
    title: 'Im Restaurant bestellen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie sitzen im Restaurant und bestellen zusammen. Was nehmen Sie?',
    prompt_en: 'You are sitting in a restaurant and ordering together. What are you having?',
    sample_answer_de: 'Ich nehme die Suppe und ein Wasser. Was nimmst du?',
    useful_phrases: ['Ich nehme ...', 'Was nimmst du?', 'Die Rechnung, bitte.'],
  },
  {
    id: 'sp-a1-20',
    cefr_level: 'A1',
    title: 'Pläne für das Wochenende',
    task_type: 'Präsentation',
    prompt_de: 'Was machen Sie am nächsten Wochenende? Erzählen Sie kurz.',
    prompt_en: 'What are you doing next weekend? Tell briefly.',
    sample_answer_de: 'Am Wochenende schlafe ich lange, besuche Freunde und mache Hausaufgaben.',
    useful_phrases: ['Am Samstag ...', 'Am Sonntag ...', 'Ich möchte ...'],
  },
];

const SPRECHEN_A2_20: SprechenPrompt[] = [
  {
    id: 'sp-a2-01',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Wochenendausflug',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Planen Sie zusammen einen Ausflug für das Wochenende: Wohin fahren Sie, wie kommen Sie hin und was machen Sie dort?',
    prompt_en: 'Plan a weekend trip together: Where are you going, how do you get there, and what do you do there?',
    sample_answer_de: 'Wir könnten am Sonntag an den See fahren. Mit dem Zug sind wir schnell da und können spazieren gehen.',
    useful_phrases: ['Wir könnten ...', 'Wie kommen wir hin?', 'Was hältst du davon?'],
  },
  {
    id: 'sp-a2-02',
    cefr_level: 'A2',
    title: 'Präsentation: Mein letzter Urlaub',
    task_type: 'Präsentation',
    prompt_de: 'Berichten Sie über Ihren letzten Urlaub oder eine Reise: Wo waren Sie, wie war das Wetter und was hat Ihnen gefallen?',
    prompt_en: 'Report on your last vacation or trip: Where were you, how was the weather, and what did you like?',
    sample_answer_de: 'Letztes Jahr war ich in einer neuen Stadt. Das Wetter war angenehm und mir hat das Essen besonders gut gefallen.',
    useful_phrases: ['Letztes Jahr war ich ...', 'Besonders gut hat mir ... gefallen.', 'Es war sehr ...'],
  },
  {
    id: 'sp-a2-03',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Ein Abendessen organisieren',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie möchten Freunde zum Essen einladen. Besprechen Sie das Menü, die Einkäufe und die Aufgaben.',
    prompt_en: 'You want to invite friends for dinner. Discuss the menu, shopping, and tasks.',
    sample_answer_de: 'Ich koche Reis und Hähnchen. Kannst du den Salat machen und Getränke besorgen?',
    useful_phrases: ['Ich kümmere mich um ...', 'Kannst du ... übernehmen?', 'Das klingt super.'],
  },
  {
    id: 'sp-a2-04',
    cefr_level: 'A2',
    title: 'Präsentation: Digitale Geräte im Alltag',
    task_type: 'Präsentation',
    prompt_de: 'Welche digitalen Geräte nutzen Sie täglich und wofür? Was ist praktisch daran?',
    prompt_en: 'Which digital devices do you use daily and for what? What is practical about them?',
    sample_answer_de: 'Ich benutze jeden Tag meinen Laptop und mein Smartphone zum Lernen und Schreiben. Das spart viel Zeit.',
    useful_phrases: ['Im Alltag nutze ich ...', 'Das ist praktisch, weil ...', 'Ich brauche es für ...'],
  },
  {
    id: 'sp-a2-05',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Gemeinsam kochen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie wollen zusammen ein Gericht kochen. Machen Sie Vorschläge und klären Sie, wer was mitbringt.',
    prompt_en: 'You want to cook a dish together. Make suggestions and clarify who brings what.',
    sample_answer_de: 'Machen wir zusammen Gemüsepfanne? Ich bringe das Gemüse mit, wenn du Öl und Gewürze hast.',
    useful_phrases: ['Machen wir zusammen ...?', 'Ich bringe ... mit.', 'Passt das für dich?'],
  },
  {
    id: 'sp-a2-06',
    cefr_level: 'A2',
    title: 'Präsentation: Gesund leben',
    task_type: 'Präsentation',
    prompt_de: 'Was tun Sie für Ihre Gesundheit? Sprechen Sie über Bewegung, Schlaf und Ernährung.',
    prompt_en: 'What do you do for your health? Talk about exercise, sleep, and nutrition.',
    sample_answer_de: 'Für meine Gesundheit trinke ich genug Wasser, gehe regelmäßig spazieren und schlafe etwa sieben Stunden.',
    useful_phrases: ['Für meine Gesundheit ...', 'Regelmäßig ...', 'Mir ist wichtig, dass ...'],
  },
  {
    id: 'sp-a2-07',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Umzug oder Zimmer aufräumen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie helfen einem Freund beim Umzug oder Zimmerumbau. Planen Sie Zeit und Aufgaben.',
    prompt_en: 'You are helping a friend move or rearrange a room. Plan the time and tasks.',
    sample_answer_de: 'Am Samstag um 10 Uhr habe ich Zeit. Zuerst können wir die Kartons tragen und danach die Möbel stellen.',
    useful_phrases: ['Zuerst können wir ...', 'Danach ...', 'Wann fangen wir an?'],
  },
  {
    id: 'sp-a2-08',
    cefr_level: 'A2',
    title: 'Präsentation: Wohnen in der Stadt oder auf dem Land',
    task_type: 'Präsentation',
    prompt_de: 'Vergleichen Sie kurz das Leben in der Stadt und auf dem Land. Wo wohnen Sie lieber und warum?',
    prompt_en: 'Briefly compare living in the city and in the countryside. Where do you prefer to live and why?',
    sample_answer_de: 'In der Stadt gibt es viele Geschäfte und gute Verbindungen, aber es ist oft laut. Ich wohne trotzdem gern in der Stadt.',
    useful_phrases: ['In der Stadt gibt es ...', 'Aber es ist oft ...', 'Ich wohne lieber ..., weil ...'],
  },
  {
    id: 'sp-a2-09',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Lernplan für die Prüfung',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie bereiten sich zusammen auf eine Deutschprüfung vor. Vereinbaren Sie Themen, Tage und Dauer.',
    prompt_en: 'You are preparing together for a German exam. Agree on topics, days, and duration.',
    sample_answer_de: 'Lass uns jeden Dienstag und Donnerstag eine Stunde üben. Zuerst machen wir Hören und dann Sprechen.',
    useful_phrases: ['Lass uns ... üben.', 'Wie lange sollen wir ...?', 'Das ist ein guter Plan.'],
  },
  {
    id: 'sp-a2-10',
    cefr_level: 'A2',
    title: 'Präsentation: Ein wichtiger Tag in meinem Leben',
    task_type: 'Präsentation',
    prompt_de: 'Erzählen Sie von einem besonderen Tag: Was ist passiert und warum war der Tag wichtig für Sie?',
    prompt_en: 'Tell about a special day: What happened and why was the day important to you?',
    sample_answer_de: 'Ein besonderer Tag war mein erster Arbeitstag im Praktikum. Ich war nervös, aber am Ende sehr zufrieden.',
    useful_phrases: ['Ein besonderer Tag war ...', 'Zuerst war ich ..., aber ...', 'Am Ende ...'],
  },
  {
    id: 'sp-a2-11',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Ein Fest oder eine Feier organisieren',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie planen ein kleines Fest mit Kollegen oder Freunden. Klären Sie Ort, Einladungen und Essen.',
    prompt_en: 'You are planning a small celebration with colleagues or friends. Clarify location, invitations, and food.',
    sample_answer_de: 'Wir könnten das Fest im Gemeinschaftsraum feiern. Ich schreibe die Einladungen, wenn du Snacks organisierst.',
    useful_phrases: ['Wir könnten ... feiern.', 'Ich schreibe ...', 'Sollen wir auch ...?'],
  },
  {
    id: 'sp-a2-12',
    cefr_level: 'A2',
    title: 'Präsentation: Einkaufen — online oder im Geschäft?',
    task_type: 'Präsentation',
    prompt_de: 'Kaufen Sie lieber im Geschäft oder online ein? Nennen Sie Vorteile und einen Nachteil.',
    prompt_en: 'Do you prefer shopping in a store or online? Mention advantages and one disadvantage.',
    sample_answer_de: 'Im Geschäft kann ich Sachen sofort anprobieren. Online ist es bequem, aber der Versand dauert manchmal länger.',
    useful_phrases: ['Ich kaufe lieber ... ein.', 'Ein Vorteil ist, dass ...', 'Manchmal dauert es ...'],
  },
  {
    id: 'sp-a2-13',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Ferienwohnung oder Hotel buchen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie suchen zusammen eine Unterkunft für eine Reise. Vergleichen Sie Preis, Lage und Ausstattung.',
    prompt_en: 'You are looking together for accommodation for a trip. Compare price, location, and amenities.',
    sample_answer_de: 'Diese Ferienwohnung ist günstiger als das Hotel und liegt nah am Zentrum. Sollen wir sie buchen?',
    useful_phrases: ['... ist günstiger als ...', 'Es liegt nah an ...', 'Sollen wir das nehmen?'],
  },
  {
    id: 'sp-a2-14',
    cefr_level: 'A2',
    title: 'Präsentation: Mein Lieblingsbuch, Film oder Musikstil',
    task_type: 'Präsentation',
    prompt_de: 'Stellen Sie ein Buch, einen Film oder einen Musikstil kurz vor: Worum geht es und warum mögen Sie es?',
    prompt_en: 'Briefly present a book, movie, or music style: What is it about and why do you like it?',
    sample_answer_de: 'Ich höre gern ruhige Musik beim Lernen. Sie hilft mir, mich zu konzentrieren und zu entspannen.',
    useful_phrases: ['Ich höre/sehe/lese gern ...', 'Es hilft mir, ...', 'Mir gefällt besonders ...'],
  },
  {
    id: 'sp-a2-15',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Einen Termin verschieben',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie können einen geplanten Treffpunkt nicht einhalten. Schlagen Sie einen neuen Termin und Ort vor.',
    prompt_en: 'You cannot make a planned meeting. Suggest a new time and place.',
    sample_answer_de: 'Entschuldigung, am Donnerstag klappt es bei mir doch nicht. Geht es bei dir am Freitag um 15 Uhr?',
    useful_phrases: ['Entschuldigung, bei mir klappt es ...', 'Geht es bei dir ...?', 'Alternativ können wir ...'],
  },
  {
    id: 'sp-a2-16',
    cefr_level: 'A2',
    title: 'Präsentation: Sprachen lernen mit Apps oder Kursen',
    task_type: 'Präsentation',
    prompt_de: 'Wie lernen Sie am besten eine neue Sprache? Sprechen Sie über Apps, Unterricht und Alltag.',
    prompt_en: 'How do you best learn a new language? Talk about apps, classes, and everyday life.',
    sample_answer_de: 'Ich lerne mit Apps und im Unterricht. Am besten merke ich mir Wörter, wenn ich sie in Sätzen benutze.',
    useful_phrases: ['Am besten lerne ich ...', 'Mir hilft es, wenn ...', 'Im Alltag ...'],
  },
  {
    id: 'sp-a2-17',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Sport und Bewegung am Wochenende',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie möchten am Wochenende zusammen Sport treiben. Einigen Sie sich auf Sportart, Zeit und Treffpunkt.',
    prompt_en: 'You want to do sports together on the weekend. Agree on the sport, time, and meeting point.',
    sample_answer_de: 'Wollen wir am Samstagmorgen joggen gehen? Wir können uns um 8 Uhr am Eingang treffen.',
    useful_phrases: ['Wollen wir ... gehen?', 'Treffen wir uns um ...?', 'Wie klingt das?'],
  },
  {
    id: 'sp-a2-18',
    cefr_level: 'A2',
    title: 'Präsentation: Pünktlichkeit und Zeitmanagement',
    task_type: 'Präsentation',
    prompt_de: 'Wie gehen Sie mit Zeit um? Sind Sie pünktlich und wie planen Sie Ihre Aufgaben?',
    prompt_en: 'How do you handle time? Are you punctual and how do you plan your tasks?',
    sample_answer_de: 'Pünktlichkeit ist mir wichtig. Ich schreibe mir morgens eine kurze Liste, was ich erledigen möchte.',
    useful_phrases: ['... ist mir wichtig.', 'Ich plane meine Aufgaben ...', 'So vergesse ich nichts.'],
  },
  {
    id: 'sp-a2-19',
    cefr_level: 'A2',
    title: 'Gemeinsam planen: Ein kleines Projekt vorbereiten',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie sollen zusammen ein kurzes Projekt für den Kurs vorbereiten. Verteilen Sie die Aufgaben.',
    prompt_en: 'You need to prepare a short project together for the course. Divide up the tasks.',
    sample_answer_de: 'Ich suche die Informationen heraus und mache die Notizen. Du kannst die Beispiele vorbereiten.',
    useful_phrases: ['Ich übernehme ...', 'Du kannst ...', 'Wann sprechen wir noch einmal?'],
  },
  {
    id: 'sp-a2-20',
    cefr_level: 'A2',
    title: 'Präsentation: Mein Berufswunsch oder Studienziel',
    task_type: 'Präsentation',
    prompt_de: 'Welche Ziele haben Sie für Ihre Ausbildung, Ihr Studium oder Ihren Beruf?',
    prompt_en: 'What goals do you have for your training, studies, or career?',
    sample_answer_de: 'Ich möchte meine Fähigkeiten in Softwareentwicklung verbessern und später in einem internationalen Team arbeiten.',
    useful_phrases: ['Mein Ziel ist es, ...', 'Ich möchte später ...', 'Dafür lerne ich ...'],
  },
];

const SPRECHEN_B1_20: SprechenPrompt[] = [
  {
    id: 'sp-b1-01',
    cefr_level: 'B1',
    title: 'Präsentation: Vor- und Nachteile von Online-Lernen',
    task_type: 'Präsentation',
    prompt_de: 'Berichten Sie über Ihre Erfahrungen mit Online-Lernen: Welche Vorteile und Nachteile sehen Sie und welches Fazit ziehen Sie?',
    prompt_en: 'Report on your experiences with online learning: What advantages and disadvantages do you see, and what conclusion do you draw?',
    sample_answer_de: 'Ein großer Vorteil von Online-Lernen ist die zeitliche und örtliche Flexibilität. Andererseits fällt der direkte Kontakt manchmal schwerer. Insgesamt halte ich es für eine sinnvolle Ergänzung.',
    useful_phrases: ['Ein großer Vorteil besteht darin, dass ...', 'Andererseits ...', 'Zusammenfassend lässt sich sagen ...'],
  },
  {
    id: 'sp-b1-02',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Einen Workshop oder Infoabend organisieren',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Planen Sie gemeinsam einen Infoabend für neue Kursteilnehmer: Zielgruppe, Programm, Raum/Technik und Werbung.',
    prompt_en: 'Plan an info evening for new course participants together: target audience, program, room/tech, and promotion.',
    sample_answer_de: 'Ich schlage vor, dass wir zuerst kurz den Ablauf erklären und danach Fragen beantworten. Ich kümmere mich um die Präsentation, wenn du den Raum und die Technik prüfst.',
    useful_phrases: ['Ich schlage vor, dass ...', 'Wäre es nicht sinnvoll, ...?', 'Damit bin ich einverstanden.'],
  },
  {
    id: 'sp-b1-03',
    cefr_level: 'B1',
    title: 'Präsentation: Ehrenamt und gesellschaftliches Engagement',
    task_type: 'Präsentation',
    prompt_de: 'Welche Rolle spielt ehrenamtliche Arbeit in der Gesellschaft? Welche Erfahrungen oder Ideen haben Sie dazu?',
    prompt_en: 'What role does voluntary work play in society? What experiences or ideas do you have regarding this?',
    sample_answer_de: 'Ehrenamt stärkt den Zusammenhalt in der Gemeinschaft und vermittelt wertvolle Erfahrungen. Selbst wenn man wenig Zeit hat, kann man durch Nachhilfe oder Hilfsaktionen viel bewirken.',
    useful_phrases: ['Meiner Meinung nach ...', 'Einerseits ..., andererseits ...', 'Es ist wichtig, dass ...'],
  },
  {
    id: 'sp-b1-04',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Ein Budget für eine Gruppenreise festlegen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie planen eine Reise mit mehreren Personen bei begrenztem Budget. Diskutieren Sie Prioritäten bei Unterkunft, Verpflegung und Aktivitäten.',
    prompt_en: 'You are planning a trip with several people on a limited budget. Discuss priorities for accommodation, meals, and activities.',
    sample_answer_de: 'Wenn wir selbst kochen, sparen wir Geld für Ausflüge. Wir sollten auf jeden Fall ein Tagesbudget festlegen, damit niemand überfordert wird.',
    useful_phrases: ['Wir sollten darauf achten, dass ...', 'Statt ... könnten wir ...', 'Lass uns einen Kompromiss finden.'],
  },
  {
    id: 'sp-b1-05',
    cefr_level: 'B1',
    title: 'Präsentation: Nachhaltigkeit im Alltag',
    task_type: 'Präsentation',
    prompt_de: 'Was bedeutet Nachhaltigkeit für Sie im Alltag? Nennen Sie konkrete Beispiele und Herausforderungen.',
    prompt_en: 'What does sustainability mean to you in everyday life? Give concrete examples and challenges.',
    sample_answer_de: 'Nachhaltigkeit bedeutet für mich, Ressourcen bewusst zu nutzen, zum Beispiel durch weniger Plastik und Stromsparen. Eine Herausforderung ist oft der höhere Preis bei manchen Produkten.',
    useful_phrases: ['Darunter verstehe ich ...', 'Ein konkretes Beispiel ist ...', 'Eine Herausforderung liegt darin, dass ...'],
  },
  {
    id: 'sp-b1-06',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Eine Wohngemeinschaft (WG) gründen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie möchten zusammen eine WG gründen. Vereinbaren Sie Regeln zu Putzplan, Kosten, Ruhezeiten und Gästen.',
    prompt_en: 'You want to start a shared apartment (WG) together. Agree on rules for cleaning schedules, costs, quiet hours, and guests.',
    sample_answer_de: 'Damit es keinen Streit gibt, brauchen wir klare Regeln für die Küche und die Nebenkosten. Wie wäre es mit einem wöchentlichen Putzplan?',
    useful_phrases: ['Damit es keine Missverständnisse gibt, ...', 'Wie wäre es, wenn ...?', 'Das klingt fair.'],
  },
  {
    id: 'sp-b1-07',
    cefr_level: 'B1',
    title: 'Präsentation: Work-Life-Balance und Stressbewältigung',
    task_type: 'Präsentation',
    prompt_de: 'Warum ist eine gute Balance zwischen Arbeit/Studium und Erholung wichtig? Wie gehen Sie mit Stress um?',
    prompt_en: 'Why is a good balance between work/study and rest important? How do you deal with stress?',
    sample_answer_de: 'Ohne Pausen lässt die Konzentration nach und die Motivation sinkt. Mir hilft es, Aufgaben zu priorisieren und nach der Arbeit bewusst abzuschalten.',
    useful_phrases: ['Auf Dauer führt das zu ...', 'Mir hilft es, ...', 'Deshalb finde ich es wichtig, ...'],
  },
  {
    id: 'sp-b1-08',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Ein Abschiedsgeschenk und eine Feier für einen Kollegen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Ein Kollege oder Kursfreund verlässt das Team. Planen Sie gemeinsam das Geschenk, die Karte und den Ablauf der Abschiedsrunde.',
    prompt_en: 'A colleague or classmate is leaving the team. Plan the gift, card, and schedule of the farewell gathering together.',
    sample_answer_de: 'Wir könnten ein persönliches Geschenk sammeln und eine Karte mit Unterschriften gestalten. Wann passt es allen für einen kurzen Umtrunk?',
    useful_phrases: ['Wir könnten ... sammeln.', 'Wer kümmert sich um ...?', 'Passt das allen?'],
  },
  {
    id: 'sp-b1-09',
    cefr_level: 'B1',
    title: 'Präsentation: Künstliche Intelligenz in Bildung und Beruf',
    task_type: 'Präsentation',
    prompt_de: 'Wie verändert Künstliche Intelligenz das Lernen und Arbeiten? Welche Chancen und Risiken sehen Sie?',
    prompt_en: 'How is artificial intelligence changing learning and work? What opportunities and risks do you see?',
    sample_answer_de: 'KI kann beim Erklären von Themen und beim Strukturieren von Texten unterstützen. Gleichzeitig muss man Ergebnisse kritisch prüfen und selbstständig denken bleiben.',
    useful_phrases: ['Eine Chance sehe ich darin, dass ...', 'Gleichzeitig besteht das Risiko, dass ...', 'Man sollte kritisch prüfen, ...'],
  },
  {
    id: 'sp-b1-10',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Einen Konflikt oder ein Problem im Team lösen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'In einem Gruppenprojekt gibt es Verzögerungen bei den Aufgaben. Besprechen Sie Ursachen, neue Fristen und Unterstützung.',
    prompt_en: 'There are delays with tasks in a group project. Discuss causes, new deadlines, and support.',
    sample_answer_de: 'Anstatt uns zu ärgern, sollten wir schauen, wo es hakt. Ich kann einen Teil übernehmen, wenn wir die Abgabe auf Freitag verschieben.',
    useful_phrases: ['Anstatt ... sollten wir ...', 'Wo genau liegt das Problem?', 'Können wir das so festlegen?'],
  },
  {
    id: 'sp-b1-11',
    cefr_level: 'B1',
    title: 'Präsentation: Mobilität in großen Städten',
    task_type: 'Präsentation',
    prompt_de: 'Welche Verkehrsprobleme gibt es in Großstädten und welche Lösungen halten Sie für realistisch?',
    prompt_en: 'What traffic problems exist in large cities and which solutions do you consider realistic?',
    sample_answer_de: 'Staus und volle Busse kosten viel Zeit und belasten die Umwelt. Bessere öffentliche Verkehrsmittel und flexible Arbeitszeiten könnten die Situation verbessern.',
    useful_phrases: ['Ein häufiges Problem ist ...', 'Das könnte dazu beitragen, dass ...', 'Meiner Erfahrung nach ...'],
  },
  {
    id: 'sp-b1-12',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Eine Spenden- oder Hilfsaktion organisieren',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie möchten eine Sach- oder Spendenaktion für einen guten Zweck organisieren. Klären Sie Ziel, Sammelstelle, Zeitraum und Helfer.',
    prompt_en: 'You want to organize a donation or aid campaign for a good cause. Clarify goal, collection point, timeframe, and helpers.',
    sample_answer_de: 'Wir könnten zwei Wochen lang Bücher und Kleidung sammeln. Ich erstelle den Aushang, wenn du den Transport organisierst.',
    useful_phrases: ['Unser Ziel sollte sein, ...', 'Bis wann sollen wir ...?', 'Ich übernehme gerne ...'],
  },
  {
    id: 'sp-b1-13',
    cefr_level: 'B1',
    title: 'Präsentation: Mehrsprachigkeit und interkulturelle Erfahrungen',
    task_type: 'Präsentation',
    prompt_de: 'Welche Vorteile hat es, mehrere Sprachen zu sprechen und Menschen aus anderen Kulturen kennenzulernen?',
    prompt_en: 'What advantages does it have to speak several languages and get to know people from other cultures?',
    sample_answer_de: 'Wer mehrere Sprachen spricht, versteht andere Perspektiven leichter und findet oft leichter Anschluss im Studium oder Beruf. Missverständnisse lassen sich schneller klären.',
    useful_phrases: ['Das eröffnet neue Möglichkeiten, weil ...', 'Man lernt andere Perspektiven kennen.', 'Im beruflichen Kontext ...'],
  },
  {
    id: 'sp-b1-14',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Einen gemeinsamen Lern- oder Projektplan erstellen',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie müssen bis nächsten Monat ein gemeinsames Ziel erreichen. Legen Sie Meilensteine, regelmäßige Treffen und Verantwortlichkeiten fest.',
    prompt_en: 'You must achieve a shared goal by next month. Set milestones, regular meetings, and responsibilities.',
    sample_answer_de: 'Lass uns jede Woche ein festes Zwischenziel setzen und am Sonntag kurz prüfen, wie weit wir sind.',
    useful_phrases: ['Als nächsten Schritt sollten wir ...', 'Bis zum ... möchten wir ...', 'Passt dieser Zeitplan für dich?'],
  },
  {
    id: 'sp-b1-15',
    cefr_level: 'B1',
    title: 'Präsentation: Konsumverhalten und Werbung',
    task_type: 'Präsentation',
    prompt_de: 'Wie beeinflusst Werbung unsere Kaufentscheidungen? Wie gehen Sie selbst mit Angeboten und Werbung um?',
    prompt_en: 'How does advertising influence our purchasing decisions? How do you handle offers and advertising yourself?',
    sample_answer_de: 'Werbung weckt oft Wünsche, die wir vorher gar nicht hatten. Ich warte meistens einen Tag vor größeren Käufen und vergleiche Preise.',
    useful_phrases: ['Werbung sorgt dafür, dass ...', 'Ich gehe so vor, dass ...', 'Bevor ich etwas kaufe, ...'],
  },
  {
    id: 'sp-b1-16',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Ein Kultur- oder Freizeitprogramm für Gäste gestalten',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Besucher aus dem Ausland kommen für zwei Tage zu Besuch. Planen Sie ein abwechslungsreiches Programm mit Pausen.',
    prompt_en: 'Visitors from abroad are coming for two days. Plan a varied program with breaks.',
    sample_answer_de: 'Am ersten Tag zeigen wir die Stadt und essen zusammen, am zweiten Tag machen wir etwas Ruhigeres, damit es nicht zu stressig wird.',
    useful_phrases: ['Es wäre schön, wenn wir ...', 'Wir sollten auch Pausen einplanen.', 'Was hältst du von diesem Vorschlag?'],
  },
  {
    id: 'sp-b1-17',
    cefr_level: 'B1',
    title: 'Präsentation: Lebenslanges Lernen und Weiterbildung',
    task_type: 'Präsentation',
    prompt_de: 'Warum ist Weiterbildung heute so wichtig? Welche Fähigkeiten möchten Sie in den nächsten Jahren ausbauen?',
    prompt_en: 'Why is continuing education so important today? Which skills would you like to expand in the coming years?',
    sample_answer_de: 'Viele Berufe verändern sich schnell, deshalb bleibt man durch Weiterbildung flexibel. Ich möchte meine Sprachkenntnisse und meine technischen Fähigkeiten weiter vertiefen.',
    useful_phrases: ['In einer sich schnell verändernden Welt ...', 'Ich möchte meine Kenntnisse in ... vertiefen.', 'Das ist besonders wichtig, weil ...'],
  },
  {
    id: 'sp-b1-18',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Regeln für einen gemeinsamen Arbeits- oder Lernraum',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Mehrere Personen teilen sich einen Lern- oder Arbeitsraum. Einigen Sie sich auf Regeln zu Lautstärke, Ordnung und Pausen.',
    prompt_en: 'Several people share a study or workspace. Agree on rules for noise level, tidiness, and breaks.',
    sample_answer_de: 'Für konzentriertes Arbeiten brauchen wir Ruhephasen, aber auch einen Bereich für kurze Gespräche. Außerdem sollte jeder seinen Platz abends aufräumen.',
    useful_phrases: ['Uns ist wichtig, dass ...', 'Für Gespräche könnten wir ...', 'Sind wir uns da einig?'],
  },
  {
    id: 'sp-b1-19',
    cefr_level: 'B1',
    title: 'Präsentation: Medienkonsum und Nachrichten im Alltag',
    task_type: 'Präsentation',
    prompt_de: 'Woher informieren Sie sich über aktuelle Themen und wie gehen Sie mit Fehlinformationen um?',
    prompt_en: 'Where do you get information about current topics and how do you deal with misinformation?',
    sample_answer_de: 'Ich lese Nachrichten aus unterschiedlichen Quellen und vergleiche Meldungen, bevor ich etwas glaube oder teile.',
    useful_phrases: ['Ich informiere mich über ...', 'Wichtig ist, Quellen zu vergleichen.', 'Dabei fällt mir auf, dass ...'],
  },
  {
    id: 'sp-b1-20',
    cefr_level: 'B1',
    title: 'Gemeinsam planen: Eine Abschlusspräsentation vorbereiten',
    task_type: 'Gemeinsam planen',
    prompt_de: 'Sie müssen gemeinsam eine Präsentation halten. Klären Sie Gliederung, Folien, Redeanteile und Probezeiten.',
    prompt_en: 'You have to give a presentation together. Clarify outline, slides, speaking parts, and rehearsal times.',
    sample_answer_de: 'Ich übernehme die Einleitung und das Fazit, du den Hauptteil. Danach proben wir den Ablauf zweimal zusammen.',
    useful_phrases: ['Die Gliederung könnte so aussehen: ...', 'Wer übernimmt welchen Teil?', 'Wann proben wir zusammen?'],
  },
];

const FALLBACK_SPRECHEN: SprechenPrompt[] = [
  ...SPRECHEN_A1_20,
  ...SPRECHEN_A2_20,
  ...SPRECHEN_B1_20,
];

export default function SprechenSection({ selectedLevel }: SprechenSectionProps) {
  const [prompts, setPrompts] = useState<SprechenPrompt[]>(FALLBACK_SPRECHEN);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showSample, setShowSample] = useState(false);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);

  const supabase = useMemo(() => {
    if (!supabaseUrl || !supabaseKey) return null;
    return createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPrompts() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('sprechen_prompts')
        .select('*')
        .range(0, 999);
      if (!active || error || !Array.isArray(data) || data.length === 0) return;
      setPrompts(data);
    }
    loadPrompts();
    return () => {
      active = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supabase]);

  const filteredPrompts = useMemo(() => {
    if (!selectedLevel || selectedLevel === 'ALL') return prompts;
    return prompts.filter(
      (p) => p.cefr_level?.toUpperCase() === selectedLevel.toUpperCase()
    );
  }, [prompts, selectedLevel]);

  useEffect(() => {
    setCurrentIndex(0);
    setShowSample(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [selectedLevel]);

  const currentPrompt = filteredPrompts[currentIndex];

  function speakGerman(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    const germanVoice = window.speechSynthesis
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith('de'));
    if (germanVoice) utterance.voice = germanVoice;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  if (!currentPrompt) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
        No Sprechen tasks found for level <strong>{selectedLevel}</strong>.
      </div>
    );
  }

  const key = String(currentPrompt.id);
  const isCompleted = Boolean(completedIds[key]);
  const completedCount = filteredPrompts.filter(
    (p) => completedIds[String(p.id)]
  ).length;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          Task <strong>{currentIndex + 1}</strong> of{' '}
          <strong>{filteredPrompts.length}</strong> • Completed:{' '}
          <strong className="text-teal-700">
            {completedCount}/{filteredPrompts.length}
          </strong>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setShowSample(false);
              setCurrentIndex((i) => Math.max(0, i - 1));
            }}
            disabled={currentIndex === 0}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setShowSample(false);
              setCurrentIndex((i) =>
                Math.min(filteredPrompts.length - 1, i + 1)
              );
            }}
            disabled={currentIndex === filteredPrompts.length - 1}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
            {currentPrompt.cefr_level}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {currentPrompt.task_type}
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          {currentPrompt.title}
        </h2>
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="font-medium text-slate-900">{currentPrompt.prompt_de}</p>
        <p className="text-sm text-slate-600">{currentPrompt.prompt_en}</p>
      </div>

      {currentPrompt.useful_phrases && currentPrompt.useful_phrases.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Helpful Redemittel
          </p>
          <div className="flex flex-wrap gap-2">
            {currentPrompt.useful_phrases.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => speakGerman(phrase)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                🔊 {phrase}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="button"
          onClick={
            isSpeaking
              ? stopSpeech
              : () => speakGerman(currentPrompt.sample_answer_de)
          }
          className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          {isSpeaking ? 'Stop Sample Audio' : 'Listen to Model Answer'}
        </button>

        <button
          type="button"
          onClick={() => setShowSample((s) => !s)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {showSample ? 'Hide Model Answer' : 'Show Model Answer'}
        </button>

        <button
          type="button"
          onClick={() =>
            setCompletedIds((prev) => ({ ...prev, [key]: !prev[key] }))
          }
          className={`rounded-xl border px-3.5 py-2 text-sm font-medium ${
            isCompleted
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {isCompleted ? '✓ Practiced' : 'Mark as Practiced'}
        </button>
      </div>

      {showSample && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm text-slate-800">
          <p className="text-xs font-semibold uppercase text-emerald-800">
            Beispielantwort
          </p>
          <p className="mt-1 leading-relaxed">{currentPrompt.sample_answer_de}</p>
        </div>
      )}
    </div>
  );
}