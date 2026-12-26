'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

export interface SchreibenQuestion {
  id: number | string;
  cefr_level: 'A1' | 'A2' | 'B1' | string;
  title: string;
  task_type: string;
  scenario_de: string;
  bullet_points: string[];
  target_words: number;
  model_answer_de: string;
}

interface SchreibenSectionProps {
  selectedLevel: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

const GERMAN_CHARS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];

const SCHREIBEN_A1_20: SchreibenQuestion[] = [
  {
    id: 'sc-a1-01',
    cefr_level: 'A1',
    title: 'Einladung zum Geburtstag',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie möchten Ihren Freund Lukas zu Ihrem Geburtstag einladen.',
    bullet_points: [
      'Warum schreiben Sie?',
      'Wann und wo beginnt die Feier?',
      'Was soll Lukas mitbringen?',
    ],
    target_words: 40,
    model_answer_de:
      'Lieber Lukas,\nam Samstag habe ich Geburtstag und mache eine kleine Feier bei mir zu Hause. Es beginnt um 18 Uhr. Bring bitte ein Getränk mit!\nViele Grüße\nPelumi',
  },
  {
    id: 'sc-a1-02',
    cefr_level: 'A1',
    title: 'Nachricht an die Mitbewohnerin / den Mitbewohner',
    task_type: 'Kurze Notiz',
    scenario_de: 'Sie sind heute Nachmittag nicht zu Hause und schreiben eine kurze Nachricht.',
    bullet_points: [
      'Wo sind Sie heute Nachmittag?',
      'Wann kommen Sie zurück?',
      'Welche Bitte haben Sie?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo,\nich bin heute Nachmittag in der Bibliothek und lerne Deutsch. Um 19 Uhr bin ich zurück. Kannst du bitte Brot kaufen?\nDanke und bis später!',
  },
  {
    id: 'sc-a1-03',
    cefr_level: 'A1',
    title: 'Im Deutschkurs fehlen',
    task_type: 'Kurze E-Mail',
    scenario_de: 'Sie können morgen nicht zum Deutschkurs kommen und schreiben Ihrer Lehrerin / Ihrem Lehrer.',
    bullet_points: [
      'Warum können Sie nicht kommen?',
      'Welcher Tag ist es?',
      'Fragen Sie nach den Hausaufgaben.',
    ],
    target_words: 40,
    model_answer_de:
      'Guten Tag,\nmorgen kann ich leider nicht zum Kurs kommen, weil ich einen Termin habe. Was sind die Hausaufgaben für nächste Woche?\nVielen Dank\nPelumi',
  },
  {
    id: 'sc-a1-04',
    cefr_level: 'A1',
    title: 'Verabredung zum Kaffee',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie möchten sich mit einer Freundin zum Kaffee treffen.',
    bullet_points: [
      'Was möchten Sie zusammen machen?',
      'Wann haben Sie Zeit?',
      'Wo möchten Sie sich treffen?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Sara,\nhast du am Freitag um 16 Uhr Zeit? Wir können zusammen ins Café am Markt gehen und Kaffee trinken.\nBis bald!',
  },
  {
    id: 'sc-a1-05',
    cefr_level: 'A1',
    title: 'Hilfe beim Einkaufen',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie gehen einkaufen und fragen einen Freund, ob er etwas braucht.',
    bullet_points: [
      'Wohin gehen Sie jetzt?',
      'Was fragen Sie Ihren Freund?',
      'Wann sind Sie wieder da?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Tom,\nich gehe jetzt in den Supermarkt. Brauchst du Milch, Obst oder Wasser? In einer Stunde bin ich zurück.\nGruß',
  },
  {
    id: 'sc-a1-06',
    cefr_level: 'A1',
    title: 'Vorstellung im Sprachkurs',
    task_type: 'Kurzer Text',
    scenario_de: 'Stellen Sie sich in einem neuen Sprachkurs kurz vor.',
    bullet_points: [
      'Wie heißen Sie und wie alt sind Sie?',
      'Woher kommen Sie und wo wohnen Sie?',
      'Was sind Ihre Hobbys?',
    ],
    target_words: 45,
    model_answer_de:
      'Hallo, ich heiße Pelumi. Ich komme aus Nigeria und wohne jetzt hier. Meine Hobbys sind Lesen, Musik hören und Sport.',
  },
  {
    id: 'sc-a1-07',
    cefr_level: 'A1',
    title: 'Zu spät kommen',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie kommen heute 20 Minuten zu spät zu einem Treffen.',
    bullet_points: [
      'Entschuldigen Sie sich kurz.',
      'Warum kommen Sie zu spät?',
      'Wann sind Sie da?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo,\nentschuldigung, der Bus hat Verspätung. Ich komme ungefähr zwanzig Minuten später. Bis gleich!',
  },
  {
    id: 'sc-a1-08',
    cefr_level: 'A1',
    title: 'Mein Wochenende',
    task_type: 'Kurzer Text',
    scenario_de: 'Schreiben Sie kurz, was Sie am Wochenende machen.',
    bullet_points: [
      'Was machen Sie am Samstag?',
      'Was machen Sie am Sonntag?',
      'Was gefällt Ihnen besonders?',
    ],
    target_words: 45,
    model_answer_de:
      'Am Samstag räume ich mein Zimmer auf und treffe Freunde. Am Sonntag koche ich gern und lerne ein bisschen Deutsch. Das Wochenende ist schön.',
  },
  {
    id: 'sc-a1-09',
    cefr_level: 'A1',
    title: 'Zimmer oder Wohnung suchen',
    task_type: 'Kurze E-Mail',
    scenario_de: 'Sie schreiben an eine Vermieterin / einen Vermieter wegen eines Zimmers.',
    bullet_points: [
      'Warum schreiben Sie?',
      'Stellen Sie eine Frage zum Zimmer oder Preis.',
      'Wann haben Sie Zeit für eine Besichtigung?',
    ],
    target_words: 45,
    model_answer_de:
      'Guten Tag,\nich suche ein Zimmer und habe Ihre Anzeige gesehen. Wie hoch ist die Miete? Am Donnerstag habe ich ab 15 Uhr Zeit.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a1-10',
    cefr_level: 'A1',
    title: 'Ein Buch oder einen Stift ausleihen',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie fragen eine Kollegin / einen Kollegen nach einem Wörterbuch oder Stift.',
    bullet_points: [
      'Was brauchen Sie?',
      'Wofür brauchen Sie es?',
      'Wann geben Sie es zurück?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Anna,\nkann ich bitte kurz dein Wörterbuch für die Übung haben? Ich gebe es dir in der Pause zurück. Danke!',
  },
  {
    id: 'sc-a1-11',
    cefr_level: 'A1',
    title: 'Urlaubsgrüße schicken',
    task_type: 'Kurze Nachricht / Postkarte',
    scenario_de: 'Sie schreiben eine kurze Nachricht aus dem Urlaub an einen Freund.',
    bullet_points: [
      'Wo sind Sie?',
      'Wie ist das Wetter?',
      'Was machen Sie dort?',
    ],
    target_words: 40,
    model_answer_de:
      'Lieber Paul,\nviele Grüße aus der Stadt! Das Wetter ist sonnig und warm. Heute gehe ich ins Museum und esse gut. Bis bald!',
  },
  {
    id: 'sc-a1-12',
    cefr_level: 'A1',
    title: 'Zusammen lernen',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie möchten mit einem Kurskollegen zusammen lernen.',
    bullet_points: [
      'Was möchten Sie lernen?',
      'Wann passt es?',
      'Wo treffen Sie sich?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Jonas,\nsollen wir am Mittwoch um 17 Uhr zusammen Deutsch lernen? Wir können in der Bibliothek oder online lernen.',
  },
  {
    id: 'sc-a1-13',
    cefr_level: 'A1',
    title: 'Mein Tagesablauf',
    task_type: 'Kurzer Text',
    scenario_de: 'Beschreiben Sie kurz Ihren Tag von morgens bis abends.',
    bullet_points: [
      'Wann stehen Sie auf?',
      'Was machen Sie am Vormittag und Nachmittag?',
      'Was machen Sie am Abend?',
    ],
    target_words: 45,
    model_answer_de:
      'Ich stehe um 7 Uhr auf und frühstücke. Am Vormittag arbeite oder lerne ich. Am Abend sehe ich fern und gehe um 22 Uhr ins Bett.',
  },
  {
    id: 'sc-a1-14',
    cefr_level: 'A1',
    title: 'Ein Geschenk kaufen',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie planen zusammen mit einer Freundin ein Geschenk für einen Freund.',
    bullet_points: [
      'Für wen ist das Geschenk?',
      'Welche Idee haben Sie?',
      'Fragen Sie nach ihrer Meinung.',
    ],
    target_words: 40,
    model_answer_de:
      'Hallo Lena,\nMax hat bald Geburtstag. Was schenken wir ihm? Ich finde ein Buch oder eine Tasse gut. Was meinst du?',
  },
  {
    id: 'sc-a1-15',
    cefr_level: 'A1',
    title: 'Einen Termin bestätigen oder absagen',
    task_type: 'Kurze E-Mail',
    scenario_de: 'Sie antworten auf eine Einladung zu einem Treffen.',
    bullet_points: [
      'Bedanken Sie sich für die Einladung.',
      'Sagen Sie, ob Sie kommen können.',
      'Schreiben Sie einen freundlichen Gruß.',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Mia,\nvielen Dank für die Einladung! Ich komme gern am Samstag um 15 Uhr. Ich freue mich schon.\nViele Grüße',
  },
  {
    id: 'sc-a1-16',
    cefr_level: 'A1',
    title: 'Meine Familie',
    task_type: 'Kurzer Text',
    scenario_de: 'Schreiben Sie kurz über Ihre Familie.',
    bullet_points: [
      'Wie groß ist Ihre Familie?',
      'Wer gehört dazu?',
      'Wo wohnen die Familienmitglieder?',
    ],
    target_words: 45,
    model_answer_de:
      'Meine Familie hat vier Personen: meine Eltern, mein Bruder und ich. Wir wohnen in der Stadt. Mein Bruder studiert und meine Eltern arbeiten.',
  },
  {
    id: 'sc-a1-17',
    cefr_level: 'A1',
    title: 'Sport am Abend',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie fragen einen Freund, ob er heute Abend Sport machen möchte.',
    bullet_points: [
      'Welche Sportart schlagen Sie vor?',
      'Wann möchten Sie starten?',
      'Wo treffen Sie sich?',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Ben,\nhast du heute um 18 Uhr Zeit? Wir können im Park laufen gehen. Treffen wir uns am Eingang?',
  },
  {
    id: 'sc-a1-18',
    cefr_level: 'A1',
    title: 'Lieblingsessen und Getränke',
    task_type: 'Kurzer Text',
    scenario_de: 'Schreiben Sie, was Sie gern essen und trinken.',
    bullet_points: [
      'Was essen Sie gern zum Frühstück?',
      'Was ist Ihr Lieblingsessen?',
      'Was trinken Sie gern?',
    ],
    target_words: 40,
    model_answer_de:
      'Zum Frühstück esse ich gern Brot und ein Ei. Mein Lieblingsessen ist Reis mit Gemüse. Ich trinke gern Wasser und Tee.',
  },
  {
    id: 'sc-a1-19',
    cefr_level: 'A1',
    title: 'Nach dem Weg fragen',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie möchten zu einem Freund fahren und fragen nach dem Weg.',
    bullet_points: [
      'Wann kommen Sie an?',
      'Wie fahren Sie (Bus, Bahn, Auto)?',
      'Fragen Sie nach der Adresse oder Haltestelle.',
    ],
    target_words: 40,
    model_answer_de:
      'Hallo Tim,\nich fahre gleich mit dem Bus los und bin in 25 Minuten da. Welche Haltestelle ist nah bei dir?',
  },
  {
    id: 'sc-a1-20',
    cefr_level: 'A1',
    title: 'Dankeschön für Hilfe',
    task_type: 'Kurze Nachricht',
    scenario_de: 'Sie bedanken sich bei jemandem für Hilfe.',
    bullet_points: [
      'Wofür bedanken Sie sich?',
      'Wie hat die Person geholfen?',
      'Schreiben Sie einen netten Abschluss.',
    ],
    target_words: 35,
    model_answer_de:
      'Hallo Maria,\nvielen Dank für deine Hilfe bei den Hausaufgaben! Jetzt verstehe ich die Wörter viel besser.\nLiebe Grüße',
  },
];

const SCHREIBEN_A2_20: SchreibenQuestion[] = [
  {
    id: 'sc-a2-01',
    cefr_level: 'A2',
    title: 'Termin verschieben',
    task_type: 'Alltägliche E-Mail',
    scenario_de: 'Sie haben am Donnerstag einen Termin, können aber nicht kommen.',
    bullet_points: [
      'Entschuldigen Sie sich für die späte Nachricht.',
      'Erklären Sie den Grund kurz.',
      'Machen Sie einen Vorschlag für einen neuen Termin.',
    ],
    target_words: 60,
    model_answer_de:
      'Guten Tag,\nleider kann ich meinen Termin am Donnerstag um 10 Uhr nicht wahrnehmen, weil ich beruflich verreisen muss. Es tut mir leid. Könnten wir bitte einen neuen Termin für nächste Woche vereinbaren?\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-02',
    cefr_level: 'A2',
    title: 'Nachfrage zu einem Sprachkurs',
    task_type: 'E-Mail an eine Sprachschule',
    scenario_de: 'Sie interessieren sich für einen Deutschkurs und schreiben an die Sprachschule.',
    bullet_points: [
      'Schreiben Sie, für welchen Kurs Sie sich interessieren.',
      'Fragen Sie nach Kurszeiten und Kosten.',
      'Bitten Sie um Informationen zur Anmeldung.',
    ],
    target_words: 65,
    model_answer_de:
      'Sehr geehrte Damen und Herren,\nich interessiere mich für Ihren A2-Deutschkurs und möchte gern mehr Informationen erhalten. Wann findet der Unterricht statt und wie hoch sind die Kursgebühren? Wie kann ich mich anmelden?\nVielen Dank im Voraus!\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-03',
    cefr_level: 'A2',
    title: 'Einladung zu einem gemeinsamen Essen',
    task_type: 'E-Mail an Freunde',
    scenario_de: 'Sie möchten Freunde zu einem Abendessen bei sich einladen.',
    bullet_points: [
      'Nennen Sie Tag, Uhrzeit und Ort.',
      'Schreiben Sie, was es zu essen und zu trinken gibt.',
      'Bitten Sie um eine Rückmeldung.',
    ],
    target_words: 60,
    model_answer_de:
      'Liebe Freunde,\nam Samstag um 19 Uhr möchte ich euch gern zum Abendessen zu mir einladen. Es gibt Reis, Gemüse und etwas Süßes zum Nachtisch. Gebt mir bitte bis Donnerstag Bescheid, ob ihr kommen könnt.\nViele Grüße\nPelumi',
  },
  {
    id: 'sc-a2-04',
    cefr_level: 'A2',
    title: 'Reklamation wegen eines kaputten Artikels',
    task_type: 'E-Mail an ein Geschäft',
    scenario_de: 'Sie haben vor einer Woche etwas gekauft, aber es funktioniert nicht richtig.',
    bullet_points: [
      'Schreiben Sie, was Sie gekauft haben und wann.',
      'Beschreiben Sie das Problem kurz.',
      'Sagen Sie, was Sie möchten (Umtausch oder Reparatur).',
    ],
    target_words: 65,
    model_answer_de:
      'Guten Tag,\nvor einer Woche habe ich in Ihrem Geschäft einen Kopfhörer gekauft. Leider funktioniert die rechte Seite nicht richtig. Könnten Sie das Gerät bitte umtauschen oder reparieren? Den Kassenbon habe ich dabei.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-05',
    cefr_level: 'A2',
    title: 'Wohnen in der Stadt vs. auf dem Land',
    task_type: 'Meinung / Kurzer Bericht',
    scenario_de: 'In Ihrem Kurs sprechen Sie über das Wohnen in der Stadt und auf dem Land.',
    bullet_points: [
      'Wo wohnen Sie lieber und warum?',
      'Nennen Sie einen Vorteil.',
      'Nennen Sie einen Nachteil.',
    ],
    target_words: 65,
    model_answer_de:
      'Ich wohne lieber in der Stadt, weil man schnell zur Arbeit oder zum Einkaufen kommt und viele Angebote hat. Ein Vorteil ist die gute Verkehrsanbindung. Ein Nachteil ist aber, dass es oft laut ist und die Mieten hoch sind.',
  },
  {
    id: 'sc-a2-06',
    cefr_level: 'A2',
    title: 'Nach einem verlorenen Gegenstand fragen',
    task_type: 'E-Mail / Nachricht',
    scenario_de: 'Sie haben gestern im Kursraum oder Café etwas vergessen.',
    bullet_points: [
      'Beschreiben Sie, was Sie verloren haben.',
      'Sagen Sie, wo und wann Sie zuletzt dort waren.',
      'Geben Sie Ihre Kontaktdaten oder fragen Sie nach.',
    ],
    target_words: 60,
    model_answer_de:
      'Guten Tag,\ngestern Nachmittag war ich im Kursraum und habe dort vermutlich mein schwarzes Notizbuch liegen lassen. Hat jemand es gefunden? Sie erreichen mich unter dieser E-Mail-Adresse.\nVielen Dank für Ihre Hilfe!\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-07',
    cefr_level: 'A2',
    title: 'Ein Wochenende planen',
    task_type: 'Nachricht an eine Freundin / einen Freund',
    scenario_de: 'Sie möchten am Wochenende zusammen etwas unternehmen.',
    bullet_points: [
      'Machen Sie zwei Vorschläge für das Wochenende.',
      'Schlagen Sie einen Treffpunkt und eine Uhrzeit vor.',
      'Fragen Sie nach der Meinung Ihres Freundes / Ihrer Freundin.',
    ],
    target_words: 60,
    model_answer_de:
      'Hallo Sam,\nhast du am Wochenende Lust auf einen Ausflug? Wir könnten am Samstag an den See fahren oder ins Kino gehen. Wie wäre es mit 14 Uhr am Bahnhof? Sag mir Bescheid, was dir lieber ist!\nViele Grüße',
  },
  {
    id: 'sc-a2-08',
    cefr_level: 'A2',
    title: 'Bericht über einen Ausflug oder eine Reise',
    task_type: 'Kurzer Bericht',
    scenario_de: 'Schreiben Sie über einen Ausflug oder eine Reise, die Sie gemacht haben.',
    bullet_points: [
      'Wohin sind Sie gefahren und mit wem?',
      'Wie war das Wetter und was haben Sie gemacht?',
      'Wie hat es Ihnen gefallen?',
    ],
    target_words: 70,
    model_answer_de:
      'Letzten Monat bin ich mit Freunden in eine andere Stadt gefahren. Das Wetter war mild und wir haben einen Spaziergang gemacht und gut gegessen. Der Ausflug hat mir sehr gut gefallen, weil wir viel gelacht haben.',
  },
  {
    id: 'sc-a2-09',
    cefr_level: 'A2',
    title: 'Hilfe mit dem Computer oder Handy bitten',
    task_type: 'Nachricht an eine Kollegin / einen Kollegen',
    scenario_de: 'Sie haben ein Problem mit Ihrem Laptop oder einer App und bitten um Hilfe.',
    bullet_points: [
      'Beschreiben Sie das Problem kurz.',
      'Sagen Sie, wann Sie Zeit haben.',
      'Bedanken Sie sich im Voraus.',
    ],
    target_words: 55,
    model_answer_de:
      'Hallo David,\nmein Laptop startet heute sehr langsam und ein Programm hängt. Hast du vielleicht heute nach dem Unterricht kurz Zeit, mir zu helfen? Danke dir schon einmal im Voraus!\nViele Grüße',
  },
  {
    id: 'sc-a2-10',
    cefr_level: 'A2',
    title: 'Einkaufen: Online oder im Geschäft?',
    task_type: 'Kurzer Text / Forum',
    scenario_de: 'Schreiben Sie, wie Sie am liebsten einkaufen.',
    bullet_points: [
      'Kaufen Sie lieber online oder im Geschäft ein?',
      'Warum machen Sie das so?',
      'Wann kaufen Sie anders ein?',
    ],
    target_words: 65,
    model_answer_de:
      'Lebensmittel kaufe ich lieber im Geschäft ein, weil ich Obst und Gemüse selbst auswählen möchte. Kleidung bestelle ich manchmal online, wenn ich keine Zeit habe. Beides hat praktische Seiten.',
  },
  {
    id: 'sc-a2-11',
    cefr_level: 'A2',
    title: 'Krankmeldung an die Arbeit oder Schule',
    task_type: 'Kurze E-Mail',
    scenario_de: 'Sie sind heute krank und können nicht arbeiten oder am Unterricht teilnehmen.',
    bullet_points: [
      'Entschuldigen Sie sich für das Fehlen.',
      'Sagen Sie, wie lange Sie voraussichtlich fehlen.',
      'Bieten Sie an, wichtige Informationen nachzuholen.',
    ],
    target_words: 55,
    model_answer_de:
      'Guten Tag,\nheute kann ich leider nicht kommen, weil ich mich nicht gut fühle und Fieber habe. Voraussichtlich bin ich bis morgen krankgeschrieben. Ich melde mich, sobald es mir besser geht.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-12',
    cefr_level: 'A2',
    title: 'Nach einem Praktikum oder Nebenjob fragen',
    task_type: 'Bewerbungs-E-Mail (kurz)',
    scenario_de: 'Sie schreiben an eine Firma wegen eines Praktikums oder einer Werkstudentenstelle.',
    bullet_points: [
      'Stellen Sie sich kurz vor (Studium/Kenntnisse).',
      'Schreiben Sie, welchen Bereich Sie suchen.',
      'Fragen Sie nach den nächsten Schritten.',
    ],
    target_words: 70,
    model_answer_de:
      'Sehr geehrte Damen und Herren,\nich studiere Informatik und interessiere mich für ein Praktikum in Ihrem Team. Ich habe Grundkenntnisse in Webentwicklung und arbeite gern zuverlässig. Über eine Rückmeldung freue ich mich.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-13',
    cefr_level: 'A2',
    title: 'Tipps zum Deutschlernen geben',
    task_type: 'Nachricht an einen Lernpartner',
    scenario_de: 'Ein Bekannter fragt, wie Sie Deutsch lernen.',
    bullet_points: [
      'Nennen Sie zwei Lernmethoden, die Ihnen helfen.',
      'Schreiben Sie, wie oft Sie üben.',
      'Geben Sie einen motivierenden Tipp.',
    ],
    target_words: 65,
    model_answer_de:
      'Hallo,\nfür mich hilft es, jeden Tag ein paar neue Wörter zu wiederholen und kurze Sätze laut zu sprechen. Außerdem mache ich gern kleine Tests. Wichtig ist, regelmäßig zu üben – auch wenn es nur 20 Minuten am Tag sind!',
  },
  {
    id: 'sc-a2-14',
    cefr_level: 'A2',
    title: 'Ein Zimmer oder eine Wohnung reservieren',
    task_type: 'E-Mail an ein Hotel / eine Pension',
    scenario_de: 'Sie möchten für zwei Nächte ein Zimmer buchen.',
    bullet_points: [
      'Nennen Sie Anreise- und Abreisedatum.',
      'Schreiben Sie, welches Zimmer Sie möchten.',
      'Fragen Sie nach Frühstück oder Ankunft am Abend.',
    ],
    target_words: 60,
    model_answer_de:
      'Guten Tag,\nich möchte gern ein Einzelzimmer von Freitag bis Sonntag reservieren. Wir kommen voraussichtlich erst am Freitagabend an. Ist das möglich und ist Frühstück im Preis enthalten?\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-a2-15',
    cefr_level: 'A2',
    title: 'Rückmeldung zu einem Treffen geben',
    task_type: 'Nachricht an eine Gruppe',
    scenario_de: 'Sie bedanken sich nach einem gemeinsamen Treffen oder einer Feier.',
    bullet_points: [
      'Bedanken Sie sich für den schönen Abend.',
      'Schreiben Sie, was Ihnen besonders gefallen hat.',
      'Schlagen Sie ein nächstes Treffen vor.',
    ],
    target_words: 55,
    model_answer_de:
      'Hallo zusammen,\nvielen Dank für den tollen Nachmittag gestern! Das Essen war lecker und die Gespräche haben viel Spaß gemacht. Hoffentlich sehen wir uns bald wieder!\nLiebe Grüße',
  },
  {
    id: 'sc-a2-16',
    cefr_level: 'A2',
    title: 'Lärm oder ein Problem im Haus melden',
    task_type: 'Nachricht an Hausverwaltung / Nachbarn',
    scenario_de: 'Es gibt ein kleines Problem im Haus (z. B. Lautstärke oder defektes Licht).',
    bullet_points: [
      'Beschreiben Sie das Problem sachlich.',
      'Sagen Sie, wann es passiert.',
      'Bitten Sie freundlich um Lösung.',
    ],
    target_words: 60,
    model_answer_de:
      'Guten Tag,\nseit zwei Tagen funktioniert das Licht im Treppenhaus im zweiten Stock nicht mehr, besonders abends ist es dort sehr dunkel. Könnten Sie das bitte reparieren lassen?\nVielen Dank im Voraus!\nMit freundlichen Grüßen',
  },
  {
    id: 'sc-a2-17',
    cefr_level: 'A2',
    title: 'Über Hobbys und Freizeit sprechen',
    task_type: 'Kurzer Text',
    scenario_de: 'Schreiben Sie über Ihre Hobbys und wie Sie sich entspannen.',
    bullet_points: [
      'Was sind Ihre wichtigsten Hobbys?',
      'Wann haben Sie Zeit dafür?',
      'Warum machen Sie das gern?',
    ],
    target_words: 60,
    model_answer_de:
      'In meiner Freizeit lese ich gern, höre Musik und treibe ein bisschen Sport. Meistens habe ich abends oder am Wochenende Zeit dafür. Das hilft mir, nach einem langen Tag zu entspannen.',
  },
  {
    id: 'sc-a2-18',
    cefr_level: 'A2',
    title: 'Eine Bestellung oder Lieferung prüfen',
    task_type: 'E-Mail an einen Onlineshop',
    scenario_de: 'Sie warten auf ein Paket oder haben eine Frage zu Ihrer Bestellung.',
    bullet_points: [
      'Nennen Sie Ihre Bestellnummer oder das Bestelldatum.',
      'Schreiben Sie, was Ihre Frage oder Ihr Problem ist.',
      'Bitten Sie um eine schnelle Antwort.',
    ],
    target_words: 60,
    model_answer_de:
      'Guten Tag,\nich habe am Montag eine Bestellung aufgegeben, aber bisher keine Versandbestätigung erhalten. Könnten Sie bitte prüfen, wann das Paket ankommt? Vielen Dank für Ihre Unterstützung.\nMit freundlichen Grüßen',
  },
  {
    id: 'sc-a2-19',
    cefr_level: 'A2',
    title: 'Aufgaben für ein Gruppenprojekt verteilen',
    task_type: 'Nachricht an einen Teamkollegen',
    scenario_de: 'Sie arbeiten zusammen an einer kleinen Aufgabe und möchten die Schritte klären.',
    bullet_points: [
      'Schreiben Sie, welchen Teil Sie übernehmen.',
      'Fragen Sie, welchen Teil die andere Person machen möchte.',
      'Schlagen Sie eine Zeit für den Austausch vor.',
    ],
    target_words: 60,
    model_answer_de:
      'Hallo,\nfür unser kleines Projekt übernehme ich erst einmal die Zusammenfassung und die Beispiele. Würdest du den zweiten Teil übernehmen? Wir können am Freitag kurz unsere Ergebnisse vergleichen.\nViele Grüße',
  },
  {
    id: 'sc-a2-20',
    cefr_level: 'A2',
    title: 'Meine Pläne für die Zukunft',
    task_type: 'Kurzer Text',
    scenario_de: 'Schreiben Sie kurz über Ihre Ziele für die nächsten Monate oder Jahre.',
    bullet_points: [
      'Was möchten Sie im Beruf oder Studium erreichen?',
      'Welche Rolle spielt die deutsche Sprache dabei?',
      'Was tun Sie schon heute dafür?',
    ],
    target_words: 65,
    model_answer_de:
      'In den nächsten Monaten möchte ich mein Studium gut voranbringen und mein Deutsch weiter verbessern. Gute Sprachkenntnisse helfen mir bei internationalen Projekten. Deshalb übe ich regelmäßig und lese einfache Texte.',
  },
];

const SCHREIBEN_B1_20: SchreibenQuestion[] = [
  {
    id: 'sc-b1-01',
    cefr_level: 'B1',
    title: 'Online-Lernen vs. Präsenzunterricht',
    task_type: 'Forumsbeitrag',
    scenario_de: 'In einem Lernforum wird diskutiert, ob Online-Kurse oder Präsenzunterricht effektiver sind.',
    bullet_points: [
      'Äußern Sie Ihre Meinung zu beiden Lernformen.',
      'Nennen Sie Vorteile und Nachteile.',
      'Formulieren Sie ein begründetes Fazit.',
    ],
    target_words: 100,
    model_answer_de:
      'Meiner Meinung nach bieten sowohl Online-Kurse als auch Präsenzunterricht klare Vorteile. Online lernt man flexibel von zu Hause aus und spart Fahrzeit, was besonders bei vollem Terminkalender hilfreich ist. Allerdings fällt der persönliche Austausch im Präsenzunterricht oft leichter und Ablenkungen sind geringer. Deshalb finde ich eine Mischung aus beiden Formen besonders sinnvoll: Theorie und digitale Übungen online, gemeinsames Sprechen und Feedback möglichst direkt.',
  },
  {
    id: 'sc-b1-02',
    cefr_level: 'B1',
    title: 'Beschwerde über eine verspätete oder unvollständige Leistung',
    task_type: 'Formelle / Semi-formelle E-Mail',
    scenario_de: 'Sie haben einen Service oder eine Dienstleistung gebucht, die nicht wie vereinbart geliefert wurde.',
    bullet_points: [
      'Beziehen Sie sich auf den Vorgang, das Datum und die Vereinbarung.',
      'Schildern Sie genau, was abgewichen ist oder fehlt.',
      'Nennen Sie einen klaren Wunsch und eine Frist zur Klärung.',
    ],
    target_words: 105,
    model_answer_de:
      'Sehr geehrte Damen und Herren,\nam 12. November habe ich bei Ihnen einen Service gebucht und wie vereinbart bezahlt. Leider wurde die Leistung bislang nur teilweise erbracht beziehungsweise verzögert geliefert, sodass meine Planung beeinträchtigt wurde. Ich bitte Sie daher, die ausstehenden Punkte bis zum Ende dieser Woche zu erledigen oder mir eine angemessene Lösung vorzuschlagen. Für eine zeitnahe Rückmeldung danke ich Ihnen im Voraus.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-b1-03',
    cefr_level: 'B1',
    title: 'Homeoffice und flexible Arbeitszeiten',
    task_type: 'Meinungsbeitrag',
    scenario_de: 'Sie schreiben einen Beitrag zum Thema flexibles Arbeiten und Homeoffice.',
    bullet_points: [
      'Beschreiben Sie, welche Rolle flexible Arbeitszeiten heute spielen.',
      'Nennen Sie Vor- und Nachteile für Mitarbeitende und Teams.',
      'Geben Sie eine Empfehlung für den Arbeitsalltag.',
    ],
    target_words: 110,
    model_answer_de:
      'Flexible Arbeitszeiten und Homeoffice sind für viele Berufstätige und Studierende kaum noch wegzudenken. Ein großer Vorteil ist, dass man Termine besser koordinieren und konzentrierter an einzelnen Aufgaben arbeiten kann. Gleichzeitig besteht die Gefahr, dass Arbeit und Freizeit verschwimmen und der Kontakt im Team seltener wird. Aus meiner Sicht funktioniert flexibles Arbeiten dann am besten, wenn feste Abstimmungszeiten und klare Ziele vereinbart werden.',
  },
  {
    id: 'sc-b1-04',
    cefr_level: 'B1',
    title: 'Empfehlung für ein Kultur- oder Freizeitangebot',
    task_type: 'Empfehlung / Bericht',
    scenario_de: 'Sie empfehlen einem Bekannten oder einer Gruppe eine Veranstaltung, einen Ort oder ein Projekt.',
    bullet_points: [
      'Stellen Sie das Angebot kurz vor und sagen Sie, warum es sich lohnt.',
      'Beschreiben Sie einen konkreten Eindruck oder Vorteil.',
      'Geben Sie einen praktischen Tipp für den Besuch.',
    ],
    target_words: 95,
    model_answer_de:
      'Ich möchte euch heute einen kleinen Workshop beziehungsweise eine Kulturveranstaltung empfehlen, die mir vor Kurzem sehr gut gefallen hat. Besonders hilfreich fand ich den praxisnahen Aufbau und die Möglichkeit, direkt Fragen zu stellen. Wenn ihr hingehen möchtet, empfiehlt es sich, frühzeitig einen Platz zu reservieren und etwas Zeit für Gespräche danach einzuplanen.',
  },
  {
    id: 'sc-b1-05',
    cefr_level: 'B1',
    title: 'Künstliche Intelligenz beim Lernen und Arbeiten',
    task_type: 'Forumsbeitrag',
    scenario_de: 'Diskutieren Sie, wie KI-Werkzeuge beim Lernen und Arbeiten genutzt werden sollten.',
    bullet_points: [
      'Nennen Sie sinnvolle Einsatzmöglichkeiten im Alltag.',
      'Weisen Sie auf Risiken oder Grenzen hin.',
      'Erklären Sie, worauf Nutzer achten sollten.',
    ],
    target_words: 110,
    model_answer_de:
      'KI-Werkzeuge können beim Lernen und Arbeiten eine wertvolle Unterstützung sein, etwa um komplizierte Begriffe einfach zu erklären, Ideen zu sammeln oder Texte zu strukturieren. Problematisch wird es jedoch, wenn man Ergebnisse ungeprüft übernimmt oder das eigene Nachdenken vernachlässigt. Deshalb halte ich es für entscheidend, KI als Lernhilfe zu nutzen, Quellen zu überprüfen und eigene Formulierungen zu entwickeln.',
  },
  {
    id: 'sc-b1-06',
    cefr_level: 'B1',
    title: 'Anfrage wegen einer Termin- oder Programmänderung',
    task_type: 'E-Mail an Veranstalter / Kursleitung',
    scenario_de: 'Wegen einer Überschneidung bitten Sie um eine Änderung oder alternative Teilnahme.',
    bullet_points: [
      'Erklären Sie höflich die Situation und den Grund.',
      'Fragen Sie nach einer Alternative (anderer Termin, Aufzeichnung oder Ersatz).',
      'Bedanken Sie sich für das Verständnis.',
    ],
    target_words: 95,
    model_answer_de:
      'Guten Tag,\nvielen Dank für die Einladung und die bisherigen Informationen. Leider habe ich zum vorgesehenen Termin eine wichtige Verpflichtung, die ich nicht verschieben kann. Könnten Sie mir mitteilen, ob eine Teilnahme zu einem anderen Zeitpunkt möglich ist oder ob ich die Unterlagen nachholen kann? Vielen Dank im Voraus für Ihr Verständnis.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-b1-07',
    cefr_level: 'B1',
    title: 'Nachhaltigkeit im Alltag: Machbar oder zu teuer?',
    task_type: 'Forumsbeitrag',
    scenario_de: 'In einem Forum wird diskutiert, wie leicht nachhaltiges Leben im Alltag umsetzbar ist.',
    bullet_points: [
      'Gehen Sie auf die Kosten- und Alltagsfrage ein.',
      'Nennen Sie zwei konkrete Schritte, die jeder umsetzen kann.',
      'Ziehen Sie ein ausgewogenes Fazit.',
    ],
    target_words: 105,
    model_answer_de:
      'Beim Thema nachhaltiges Leben wird oft argumentiert, dass Bio- oder Spezialprodukte teuer seien. Das stimmt manchmal, aber Nachhaltigkeit beginnt nicht erst beim Einkauf teurer Waren. Schon das bewusste Energiesparen, weniger Lebensmittelverschwendung und das Reparieren statt Wegwerfen schonen Umwelt und Geldbeutel zugleich. Wenn man klein anfängt, ist nachhaltiges Handeln im Alltag durchaus realistisch.',
  },
  {
    id: 'sc-b1-08',
    cefr_level: 'B1',
    title: 'Bewerbung um einen Praktikums- oder Projektplatz',
    task_type: 'Bewerbungs-E-Mail',
    scenario_de: 'Sie bewerben sich um einen Praktikums- oder Projektplatz in Ihrem Fachbereich.',
    bullet_points: [
      'Nennen Sie die Stelle/das Projekt und Ihre Motivation.',
      'Beschreiben Sie relevante Kenntnisse und Arbeitsweise.',
      'Schreiben Sie, wann Sie starten können und bitten Sie um ein Gespräch.',
    ],
    target_words: 115,
    model_answer_de:
      'Sehr geehrte Damen und Herren,\nmit großem Interesse habe ich von Ihrem Angebot erfahren und bewerbe mich hiermit um einen Praktikumsplatz in Ihrem Team. Durch mein Studium und eigene Projekte bringe ich Grundkenntnisse mit, arbeite zuverlässig und lerne mich schnell in neue Aufgaben ein. Ich stehe ab dem kommenden Monat zur Verfügung und freue mich sehr über die Möglichkeit eines persönlichen oder digitalen Gesprächs.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-b1-09',
    cefr_level: 'B1',
    title: 'Soziale Medien: Verbindung oder Zeitfresser?',
    task_type: 'Meinungsbeitrag',
    scenario_de: 'Schreiben Sie Ihre Meinung zur Nutzung sozialer Medien im Alltag.',
    bullet_points: [
      'Beschreiben Sie, wofür soziale Medien nützlich sind.',
      'Nennen Sie Nachteile bei übermäßiger Nutzung.',
      'Erklären Sie, wie Sie selbst damit umgehen.',
    ],
    target_words: 105,
    model_answer_de:
      'Soziale Medien erleichtern es, mit Freunden und Gruppen in Kontakt zu bleiben und schnell Informationen zu teilen. Andererseits führen ständige Benachrichtigungen und langes Scrollen leicht zu Unkonzentriertheit und Zeitverlust. Für mich ist es daher wichtig, feste Zeiten ohne Handy einzuplanen und Kanäle gezielt zu nutzen.',
  },
  {
    id: 'sc-b1-10',
    cefr_level: 'B1',
    title: 'Rückmeldung und Verbesserungsvorschläge nach einem Kurs oder Event',
    task_type: 'Feedback-E-Mail',
    scenario_de: 'Sie wurden nach einem Kurs, Seminar oder Treffen um Rückmeldung gebeten.',
    bullet_points: [
      'Nennen Sie, was Ihnen gut gefallen hat.',
      'Machen Sie einen konstruktiven Verbesserungsvorschlag.',
      'Formulieren Sie einen freundlichen Abschluss.',
    ],
    target_words: 100,
    model_answer_de:
      'Guten Tag,\nvielen Dank für die Organisation der Veranstaltung. Besonders gut haben mir die praxisnahen Beispiele und die klare Struktur gefallen, weil ich dadurch viel mitnehmen konnte. Als Verbesserungsvorschlag würde ich anregen, noch etwas mehr Zeit für gemeinsame Übungen oder Fragen einzuplanen. Weiterhin viel Erfolg!\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-b1-11',
    cefr_level: 'B1',
    title: 'Mobilität und Verkehr in der Stadt',
    task_type: 'Forumsbeitrag',
    scenario_de: 'Diskutieren Sie über Verkehr, Staus und Alternativen zum Auto in Städten.',
    bullet_points: [
      'Schildern Sie das Problem in vielen Städten.',
      'Vergleichen Sie Auto, öffentliche Verkehrsmittel oder Fahrrad/Gehen.',
      'Sagen Sie, was sich verbessern müsste.',
    ],
    target_words: 105,
    model_answer_de:
      'In vielen Städten führen hoher Autoverkehr und Staus täglich zu langen Wartezeiten und Lärm. Öffentliche Verkehrsmittel und kürzere Wege sind oft umweltfreundlicher, funktionieren aber nur dann gut, wenn sie zuverlässig und bezahlbar sind. Ich denke, dass bessere Verbindungen und sichere Wege die beste Lösung sind, um Menschen zum Umsteigen zu bewegen.',
  },
  {
    id: 'sc-b1-12',
    cefr_level: 'B1',
    title: 'Eine Einladung zu einem Vortrag oder Workshop schreiben',
    task_type: 'Einladungs-E-Mail',
    scenario_de: 'Sie laden Interessierte zu einem kurzen Vortrag, einer Lerngruppe oder einem Workshop ein.',
    bullet_points: [
      'Nennen Sie Thema, Datum, Uhrzeit und Ort/Link.',
      'Erklären Sie, was die Teilnehmenden erwartet.',
      'Bitten Sie um Anmeldung bis zu einem bestimmten Tag.',
    ],
    target_words: 95,
    model_answer_de:
      'Hallo zusammen,\nam kommenden Mittwoch um 17 Uhr möchte ich euch herzlich zu einer kurzen Übungsrunde zum Thema Deutsch im Alltag einladen. Wir gehen gemeinsam typische Redewendungen durch und beantworten Fragen. Bitte gebt mir bis Dienstag Bescheid, ob ihr dabei seid, damit ich alles vorbereiten kann.\nViele Grüße\nPelumi',
  },
  {
    id: 'sc-b1-13',
    cefr_level: 'B1',
    title: 'Fremdsprachen lernen: Was hilft wirklich?',
    task_type: 'Ratgeber / Forumsbeitrag',
    scenario_de: 'Teilen Sie Ihre Erfahrungen und Strategien zum erfolgreichen Sprachenlernen.',
    bullet_points: [
      'Erklären Sie, warum Regelmäßigkeit wichtiger ist als lange Einzelphasen.',
      'Nennen Sie zwei konkrete Übungen (z. B. Sprechen, Schreiben, Lesen, Hören).',
      'Ermutigen Sie andere Lernende, Fehler nicht zu fürchten.',
    ],
    target_words: 110,
    model_answer_de:
      'Beim Sprachenlernen ist Kontinuität oft entscheidender als gelegentliches stundenlanges Pauken. Mir hilft es besonders, neue Wörter direkt in eigenen Sätzen anzuwenden und regelmäßig kurze Texte zu lesen oder laut zu sprechen. Fehler gehören beim Lernen dazu – wichtig ist, dass man verständlich kommuniziert und aus Rückmeldungen lernt.',
  },
  {
    id: 'sc-b1-14',
    cefr_level: 'B1',
    title: 'Konstruktive Klärung eines Missverständnisses im Team',
    task_type: 'E-Mail an Team / Projektpartner',
    scenario_de: 'Es gab ein Missverständnis über Aufgaben oder Fristen und Sie möchten es sachlich klären.',
    bullet_points: [
      'Sprechen Sie das Missverständnis ruhig und sachlich an.',
      'Stellen Sie Ihren Standpunkt oder die bisherigen Schritte dar.',
      'Schlagen Sie einen klaren nächsten Schritt vor.',
    ],
    target_words: 100,
    model_answer_de:
      'Hallo zusammen,\nmir ist aufgefallen, dass wir bei den Aufgaben und dem Zeitplan unterschiedliche Erwartungen hatten. Ich habe bisher den ersten Teil vorbereitet, weil ich davon ausging, dass der Rest später folgt. Damit wir gut vorankommen, schlage ich vor, dass wir kurz unsere Punkte abgleichen und die nächsten Schritte schriftlich festhalten.\nViele Grüße\nPelumi',
  },
  {
    id: 'sc-b1-15',
    cefr_level: 'B1',
    title: 'Taschengeld, Budget und Sparen bei jungen Menschen',
    task_type: 'Forumsbeitrag',
    scenario_de: 'Diskutieren Sie, wie junge Menschen lernen können, sinnvoll mit Geld umzugehen.',
    bullet_points: [
      'Nennen Sie typische Ausgaben im Alltag.',
      'Erklären Sie, warum ein Budget oder Sparen sinnvoll ist.',
      'Geben Sie einen praktischen Tipp.',
    ],
    target_words: 105,
    model_answer_de:
      'Viele junge Menschen geben ihr Geld vor allem für Essen, Freizeit, Mobilität oder Technik aus. Wenn man keinen Überblick hat, ist das Budget schnell aufgebraucht. Ein einfaches Monatsbudget und ein kleiner Betrag zum Sparen helfen, unerwartete Ausgaben besser zu bewältigen. Hilfreich ist es, vor größeren Anschaffungen ein paar Tage zu überlegen.',
  },
  {
    id: 'sc-b1-16',
    cefr_level: 'B1',
    title: 'Nachfragen zu Bedingungen, Kosten oder Fristen',
    task_type: 'Anfrage-E-Mail',
    scenario_de: 'Vor einer Zusage oder Buchung möchten Sie wichtige Details genau klären.',
    bullet_points: [
      'Nennen Sie das Angebot oder Programm, um das es geht.',
      'Stellen Sie zwei gezielte Fragen (z. B. zu Kosten, Fristen oder Voraussetzungen).',
      'Bedanken Sie sich für die Auskunft.',
    ],
    target_words: 95,
    model_answer_de:
      'Guten Tag,\nvielen Dank für die Unterlagen zu Ihrem Angebot. Bevor ich mich entscheide, möchte ich noch zwei Punkte klären: Welche genauen Kosten entstehen insgesamt und bis wann gilt die Anmeldefrist? Außerdem wüsste ich gern, welche Voraussetzungen für die Teilnahme wichtig sind. Vielen Dank im Voraus für Ihre Antwort.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-b1-17',
    cefr_level: 'B1',
    title: 'Ehrenamt: Lohnt sich Engagement ohne Bezahlung?',
    task_type: 'Meinungsbeitrag',
    scenario_de: 'In einem Forum wird gefragt, ob sich ehrenamtliches Engagement lohnt.',
    bullet_points: [
      'Beantworten Sie die Frage mit einer klaren Haltung.',
      'Nennen Sie persönliche und gesellschaftliche Vorteile.',
      'Erwähnen Sie, wie man Zeit und Engagement gut vereinbart.',
    ],
    target_words: 105,
    model_answer_de:
      'Auch ohne Bezahlung lohnt sich ehrenamtliches Engagement aus meiner Sicht sehr. Man hilft anderen Menschen, lernt neue Perspektiven kennen und sammelt Erfahrungen, die auch im Studium oder Beruf wertvoll sein können. Wichtig ist allerdings, dass man seine eigenen Kapazitäten realistisch einschätzt, damit es nicht zu viel Stress wird.',
  },
  {
    id: 'sc-b1-18',
    cefr_level: 'B1',
    title: 'Zusammenfassung eines Projekts oder Lernfortschritts',
    task_type: 'Bericht / Update-E-Mail',
    scenario_de: 'Sie geben einer Lehrkraft, einem Betreuer oder einem Team ein kurzes Update zu Ihrer Arbeit.',
    bullet_points: [
      'Berichten Sie, was bereits erledigt wurde.',
      'Nennen Sie den aktuellen Stand oder eine offene Frage.',
      'Beschreiben Sie die nächsten geplanten Schritte.',
    ],
    target_words: 105,
    model_answer_de:
      'Guten Tag,\nhier ist eine kurze Zusammenfassung meines aktuellen Stands: Die ersten Themen habe ich durchgearbeitet und die wichtigsten Notizen zusammengestellt. Momentan überprüfe ich noch einige Details und Beispiele. Als Nächstes möchte ich den Abschluss fertigstellen und die Ergebnisse noch einmal durchsehen. Bei Fragen oder Anmerkungen freue ich mich über Ihr Feedback.\nMit freundlichen Grüßen\nPelumi',
  },
  {
    id: 'sc-b1-19',
    cefr_level: 'B1',
    title: 'Gesunde Gewohnheiten im stressigen Alltag',
    task_type: 'Forumsbeitrag',
    scenario_de: 'Schreiben Sie darüber, wie man trotz Prüfungen oder Arbeit gesund bleibt.',
    bullet_points: [
      'Nennen Sie typische Folgen von Stress und Zeitdruck.',
      'Beschreiben Sie wirksame Gewohnheiten für Körper und Geist.',
      'Formulieren Sie einen ermutigenden Abschluss.',
    ],
    target_words: 105,
    model_answer_de:
      'In Zeiten mit Prüfungen oder vielen Aufgaben vernachlässigen viele Menschen Schlaf, Bewegung und regelmäßige Mahlzeiten. Auf Dauer führt das jedoch zu Müdigkeit und geringerer Leistung. Mir helfen kurze Pausen an der frischen Luft, ausreichend Wasser und ein fester Schlafrhythmus. Schon kleine Gewohnheiten machen im Alltag einen spürbaren Unterschied.',
  },
  {
    id: 'sc-b1-20',
    cefr_level: 'B1',
    title: 'Stellungnahme zu einer Regelung oder Änderung',
    task_type: 'Stellungnahme / Brief',
    scenario_de: 'Sie nehmen Stellung zu einer neuen Regelung in Kurs, Hochschule oder Arbeitsumfeld.',
    bullet_points: [
      'Stellen Sie das Thema kurz vor.',
      'Nennen Sie Argumente, die für oder gegen die Regelung sprechen.',
      'Geben Sie einen sachlichen Ausblick.',
    ],
    target_words: 110,
    model_answer_de:
      'Zu der geplanten Änderung möchte ich gerne sachlich Stellung nehmen. Grundsätzlich verstehe ich das Ziel, mehr Klarheit und Struktur zu schaffen. Allerdings könnte eine zu starre Regelung in bestimmten Situationen unpraktisch sein, wenn individuelle Umstände eine Rolle spielen. Deshalb wäre eine Lösung mit klaren Grundregeln und etwas Spielraum für Ausnahmen aus meiner Sicht am hilfreichsten.\nMit freundlichen Grüßen\nPelumi',
  },
];

const FALLBACK_SCHREIBEN: SchreibenQuestion[] = [
  ...SCHREIBEN_A1_20,
  ...SCHREIBEN_A2_20,
  ...SCHREIBEN_B1_20,
];

export default function SchreibenSection({
  selectedLevel,
}: SchreibenSectionProps) {
  const [questions, setQuestions] =
    useState<SchreibenQuestion[]>(FALLBACK_SCHREIBEN);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [showModel, setShowModel] = useState(false);
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});

  const supabase = useMemo(() => {
    if (!supabaseUrl || !supabaseKey) return null;
    return createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }, []);

  useEffect(() => {
    let active = true;
    async function loadSchreiben() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('schreiben_questions')
        .select('*')
        .range(0, 999);
      if (!active || error || !Array.isArray(data) || data.length === 0) return;
      setQuestions(data);
    }
    loadSchreiben();
    return () => {
      active = false;
    };
  }, [supabase]);

  const filteredQuestions = useMemo(() => {
    if (!selectedLevel || selectedLevel === 'ALL') return questions;
    return questions.filter(
      (q) => q.cefr_level?.toUpperCase() === selectedLevel.toUpperCase()
    );
  }, [questions, selectedLevel]);

  useEffect(() => {
    setCurrentIndex(0);
    setShowModel(false);
  }, [selectedLevel]);

  const currentQuestion = filteredQuestions[currentIndex];

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
        No Schreiben questions found for level <strong>{selectedLevel}</strong>.
      </div>
    );
  }

  const key = String(currentQuestion.id);
  const text = drafts[key] ?? '';
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const submittedCount = filteredQuestions.filter(
    (q) => submittedIds[String(q.id)]
  ).length;

  function insertChar(char: string) {
    setDrafts((prev) => ({
      ...prev,
      [key]: `${prev[key] ?? ''}${char}`,
    }));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <span>
          Task <strong>{currentIndex + 1}</strong> of{' '}
          <strong>{filteredQuestions.length}</strong> • Completed:{' '}
          <strong className="text-teal-700">
            {submittedCount}/{filteredQuestions.length}
          </strong>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowModel(false);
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
              setShowModel(false);
              setCurrentIndex((i) =>
                Math.min(filteredQuestions.length - 1, i + 1)
              );
            }}
            disabled={currentIndex === filteredQuestions.length - 1}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
            {currentQuestion.cefr_level}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {currentQuestion.task_type} • ~{currentQuestion.target_words} Wörter
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          {currentQuestion.title}
        </h2>
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <p className="font-semibold text-slate-900">
          {currentQuestion.scenario_de}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-slate-700">
          {currentQuestion.bullet_points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {GERMAN_CHARS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => insertChar(ch)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            {ch}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-500">
          Words: <strong>{wordCount}</strong> / ~{currentQuestion.target_words}
        </span>
      </div>

      <textarea
        rows={6}
        value={text}
        onChange={(e) =>
          setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
        }
        placeholder="Schreiben Sie Ihren Text auf Deutsch hier..."
        className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setSubmittedIds((prev) => ({ ...prev, [key]: true }));
            setShowModel(true);
          }}
          className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Save & Compare with Model
        </button>

        <button
          type="button"
          onClick={() => setShowModel((m) => !m)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {showModel ? 'Hide Model Text' : 'Show Model Text'}
        </button>
      </div>

      {showModel && (
        <div className="whitespace-pre-line rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm text-slate-800">
          <p className="mb-1 text-xs font-semibold uppercase text-emerald-800">
            Musterlösung
          </p>
          {currentQuestion.model_answer_de}
        </div>
      )}
    </div>
  );
}