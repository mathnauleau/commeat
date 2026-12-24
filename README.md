# Commeat

*Your recipes, committed.*

Commeat is a personal cookbook where every recipe is a Markdown file and every change is a commit. It isn't a tool for developers: it's a cookbook for people who care about their recipes, with a history that never forgets how you used to make them.

**[Open the app](https://commeat.vercel.app)** · **[Browse the recipes](https://github.com/mathnauleau/commeat-recipes)** · **[See what's new](https://github.com/mathnauleau/commeat/releases)**

## What it does

- **A shelf of recipes** you can search and filter by tag
- **Recipe pages made for cooking**, with ingredients to tick off, a switch that keeps the screen awake, and full screen on tablets
- **Preview or Markdown**: read the finished page, or the file behind it
- **Recipe import** from a link, pasted text or a photo, written up by Claude for you to review
- **A commit for every change**, saved to your own GitHub repo
- **Two themes**: Botanical for daylight, Dusk for low light

## Set it up

You can read recipes without an account. The rest is set up in **Settings**.

### Connect GitHub to save recipes

1. On GitHub, open **Settings → Developer settings → Personal access tokens** and create a classic token with the `repo` scope.
2. Paste it into Commeat under **Settings → GitHub**.

If you don't have a public repo named `commeat-recipes` yet, Commeat creates one in your account and saves your recipes there.

> The app shows the cookbook set in [`src/shelf.json`](src/shelf.json). To read your own instead, run your own copy and change `repoOwner` to your GitHub username.

### Add a Claude key to import recipes

1. Create an API key in the [Claude Console](https://platform.claude.com/settings/keys).
2. Paste it into Commeat under **Settings → Recipe import**.

Imports are billed to your Anthropic account. When you import from a link, the page is fetched through [allorigins.win](https://allorigins.win), a third-party service.

Your token and key are stored unencrypted in your browser, so avoid adding them on a shared computer.

## Write a recipe

Each recipe is one file in the `recipes/` folder of the cookbook repo:

```markdown
# Classic Scones
**Tags:** Breakfast
**Prep time:** 30 min

> Light, fluffy and golden.

## Ingredients
- 500 g plain flour
- 2 tsp baking powder

## Steps
1. Preheat the oven to 190°C.
2. Mix, shape and bake for 15–20 minutes.

## Notes
Best served warm.

## Version History
| version | date | message |
| --- | --- | --- |
| v1 | 2026-06-08 | Exactly as found |
```

## Run it locally

You need Node.js 20.19 or later in the 20 series, or 22.12 or later.

```bash
git clone https://github.com/mathnauleau/commeat.git
cd commeat
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app with live reload |
| `npm run build` | Type-checks and builds into `dist/` |
| `npm run preview` | Serves the built app |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code style |

To skip Settings while developing, put your credentials in `.env.local`:

```bash
VITE_GITHUB_TOKEN=
VITE_ANTHROPIC_API_KEY=
```

Vite copies these values into the built app, where anyone can read them. Leave them empty for any build you publish.

## How it's built

React, TypeScript, Vite, Tailwind CSS and Zustand, with the GitHub API for storage and the Claude API for imports. There is no server: everything runs in the browser.

The typography is inspired by [Florivern](https://sparkly-list-225739.framer.app/shop), a Framer site: light Inter titles, Newsreader italics and IBM Plex Mono labels. Colors, type and spacing are defined in [`src/styles/tokens.css`](src/styles/tokens.css).
