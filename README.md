# Playable Concepts

**Play it: https://adhaka2901.github.io/playable-concepts/**

Learn deep learning ideas by playing with small animations. Each concept takes six short steps: the problem, your guess, an animation to play with, the rule, the code, and a question that comes back later so it sticks.

Version 1 has three concepts: gradient descent, backpropagation and vanishing gradients. Seven more are on the map as "Coming later".

It is one Expo (SDK 58) codebase for the web and iPhone. There is no server, login or tracking, and nothing leaves your device.

<p>
  <img src="docs/map.png" width="300" alt="The map of concepts, showing how each one builds on the last">
  <img src="docs/play.png" width="300" alt="The gradient descent animation: a ball rolling down a curve, with live numbers">
</p>

## Run it on your computer

You need Node 22.13 or newer.

```bash
git clone https://github.com/adhaka2901/playable-concepts.git
cd playable-concepts
npm install
npm run web      # opens the app in your browser
npm run ios      # iPhone simulator, needs a Mac with Xcode
```

### Checks

```bash
npm run typecheck
npm run lint         # also enforces the src/platform/ rule below
npm test             # math, review dates, saved progress, concept content, lint rule
npm run build:web    # writes dist/
npm run build:github # writes dist/ for GitHub Pages
npm run build:ios    # writes dist-ios/
npm run test:e2e     # plays the exported site in a browser, so run build:web first
```

The first time you run the browser tests on a new computer, run `npx playwright install chromium`. They save pictures of every screen in `screenshots/`.

## How it is organised

| Folder | What is in it |
| --- | --- |
| `src/math/` | All the math, as pure functions. No drawing, no React. |
| `src/concepts/` | One folder per concept, plus `registry.ts` (order on the map) and `upcoming.ts` (coming later). |
| `src/steps/` | The concept screen and its six steps. They work for any concept. |
| `src/home/` | The map and the progress panel. |
| `src/progress/` | What gets saved, and how damaged data is repaired. |
| `src/ui/` | Buttons, choices, steppers, the drawing canvas and the play/pause engine. |
| `src/platform/` | The only place allowed to touch browser features or AsyncStorage. |
| `src/app/` | The two routes. |
| `tests/` | Unit tests, the lint rule test and the browser tests. |

Lint fails if code outside `src/platform/` uses `window`, `document`, `localStorage` or similar, an HTML tag, a CSS file, or AsyncStorage directly. `tests/lint/` proves the rule fires.

## Add a concept

No screen needs to change.

1. Put the math in `src/math/your-idea.ts` as pure functions. Test it in `tests/unit/`, and check any gradient against `finiteDifference`.
2. Create `src/concepts/your-idea/`, named exactly like the concept's `id`, with:
   - `settings.ts`: the shape of the controls, their starting values, and `parse`, which rejects bad saved data.
   - `Picture.tsx`: a small drawing on a 100 × 100 canvas for the map.
   - `Stage.tsx`: the animation on a 400 × 250 canvas. Use `tick` for numbers and `position` for smooth movement.
   - `Controls.tsx`: built from `Stepper` and `Choices`, which already handle touch, keyboard and size.
   - `index.ts`: a call to `defineConcept({ ... })`. TypeScript lists anything you missed.
3. Add it to the end of the list in `src/concepts/registry.ts`, and remove it from `upcoming.ts`.
4. Run `npm test`. The shared tests check every concept: three sentences at most in the problem, valid answers, a map order that makes sense, and words for every tick.
   `tests/unit/concepts.test.ts` also lists the version 1 concepts and the seven coming later, so update that list.

A run is a number of whole **ticks**. Play, Pause, One step, Replay, saving and reduced motion all come from that.

## Put it online with GitHub Pages

The site lives at **https://adhaka2901.github.io/playable-concepts/**. Every push to `main` runs the checks and, if they pass, publishes the new version. `.github/workflows/github-pages.yml` does this.

**Turn it on once**

