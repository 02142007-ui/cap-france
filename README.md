# Cap France

A personal French learning app for reaching B1: spoken conversations with Gemini Live, spaced-repetition sentences, dictation, grammar drills, and a French, English and Spanish dictionary.

It is a static page with no server and no build step. Each person connects their own Gemini API key, which stays in their browser and is sent only to Google. Progress is saved in the browser too, and optionally synced through their own GitHub account. **Never commit a key to this repository.**

- `content.js`: sentences, grammar topics, drills and situations. Only append sentences and drills, because saved progress refers to their position.
- `vocab.js`: vocabulary lessons (words, sentences, dialogues, role plays). Word ids are saved with progress, so never rename or reuse one.
- `grammar-more.js`, `vocab-more.js`: more of the same, plus the sentences to correct.
- `grammar-b2.js`, `vocab-b2.js`: the B2 level, more situations and lessons. Load after the files above.
- `reads.js`: texts with questions, and the writing tasks. Order matters: progress is counted by position, so only append.
- `path.js`: levels, chapters and the order of the steps on My path. Every lesson, topic, situation, text and writing task belongs to one chapter.
- `france.js`: guides for settling in France, with official links. Rules checked December 2026.
- `core.js`: progress, scheduling, answer checking, microphone and voice.
- `app.js`: the screens.
- `dict.js`: French definitions from the French Wiktionary (CC BY-SA).
- `gem.js`, `worklet.js`: Gemini calls and text.
- `claude/index.html`: the page for the edition that runs as a Claude artifact, without `gem.js`.
- `art.js`: the picture on the home screen, drawn in SVG.
- `icons.js`: icons from [Phosphor](https://phosphoricons.com) (MIT licence).
- `sync.js`: keeps progress the same on several devices through a secret gist in the learner's own GitHub account. Each device writes only its own file, encrypted with a key made from the learner's code.
- `qr.js`: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT licence), loaded only to show the connection code.
