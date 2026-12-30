# Cap France

A personal French learning app for reaching B1: spoken conversations with Gemini Live, spaced-repetition sentences, dictation, grammar drills, and a French, English and Spanish dictionary.

It is a static page with no server and no build step. Each person connects their own Gemini API key, which stays in their browser and is sent only to Google. Progress is saved in the browser too. **Never commit a key to this repository.**

- `content.js`: sentences, grammar topics, drills and situations. Only append sentences and drills, because saved progress refers to their position.
- `vocab.js`: vocabulary lessons (words, sentences, dialogues, role plays). Word ids are saved with progress, so never rename or reuse one.
- `grammar-more.js`, `vocab-more.js`: more of the same, plus the sentences to correct.
- `core.js`: progress, scheduling, answer checking, microphone and voice.
- `app.js`: the screens.
- `dict.js`: French definitions from the French Wiktionary (CC BY-SA).
- `gem.js`, `worklet.js`: Gemini calls and text.
- `claude/index.html`: the page for the edition that runs as a Claude artifact, without `gem.js`.
- `art.js`: the picture on the home screen, drawn in SVG.
- `icons.js`: icons from [Phosphor](https://phosphoricons.com) (MIT licence).
