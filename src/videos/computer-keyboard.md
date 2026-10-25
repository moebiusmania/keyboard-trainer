---
title: Come funziona la tastiera del computer?
url: /video/tastiera-del-computer/
description: "Un video di due minuti per seguire il viaggio di una lettera: dal tasto, dentro la tastiera, fino allo schermo del computer."
color: purple
scenes_file: computer-keyboard
order: 2
illustration: keyboard

# Words written inside the drawings
labels:
  title_1: Viaggio dentro
  title_2: la tastiera!
  keycap: cappuccio
  dome: gommino
  sheet_top: foglio con i fili
  spacer: foglio con i buchi
  sheet_bottom: foglio con i fili
  air: aria
  rows: righe
  columns: colonne
  brain: cervellino
  found: "riga 2, colonna 1"
  code: "4"
  list_title: Tastiera italiana
  list_line: "4 → A"
  italy: Italia
  france: Francia
  shift: Maiusc
  backspace: Cancella
  enter: Invio
  your_turn: Tocca a te!

# One scene for each chapter. `duration` is in seconds;
# `at` is when a caption appears, in seconds from the start of its scene.
scenes:
  - title: Si parte!
    duration: 10
    captions:
      - at: 0.3
        text: Ciao! Hai mai pensato a cosa succede quando premi un tasto del computer?
      - at: 5
        text: Facciamo un viaggio dentro la tastiera. Rimpiccioliamo... e si parte!
  - title: Un panino di strati
    duration: 15
    captions:
      - at: 0
        text: Sotto ogni tasto ci sono tanti strati, uno sopra l'altro, come in un panino!
      - at: 5
        text: Il cappuccio con la lettera, un gommino che fa da molla e tre fogli di plastica, con dei fili disegnati sopra.
  - title: Clic! Il contatto
    duration: 17
    captions:
      - at: 0
        text: Sui fogli ci sono due puntini di metallo, uno sopra e uno sotto. Tra loro c'è un po' d'aria e non si toccano.
      - at: 7
        text: Premi il tasto. Il gommino si schiaccia, i puntini si toccano e la corrente passa!
      - at: 12.5
        text: Quando lasci il tasto, il gommino lo fa tornare su, come una molla.
  - title: La griglia
    duration: 17
    captions:
      - at: 0
        text: I fili di tutti i tasti formano una griglia, con righe e colonne, come nella battaglia navale!
      - at: 5.5
        text: Un piccolo cervello elettronico controlla tutti gli incroci, centinaia di volte al secondo.
      - at: 11
        text: Trovato! Riga 2, colonna 1. È stato premuto il tasto della A.
  - title: Il viaggio nel cavo
    duration: 19
    captions:
      - at: 0
        text: "Il cervellino non manda una lettera: manda un numero, il codice del tasto. Per la A è il numero 4."
      - at: 7.5
        text: Il computer riceve il numero, guarda nel suo elenco della tastiera italiana e scrive la A sullo schermo.
      - at: 14.5
        text: Tutto questo succede in un attimo, più veloce di un battito di ciglia!
  - title: Una A o una Q?
    duration: 13
    captions:
      - at: 0
        text: Lo sapevi? In Francia le lettere della tastiera sono in un ordine un po' diverso.
      - at: 5.5
        text: Lo stesso tasto, con lo stesso numero 4, in Francia scrive una Q! Il computer deve sapere che tastiera hai.
  - title: Tasti speciali
    duration: 16
    captions:
      - at: 0
        text: "Il computer capisce anche due tasti premuti insieme: Maiusc più A fa la A maiuscola."
      - at: 7
        text: Con il tasto Cancella gli errori spariscono. E Invio va a capo, come la leva della macchina da scrivere!
  - title: Tocca a te!
    duration: 11
    captions:
      - at: 0
        text: "Ecco il viaggio di una lettera: tasto, contatto, griglia, cervellino, cavo, computer... e schermo!"
      - at: 6.5
        text: "Adesso tocca a te: dita sulla riga di casa e... via!"
---

Video sulla tastiera del computer. Le scene sono disegnate in
`src/components/videos/ComputerKeyboard.astro`; qui ci sono i testi e i tempi.