1. GitHub Pages is free for public repositories. A private one needs a paid GitHub plan. To make this one public, go to Settings, General, Danger Zone, Change visibility.
2. In Settings, Pages, set Source to **GitHub Actions**.
3. In the Actions tab, open "Publish to GitHub Pages" and choose **Run workflow**. The site is up when it turns green.

The site itself is always public, even if the repository is private.

**Try the same build on your computer**

```bash
npm run build:github
SITE_FOLDER=/playable-concepts npm run test:e2e
```

Good to know:

- GitHub serves the site from a folder named after the repository. If you rename the repository, change `SITE_FOLDER` in the workflow and the default in `scripts/build-github-pages.mjs`.
- GitHub Pages only knows real files, so the build writes one page per concept folder. A concept's folder name must match its `id`, and a test checks that.

### Another host

`npm run build:web` builds the site for hosts that serve it from the top of a domain, such as Cloudflare Pages. Use `dist` as the output folder and send unknown addresses to `index.html`. Cloudflare does that by itself, but skips folders called `node_modules`, which is why the fonts live in `assets/fonts/`.

## Turn it into an iPhone app (EAS and TestFlight)

You need a free [Expo account](https://expo.dev) and an [Apple Developer Program](https://developer.apple.com/programs/) membership (99 USD a year). You don't need a Mac: the build runs on Expo's servers.

1. In `app.json`, change `ios.bundleIdentifier` from `com.example.playableconcepts` to one you own, such as `com.yourname.playableconcepts`. You can't change it after your first upload.
2. Sign in and connect the project:
   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```
3. Build. Let it create the certificates when it asks:
   ```bash
   npx eas-cli@latest build --platform ios --profile production
   ```
4. Send the build to TestFlight:
   ```bash
   npx eas-cli@latest submit --platform ios
   ```
5. After Apple finishes processing it, open [App Store Connect](https://appstoreconnect.apple.com), go to TestFlight and add yourself as a tester. Install the TestFlight app on your iPhone and accept the invite.

`eas.json` already has the build profiles. **The iPhone version bundles without errors, but it has not been run on a phone or simulator yet.** Check the animations, light and dark mode, VoiceOver and larger text there before you share it.

## Choices made along the way

**Learning**
- Play always opens on the settings the guess was about, so the first run tests your guess. After that the guess is locked and you explore freely.
- The first Review answer, right or wrong, books the next review for tomorrow. Right answers then wait 3 and 7 days. After the 7-day review the concept is done.
- Reviews are due on calendar days, not after exact hours, so they are ready in the morning. If you answer late, the next gap counts from the day you answered.
- "Finished" means you answered the Review question once.
- Going back to an earlier step is always allowed. Later steps open in order.

**Math**
- Gradient descent uses the curve `w × w`, starts at 3 and runs for up to 12 steps. It stops early if the ball leaves the picture.
- Backpropagation uses two weights and no bias or activation function, so every number can be checked in your head.
- Vanishing gradients assumes every weight is 1 and every neuron gets the same input. ReLU counts as off at exactly 0, as in PyTorch.
- "Correction" is used for "gradient" until the word is introduced.
- The code samples use your current settings. While building this, all 265 possible samples were run in PyTorch 2.16 and printed exactly what the app shows.

**Design**
- Colours mean the same thing everywhere: blue is a number going forward, pink is a correction, yellow is progress, green is a good result.
- In vanishing gradients the ball's area, not its width, shows how much is left. The dashed ring is the starting size.
- With reduced motion on, the ball jumps from step to step instead of gliding. Every number still appears.

**Technical**
- The web build is a single-page app, because progress lives on the device and there is nothing to render on a server.
- If saved progress is damaged, that part starts fresh instead of crashing. If the device refuses to save, Home says so.
- ESLint stays on version 9 and Jest on version 29.

The fonts are Gabarito and Atkinson Hyperlegible, both under the SIL Open Font License (see `assets/fonts/`).
