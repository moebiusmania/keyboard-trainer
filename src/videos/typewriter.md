---
title: Come funziona la macchina da scrivere?
url: /video/macchina-da-scrivere/
description: "Un video di due minuti per scoprire cosa succede dentro una macchina da scrivere: tasti, martelletti, nastro, carrello e campanello."
color: green
scenes_file: typewriter
order: 1
illustration: typewriter

# Words written inside the drawings
labels:
  kicker: Tanto tempo fa...
  title_1: Come funziona la
  title_2: macchina da scrivere?
  keys: tasti
  type_bars: martelletti
  type_bar: martelletto
  ribbon: nastro
  roller: rullo
  paper: foglio
  lever: leva
  key: tasto
  stamp: come un timbro!
  word: CIAO
  space: spazio
  line: C'era una volta
  enter: Invio
  new_line: = a capo
  wrong_word: LA CADA
  right_letter: S
  correction: bianchetto
  grandma: nonna
  grandchild: nipote
  your_turn: Tocca a te!

# One scene for each chapter. `duration` is in seconds;
# `at` is when a caption appears, in seconds from the start of its scene.
scenes:
  - title: Un salto nel passato
    duration: 11
    captions:
      - at: 0.3
        text: Ciao! Sono Tastino. Oggi facciamo un salto indietro nel tempo, quando i computer non c'erano ancora.
      - at: 6.5
        text: Si scriveva con la macchina da scrivere! Scopriamo come funziona.
  - title: Le parti
    duration: 15
    captions:
      - at: 0
        text: "Ecco una macchina da scrivere. Non ha la spina e non ha la batteria: funziona con la forza delle dita!"
      - at: 7
        text: "Guarda le sue parti: i tasti, i martelletti, il nastro con l'inchiostro, il rullo con il foglio e la leva."
  - title: Dentro il tasto
    duration: 19
    captions:
      - at: 0
        text: Guardiamo dentro! Ogni tasto è attaccato a una lunga leva.
      - at: 3.8
        text: Premi il tasto... e la leva fa saltare su un martelletto.
      - at: 8
        text: In cima al martelletto c'è la lettera in rilievo, scritta al contrario, come un timbro.
      - at: 13.5
        text: Il martelletto batte sul nastro pieno d'inchiostro e la lettera resta sul foglio. Tic!
  - title: Il carrello
    duration: 16
    captions:
      - at: 0
        text: Dopo ogni lettera, il carrello con il foglio fa un passettino verso sinistra.
      - at: 4.8
        text: Così la lettera dopo finisce proprio accanto. C, I, A, O... CIAO!
      - at: 10.8
        text: E lo spazio? È un tasto lungo che fa muovere il carrello senza scrivere niente.
  - title: DING! A capo
    duration: 17
    captions:
      - at: 0
        text: "Quando la riga sta per finire, suona un campanello: DING!"
      - at: 4.5
        text: "Allora si spinge la leva: il carrello torna all'inizio e il rullo fa salire il foglio di una riga."
      - at: 11.5
        text: Si dice «andare a capo». Sul computer c'è ancora, è il tasto Invio!
  - title: Martelletti incastrati
    duration: 16
    captions:
      - at: 0
        text: Attenzione! Se premi due tasti insieme, due martelletti si scontrano e si incastrano.
      - at: 5.5
        text: Bisognava fermarsi e liberarli con le dita, che si sporcavano d'inchiostro!
      - at: 10
        text: "Per questo le lettere usate spesso insieme furono messe lontane: è nata così la tastiera QWERTY."
  - title: E se sbaglio?
    duration: 11
    captions:
      - at: 0
        text: E se sbagli una lettera? Non c'è il tasto per cancellare!
      - at: 4
        text: Si usava il bianchetto, una vernice bianca, e poi si scriveva sopra. Meglio andare piano e con attenzione!
  - title: Nonna e nipote
    duration: 12
    captions:
      - at: 0
        text: "La tastiera del tuo computer è la nipote della macchina da scrivere: ha le lettere nello stesso ordine!"
      - at: 7
        text: "Adesso tocca a te: dita sulla riga di casa e... via!"
---

Video sulla macchina da scrivere. Le scene sono disegnate in
`src/components/videos/Typewriter.astro`; qui ci sono i testi e i tempi.
