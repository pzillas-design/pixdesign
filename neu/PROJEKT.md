# pzillas.com – neue Webseite

Neubau der Webseite von Michael Pzillas mit dem PIX-Logo. Seit 27.12.2026 live auf pixdesign.me. Der frühere PIX-KI-Chat ist geparkt, sein letzter Stand liegt im Zweig `pix-chat-alt`.

## Weiterarbeiten
1. Die Webseite liegt in `neu/site/`, reines HTML, CSS und JavaScript, kein Build nötig.
2. In einem eigenen Zweig ändern, dann `python3 neu/test/pruefen.py` laufen lassen und die Bilder in `neu/test/bilder/` ansehen.
3. Zweig pushen: Vercel (Projekt `pixdesign`) baut daraus eine Vorschau.
4. **`main` ist live auf pixdesign.me.** Erst nach `main`, wenn Michael sein Okay gibt.

Michael schreibt kurz und auf Deutsch, ist UX-Designer und kein Programmierer. Antworten kurz halten, Ergebnisse als Bild oder Link zeigen.

## Ordner
- `site/index.html`: alle Seiten in einer Datei (`start`, `#fotografie`, `#filme`, `#impressum`), dazu die Styles
- `site/scroll.js`: Seitenwechsel, Scroll-Szenen (`rein` = beim Hereinkommen, `fest` = stehende Bühne), Ease-Kurve `mag()`, Player
- `site/story.js`: Webprojekte als Stories, drei Bilder je Projekt, Texte stehen oben in der Datei
- `site/film.js`: 15-Sekunden-Startfilm auf Canvas
- `site/img/`: Bilder und kurzer BZM-Clip ohne Ton
- `canvas/`: Kopie der Entwürfe aus Claude Design (Startseiten A/B/C, Film, Standbilder)
- `test/`: Prüfskript
- Weitere Fotos: `public/media/` im selben Repo

## Gestaltung
- Schrift: Google Sans Flex (variabel), liegt in `site/font/`, wird nicht von Google geladen. Überschriften meist ganz breit, der Breiteneffekt nur selten.
- Schwarz ist immer die Grundfarbe. Farbe nur als Akzent, keine vollen Farbflächen: Foto Blau `#1400ff`, Video Rot `#ff0000`, Design Grün `#80ff00`.
- Ruhig bleiben: ein Effekt pro Bildschirm, je Bereich nur seine eine Akzentfarbe, viel Schwarz.
- Bereiche nur durch viel Schwarz trennen, keine Linien oder Trenner (ausprobiert und verworfen).
- Startfilm: keine roten Pfeilecken als Übergang, das Bild öffnet sich als Spalt in der Mitte.
- Viel Luft nach oben und unten, seitlich bis an die Ränder.
- Bewegung „Magnet“: wird zum Ende schneller und dockt an. Ab und zu leichtes 3D, abhängig vom Scrollen.
- Menü: Design, Fotos, Videos, Kontakt. 17 px, normale Schreibweise. Inaktiv wie der Satz „Ich bin Michael“ (Breite 100, Stärke 500), bei Hover und aktiv breit und fett, sehr schnelle Animation (0,12 s).
- UX/UI und KI sind ein gemeinsamer Bereich (im Menü „Design“). Keine Detailseiten für Webprojekte, nur Stories.
- Videos immer mit echtem Standbild, keine gezeichneten Icons.
- Film: Text klein und einzeilig, Wichtiges in der Mitte. Slogan „Bright shots. Smooth cuts. Crispy pixels.“ endet ganz breit, drei RGB-Pixel als Punkt, kein Logo am Ende, kein springender Punkt.

## Videos
- BZM-Thiel: https://www.youtube.com/watch?v=Z-kWDh_jrPg
- Endstation Teneriffa: https://www.youtube.com/watch?v=TZHdM6rKTZI
- Augmented Spaces: https://vimeo.com/636544067
- Telroth, Ein Tag mit ITler Evgenij: https://www.youtube.com/watch?v=CEKRLxDiFQU

Der Player öffnet auf der eigenen Domain und in der Vercel-Vorschau direkt auf der Seite, in der Claude-Vorschau den Link.

## Als Nächstes
- Datenschutzerklärung
- pzillas.com bei Squarespace auf Vercel zeigen lassen (die Domain ist dort registriert, bezahlt bis 11. März 2027), danach die Squarespace-Webseite kündigen
