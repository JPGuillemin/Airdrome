# AGENTS.md — Airdrome

## Contraintes

### Général

- Ne pas modifier sans demande : `VERSION`, `android-twa/`, keystores, `dist/`, `artifacts/`, `.archive/`, `stats.html`, `txt`.
- Ne pas committer, pousser, rebaser ou changer de branche sans demande.
- Ne jamais lancer sans demande : `git reset --hard`, `git checkout -- .`, `git clean`, `git stash`, `git restore`.
- Vérifier `git status --short` avant d'éditer. Le code actif peut être un `.js` untracked (migration TS → JS) : ne pas éditer l'ancien `.ts`.
- Ne pas ajouter de dépendance sans demande.
- Ne pas modifier `public/service-worker.js` sans comprendre le précache.
- Node `>=22 <25`, npm.

### Player

- Un seul `AudioController` et un seul store player.
- Toute lecture passe par `playerStore` / `audio.loadTrack()`.
- Utiliser `pauseOrigin`. Ne pas réintroduire `userPaused` ni `pausedByDevice`.
- Ne pas appeler `play()` directement depuis le poll.
- Ne pas contourner `changeToken`, `inTransition` ou le préchargement `nextUrl`.
- Ne pas créer d'`AudioContext` avant le premier play.

### API

- Pas de `fetch` direct dans les composants : passer par `src/shared/api`.
- Ne pas écrire la queue serveur hors de `session.js`.

## Outils

| Commande | Usage |
|---|---|
| `npm run dev` | Serveur de développement Vite. |
| `npm run lint` | ESLint sur `src`. |
| `npm run typecheck` | `vue-tsc --noEmit`. |
| `npm run build` | Build production + service worker. |

## Vérifications

- `npm run lint` et `npm run typecheck` doivent passer.
- `npm run build` si le player, le build, le PWA, le router ou la config sont touchés.
- Player : déconnexion/reconnexion Bluetooth, pause manuelle, retour de visibilité, MediaSession, rechargement de la queue.
- API : mode offline et serveur sans extension optionnelle.
- UI : mobile et desktop.

## Directives syntaxiques

- `.editorconfig` : 2 espaces, LF, newline final, 100 colonnes max.
- JS : style « explicit, ES5-friendly » (`var`, fonctions/prototypes, `async/await`), pas de TypeScript ni de classes ES6 sans demande.
- Pas de point-virgule, quotes simples, 2 espaces. Suivre le fichier voisin ; pas de reformatage massif.
- JSDoc pour les fonctions publiques et les structures non évidentes.
- Commentaires en anglais, concis, avec bandeaux de section ; logs `console.info/warn/error` préfixés (`[devices]`, `[Audio]`…).
- Vue : `<script setup>`, Composition API, `var` + fonctions ; alias `@/`.
- Échanges en français ; code, commentaires et JSDoc en anglais.

## Règles impératives du mainteneur

- Seul le mainteneur est autorisé à modifier AGENTS.md
- Après chaque nouvelle implémentation executer
-- en local : ./sync.sh push
-- sur le serveur ssh://hyperion@nimbus/home/hyperion/Projects/Airdrome : ./build.sh ; sudo ./build-local-docker.sh
-- ne jamais executer git commit || push en local, à la place synchroniser le state git de ssh://hyperion@nimbus/home/hyperion/Projects/Airdrome vers local
-- le mainteneur execute git commit && push sur nimbus
