// Trainingseinheiten. Jede Woche kommt oben eine neue dazu.
// plan: { d: '<Übungs-id aus drills.js>', min: Minuten, regel?: 'Sonderregel (nur Liga)' } oder { pause: Minuten, notes: [...] }

export const SESSIONS = [
  {
    id: '2026-12-14',
    date: '2026-12-14',
    title: 'Balleroberer',
    h1: ['Ball', 'eroberer'],
    cover: 'mittezu',
    theme: 'Zweikampf: Ball schützen und erobern',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche haben die Kinder gelernt, den Ball mit dem ersten Kontakt sicher mitzunehmen. Jetzt geht es um den Zweikampf: Beim Ball-Sumo und bei Rücken zum Gegner wird der Ball geschützt, bei Mitte zu! und im Wettrennen zum Tor wird er erobert und mit Abschluss verwertet.',
    ansage: '„Heute werden wir Balleroberer: Wer den Ball hat, schützt ihn wie einen Schatz, und wer ihn nicht hat, holt ihn sich zurück!“',
    plan: [
      { d: 'ballsumo', min: 10 },
      { d: 'abschirmen', min: 10 },
      { d: 'mittezu', min: 12 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau: Von den Mitte-zu-Feldern bleiben 2 Hütchen fürs Wettrennen liegen. Die anderen 14 Hütchen und 4 Langbänke schon an die Seitenwand legen, dort sind sie für die Abpraller-Runde griffbereit.', 'Einteilen: 6 Rot und 6 Blau, jedes Kind bekommt eine Nummer von 1 bis 6. Je Tor ein Torwart, der jede Runde wechselt.', 'Nach dem Wettrennen bauen alle zusammen die Abpraller-Runde auf: je Hallenhälfte 8 Hütchen und 2 Langbänke.'] },
      { d: 'rennen', min: 12 },
      { d: 'abpraller', min: 13 },
      { d: 'liga', min: 30, regel: 'Wer dem Gegner den Ball abnimmt und danach selbst trifft, bekommt ein doppeltes Tor. Das Kind ruft „Erobert!“, du zählst doppelt.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (4 für Ball-Sumo, 16 für Rücken zum Gegner, 12 für Mitte zu!, 2 fürs Wettrennen, dann 16 für die Abpraller-Runde)'],
      ['4', 'Langbänke (2 je Hallenhälfte für die Abpraller-Runde)'],
      ['12', 'Leibchen: 6 Rot, 6 Blau'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  },
  {
    id: '2026-12-07',
    date: '2026-12-07',
    title: 'Klebefüße',
    h1: ['Klebe', 'füße'],
    cover: 'druckannahme',
    theme: 'Ballannahme und erster Kontakt',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche haben wir gelernt, wie der Ball zum freien Mann kommt. Jetzt geht es darum, was der freie Mann damit macht: Von der Luftpost über Klatsch oder Wechsel bis zur Annahme unter Druck zeigt der erste Kontakt immer schon dorthin, wo es weitergeht.',
    ansage: '„Heute bekommt jeder Klebefüße: Der Ball kommt, und mit dem ersten Kontakt bist du schon unterwegs!“',
    plan: [
      { d: 'luftpost', min: 10 },
      { d: 'klatschwechsel', min: 10 },
      { d: 'bandenpass', min: 10 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau: Von den Hütchen werden 16 zu den Endzonen, je Hallenhälfte 2 Zonen mit 4 Hütchen.', 'Einteilen: je Hallenhälfte 3 Rot gegen 3 Blau, Leibchen verteilen.', 'Danach für die Annahme unter Druck: je Hälfte 2 Endzonen-Hütchen als Start, 4 als Kontertore an der Mittellinie, die übrigen 4 an die Seite.'] },
      { d: 'endzone', min: 12 },
      { d: 'druckannahme', min: 15 },
      { d: 'liga', min: 30, regel: 'Tor nach Annahme und Schuss mit genau zwei Kontakten = 2 Punkte. Du rufst „Doppelt!“.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (12 für Klatsch oder Wechsel, 6 davon für den Banden-Doppelpass, dann 16 für die Endzonen, dann 12 für die Annahme unter Druck)'],
      ['2', 'Langbänke (als Bande, falls die Wand nicht glatt ist)'],
      ['12', 'Leibchen: 6 Rot, 6 Blau'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  },
  {
    id: '2026-11-30',
    date: '2026-11-30',
    title: 'Freiläufer',
    h1: ['Frei', 'läufer'],
    cover: 'welle',
    theme: 'Passen und Freilaufen',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche ging es um den Abschluss, jetzt geht es darum, wie der Ball überhaupt zum freien Mann kommt. Nach Spiegel-Dribbling und Pass-Jagd lernen die Kinder in der Freien Ecke, sich anzubieten, und wenden es in der Überzahl-Welle 3 gegen 2 mit Abschluss an.',
    ansage: '„Heute werden wir Freiläufer. Wer sich clever anbietet, bekommt den Ball und schießt die Tore!“',
    plan: [
      { d: 'spiegel', min: 10 },
      { d: 'passjagd', min: 10 },
      { d: 'freieecke', min: 12 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau: Aus den 4 Quadraten werden 2 Slalom-Parcours mit je 4 Hütchen, die übrigen 8 Hütchen an die Seite.', 'Langbänke als Bande an die Seitenwand stellen, falls die Wand nicht glatt ist.', 'Schon jetzt für die Überzahl-Welle einteilen: je Tor 3 Rot und 3 Blau.'] },
      { d: 'bande', min: 8 },
      { d: 'welle', min: 17 },
      { d: 'liga', min: 30, regel: 'Tor nach mindestens 3 Pässen am Stück im eigenen Team = 2 Punkte. Die Kinder zählen laut mit, du rufst „Doppelt!“.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (8 Sprinttore, dann 8 Pass-Tore, dann 4 Quadrate, dann 2 Slaloms)'],
      ['2', 'Langbänke (als Bande)'],
      ['12', 'Leibchen: 6 Rot, 6 Blau'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  },
  {
    id: '2026-11-23',
    date: '2026-11-23',
    title: 'Torjäger',
    h1: ['Tor', 'jäger'],
    cover: 'konter',
    theme: 'Schießen und Abschließen',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche war Dribbling dran, jetzt geht es um den Abschluss: Aufwärmen mit Hütchen-Kegeln, dann Pass-Jagd zu zweit, die Duell-Arena im 1 gegen 1 und Abschluss unter Druck im 2 gegen 1. Im Spiel zählen Direktschüsse doppelt.',
    ansage: '„Heute suchen wir den Torjäger der Woche. Merkt euch: Wer nicht schießt, kann nicht treffen!“',
    plan: [
      { d: 'kegeln', min: 12 },
      { d: 'passjagd', min: 10 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau: Langbänke an die Wand, aus den Pass-Jagd-Toren werden 2 Duell-Felder à 12 × 10 m.', 'Bei 9 Kindern: ein Feld mit 5, eins mit 4 Kindern.'] },
      { d: 'duell', min: 12 },
      { d: 'konter', min: 15 },
      { d: 'bande', min: 8 },
      { d: 'liga', min: 30, regel: 'Tor per Direktschuss (ohne vorherige Ballannahme) = 2 Punkte. Du rufst „Doppelt!“.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (zum Kegeln, dann 8 Pass-Tore, dann 2 Duell-Felder)'],
      ['2', 'Langbänke (in der Halle)'],
      ['12', 'Leibchen: 4 Rot, 4 Blau, 4 Gelb'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  },
  {
    id: '2026-11-16',
    date: '2026-11-16',
    title: 'Dribbelkönige',
    h1: ['Dribbel', 'könige'],
    cover: 'duell',
    theme: 'Mut im 1 gegen 1',
    ort: 'Halle',
    kinder: 12,
    intro: 'Sechs Stationen bauen aufeinander auf: Ball am Fuß, Finte, Duell, Passspiel, Abschluss. Am Ende wird alles im 4 gegen 4 angewendet.',
    ansage: '„Heute werden wir Dribbelkönige. Wer traut sich, seinen Gegenspieler auszuspielen? Fehler sind erlaubt. Nur Nicht-Probieren ist verboten.“',
    plan: [
      { d: 'ampel', min: 10 },
      { d: 'tore', min: 12 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau: Die 12 Tor-Hütchen werden zu 2 Duell-Feldern à 12 × 10 m.', 'Je Feld 3 Rot und 3 Blau einteilen, Leibchen verteilen.'] },
      { d: 'duell', min: 15 },
      { d: 'passjagd', min: 12 },
      { d: 'bande', min: 8 },
      { d: 'liga', min: 30 }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen, wandern von Station zu Station'],
      ['12', 'Leibchen: 4 Rot, 4 Blau, 4 Gelb'],
      ['1', 'grünes Leibchen extra fürs Ampel-Signal'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  }
];
