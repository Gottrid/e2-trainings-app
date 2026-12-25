// Trainingseinheiten. Jede Woche kommt oben eine neue dazu.
// plan: { d: '<Übungs-id aus drills.js>', min: Minuten, regel?: 'Sonderregel (nur Liga)' } oder { pause: Minuten, notes: [...] }

export const SESSIONS = [
  {
    id: '2026-12-28',
    date: '2026-12-28',
    title: 'Abwehrchefs',
    h1: ['Abwehr', 'chefs'],
    cover: 'drucksichern',
    theme: 'Verteidigen: Ball erobern im Team',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche haben die Kinder nach dem Ballgewinn blitzschnell umgeschaltet. Heute lernen sie, wie man den Ball überhaupt erobert: erst allein im 1 gegen 1, dann zu zweit mit Druck und Sichern und am Ende als ganzes Team im Banden-Fußball.',
    ansage: '„Heute werdet ihr Abwehrchefs: Einer macht Druck, einer sichert, und zusammen holen wir uns den Ball!“',
    plan: [
      { d: 'ballsumo', min: 10 },
      { d: 'mittezu', min: 12 },
      { d: 'drucksichern', min: 12 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau für Halt durch!: Die 4 Startmarken an der Mittellinie bleiben liegen. Dazu je Hallenhälfte 1 Wendehütchen 1 m hinter die Mittellinie, zwischen die Startmarken.', 'Einteilen: je Tor 3 Rot und 3 Blau. Blau stellt Torwart, Verteidiger und Helfer.', 'Danach für den Banden-Fußball: Hütchen einsammeln, je Hallenhälfte 2 Langbänke umgedreht an die Enden legen. 4 Dreierteams bilden.'] },
      { d: 'haltdurch', min: 12 },
      { d: 'bandenfussball', min: 11 },
      { d: 'liga', min: 30, regel: 'Tor zählt doppelt, wenn der Torschütze oder der Vorlagengeber den Ball vorher selbst erobert hat. Das Kind ruft „Erobert!“, du entscheidest.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (4 fürs Ball-Sumo-Feld, 12 für Mitte zu!, davon 4 als Startmarken bei Druck und Sichern und 6 bei Halt durch!)'],
      ['4', 'Langbänke (2 je Hallenhälfte für den Banden-Fußball)'],
      ['12', 'Leibchen: 6 Rot, 6 Blau'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  },
  {
    id: '2026-12-21',
    date: '2026-12-21',
    title: 'Blitzkonter',
    h1: ['Blitz', 'konter'],
    cover: 'pingpong',
    theme: 'Umschalten: Ball gewonnen, ab nach vorn',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche haben die Kinder gelernt, ihren Gegner mit einer Finte auszuspielen. Heute geht es um den Moment danach: Wer nach Ballgewinn oder Ballverlust schneller umschaltet, gewinnt.',
    ansage: '„Heute lernt ihr den Blitzkonter: Ball gewonnen, sofort nach vorn, Ball verloren, sofort zurück!“',
    plan: [
      { d: 'rotblau', min: 10 },
      { d: 'ballraeuber', min: 10 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau für die Abpraller-Runde: je Hallenhälfte 4 Hütchen an der Wand, 4 als Slalom und 2 Langbänke. Die 4 Hütchen vom Ballräuber-Feld wandern mit.', 'Einteilen: je Tor 6 Kinder, einer geht ins Tor, einer als Passspieler ins 2. Tor.', 'Danach fürs Wettrennen: Bänke an die Wand, je Hallenhälfte 3 Rot und 3 Blau mit Nummern an der Mittellinie, 2 Hütchen bleiben stehen.', 'Für den Ping-Pong-Konter: in jedes Tor 4 Bälle, 4 Hütchen markieren die Wartezonen in den Ecken.'] },
      { d: 'abpraller', min: 12 },
      { d: 'rennen', min: 10 },
      { d: 'pingpong', min: 15 },
      { d: 'liga', min: 30, regel: 'Tor innerhalb von 5 Sekunden nach einem Ballgewinn zählt doppelt. Du zählst nach dem Ballgewinn laut bis 5 und rufst bei einem Treffer „Blitz!“.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (4 fürs Feld bei Rot oder Blau und beim Ballräuber, dann 16 für die Abpraller-Runde, 2 fürs Wettrennen, 4 für die Wartezonen beim Ping-Pong-Konter)'],
      ['4', 'Langbänke (2 je Hallenhälfte für die Abpraller-Runde)'],
      ['12', 'Leibchen: 6 Rot, 6 Blau'],
      ['3', 'gelbe Leibchen für die Ballräuber'],
      ['2', 'Handballtore (in der Halle)'],
      ['1', 'Pfeife'],
      ['12', 'Trinkflaschen, Kinder bringen eigene mit']
    ]
  },
  {
    id: '2026-12-14',
    date: '2026-12-14',
    title: 'Finten-Werkstatt',
    h1: ['Finten', 'werkstatt'],
    cover: 'fintenduell',
    theme: '1 gegen 1: Finte lernen und anwenden',
    ort: 'Halle',
    kinder: 12,
    intro: 'Letzte Woche ging es um den ersten Kontakt, heute lernen die Kinder, was danach kommt: den Gegner mit einer Finte ausspielen. Die Einheit ist aufgebaut wie im Nachwuchsleistungszentrum: erst Schnelligkeit und Passen im Eckla, dann die Finte in Stufen lernen, dann im 1 gegen 1 und im 2 gegen 2 anwenden.',
    ansage: '„Heute lernt jeder den Übersteiger. Am Ende spielt ihr damit euren Gegner aus und schießt aufs Tor!“',
    plan: [
      { d: 'sprintleiter', min: 10 },
      { d: 'eckla', min: 10 },
      { d: 'fintenschule', min: 15 },
      { pause: 3, notes: ['Trinken und durchatmen.', 'Umbau: Aus den Finten-Bahnen werden je Hallenhälfte 2 Hütchen für die Verteidiger-Zone, 9 m vor dem Tor. Die übrigen 12 Hütchen an die Seite legen.', 'Einteilen: je Tor 3 Rot, 2 Blau und 1 Torwart, Leibchen verteilen.', 'Nach dem Finten-Duell: 3 Felder fürs Aufsteiger-Turnier mit den 12 Hütchen, 6 Zweierteams. Ein Punkt nach einer Finte zählt doppelt.'] },
      { d: 'fintenduell', min: 12 },
      { d: 'linientore', min: 10 },
      { d: 'liga', min: 30, regel: 'Tor, bei dem der Schütze vorher einen Gegner mit einer Finte ausgespielt hat, zählt doppelt. Das Kind ruft „Finte!“, du entscheidest.' }
    ],
    material: [
      ['14', 'Bälle (12 + 2 Reserve)'],
      ['16', 'Hütchen (10 für die Sprint-Leiter, 8 fürs Eckla, 16 für die Finten-Schule, 4 fürs Finten-Duell, 12 fürs Aufsteiger-Turnier)'],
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
