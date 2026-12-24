# CLAUDE.md — Commeat

You are building **Commeat**, a personal cookbook app where recipes are Markdown files and every change is a commit. The git metaphor is the soul of the product — not a tool for developers, but a cookbook for people who care about their recipes.

Refer to `commeat-brief.md` for full product context and `commeat-dev-plan.md` for the session-by-session build order.

---

## Stack

- **Framework**: React + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS (design tokens only — no hardcoded hex or px values)
- **State**: Zustand
- **Fonts**: Inter (titles + body) via the `inter-ui` package; Newsreader italic (accents) + IBM Plex Mono (labels, code) via Google Fonts
- **Sync**: GitHub API (OAuth)
- **Extraction**: Anthropic API (Claude) — `claude-sonnet-5-6`, using the API key each person adds in Settings

---

## Absolute rules

- **Never hardcode colors or spacing** — always use Tailwind design tokens
- **Never build MLP or Iteration features** — MVP only, always check the Out of Scope list
- **Never skip empty states** — every screen must handle the empty condition gracefully
- **Never use `any` in TypeScript** — define proper types in `types/`
- **Never put logic in pages** — pages are thin, logic lives in hooks and lib
- **Never skip error handling** — failed API calls and GitHub sync failures must surface clearly to the user

---

## Folder structure

```
src/
├── components/
│   ├── ui/              # Primitives only: Button, Card, Input, Textarea, Badge, Tag, IconButton, Dialog
│   ├── layout/          # Shell, Header, PageWrapper
│   └── recipes/         # RecipeCard, RecipeView, CommitHistory, ImportDialog
├── pages/               # Shelf.tsx, Recipe.tsx, Settings.tsx — thin, no logic
├── hooks/               # useRecipes.ts, useImport.ts, useGitHub.ts
├── lib/                 # parser.ts, extractor.ts, github.ts, readme.ts, mockData.ts
├── store/               # recipes.ts (Zustand)
├── types/               # recipe.ts — Recipe, CommitEntry, ShelfConfig
└── styles/              # tokens.css (design tokens), components.css (shared classes), style.css (app + recipe pages)
```

One concern per file. No component over 200 lines. Co-locate feature components, hooks, and types.

---

## Design tokens

`src/styles/tokens.css` is the single source of truth. Read it before touching colors: this section says what the tokens are for, not every value.

There are two themes. **Botanical** (light, default) is set on `:root`. **Dusk** (dark) overrides it on `:root[data-theme="dusk"]`. Check every color change in both.

### Layer 1 — Palette and primitives (never used in TSX)

| Botanical | Value | Role |
|---|---|---|
| `--forest` | `#081f1c` | Text, selected states, primary actions, feature panels |
| `--lime` | `#d3fa99` | Highlights on forest |
| `--leaf` | `#5f8f2a` | Bullets, small accents |
| `--paper` | `#eeeee9` | Page ground |
| `--cream` | `#fcfcf7` | Text on forest |
| `--clay` | `#b4503a` | Delete, error lines |

| Dusk | Value | Role |
|---|---|---|
| `--night` | `#021010` | Page ground |
| `--lamplit` | `#081f1c` | Cards, inputs, buttons |
| `--moss` | `#133129` | Tags, ingredients panel, version history |
| `--fern` | `#224b40` | Lines, hover |
| `--lichen` | `#406d61` | Control outlines, logo leaf |
| `--moonlight` | `#eef6f1` | Text |

The palette feeds the ramps `--white`, `--neutral-*`, `--green-*`, `--lime-*` and `--clay-*`. Dusk remaps them, so `--white` is a dark green there. The shared classes in `components.css` and `style.css` use some ramp steps directly. Prefer a semantic token in new rules.

### Layer 2 — Semantic tokens (use these)

| Group | Tokens |
|---|---|
| Backgrounds | `--bg-base` page, `--bg-surface` quiet fill, `--bg-surface-raised` cards, `--bg-hover`, `--bg-frosted`, `--overlay-bg` |
| Text | `--text-primary`, `--text-secondary`, `--text-inverse`, `--text-link` |
| Borders | `--border-default`, `--border-strong`, `--card-border` |
| Primary action | `--action-primary-default`, `--action-primary-hover` |
| Secondary action | `--action-secondary-default`, `--action-secondary-border` |
| Destructive action | `--action-destructive-default`, `--action-destructive-hover`, `--action-destructive-text` |
| Accents | `--accent-primary`, `--accent-secondary`, `--accent-secondary-bg`, `--accent-secondary-text` |
| Selected | `--selected-bg`, `--selected-text`, `--check-border` |
| Feature panel | `--panel-bg`, `--panel-text`, `--panel-muted`, `--panel-accent`, `--panel-row`, `--panel-hover`, `--panel-ring` |
| Switches | `--switch-off-bg`, `--switch-off-border`, `--segment-bg`, `--segment-active` |
| Feedback | `--feedback-error-*`, `--feedback-success-*`, `--feedback-warning-*` (each has `bg`, `text`, `border`) |
| Diff | `--diff-add-*`, `--diff-del-*` (each has `bg`, `text`, `bar`) |
| Focus | `--focus-ring`, `--focus-color` |

### Spacing, shape and motion

- Spacing: `--sp-1` (4px) to `--sp-9` (96px)
- Radius: `--r-sm`, `--r-md`, `--r-lg`, `--r-xl`, `--r-2xl`, and `--r-pill` for buttons and chips
- Shadow: cards are flat with a line. `--e-3` is for floating or hovered things, `--e-fab` for the add button
- Motion: `--t-fast`, `--t-base`, `--t-slow` with `--ease` or `--ease-out`
- Type: `--ts-*` for whole text styles, `--t-*` and `--lh-*` for a single size or line height

### Rule

- **Palette and primitives** are defined in `tokens.css` only, and never referenced in TSX
- **Semantic tokens** are the only color tokens used in components
- Adding a color = add it to the palette, point a semantic token at it, then give it a Dusk value

### Tailwind v4 constraint — do not try to fix this

JSX rarely uses Tailwind color utilities directly. Most colors are applied through CSS classes like `.btn-primary`, `.card`, `.prose` — all driven by `:root` semantic tokens.

`@theme` is intentionally mostly unused. Tailwind v4's `@theme` requires static values and cannot resolve `var()` references, which means it cannot point at `:root` variables. The duplication between `@theme` and `:root` is the known, accepted cost of having both systems.

**Never attempt to unify `@theme` and `:root` by inlining hex values into `@theme` — that defeats the purpose of the semantic layer. Leave the duplication as-is.**

Typography: `--font-display` and `--font-body` → Inter, `--font-serif` → Newsreader (italic only), `--font-mono` → IBM Plex Mono. Never use system-ui as a primary font.

- Titles are light and tight: use `--fw-display` / `--fw-title` and `--track-display` / `--track-title`, never bold
- Keep Inter on `inter-ui`: Google's copy lacks the alternate letters set in `--font-features`

---

## Data model

### Recipe type

```ts
interface Recipe {
  title: string
  origin: string
  importedFrom: string
  committedAt: string        // ISO date
  version: number
  forkOf: string | null
  tags: string[]
  prepTime: string
  cookTime: string
  servings: number
  quote?: string             // optional — "Grandma always said..."
  ingredients: string[]
  steps: string[]
  notes?: string
  commits: CommitEntry[]
}

interface CommitEntry {
  version: number
  date: string               // ISO date
  message: string
}

interface ShelfConfig {
  theme: string              // e.g. "botanical"
  cardLayout: 'portrait'
  printFormat: 'A5'
}
```

### Recipe file format

Recipes are stored as `.md` files with YAML frontmatter. Use `gray-matter` to parse. `lib/parser.ts` handles all serialization — never parse markdown outside of that file.

### File naming — recipeSlug()

Every recipe maps to `recipes/[slug].md` in the GitHub repo. The slug is always derived from the title at commit time:

```ts
export function recipeSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
// "Grandma Marie's Tomato Sauce" → "recipes/grandmas-maries-tomato-sauce.md"
```

- Always call `recipeSlug(recipe.title)` in `lib/github.ts` to compute the file path
- Never hardcode file paths
- Never store the slug in the recipe frontmatter

---

## Key interactions & copy

| Action | UI label |
|--------|----------|
| Save a new recipe | "Commit recipe" |
| Save an edit | "Commit changes" |
| Version note | "Commit message" |
| Duplicate a recipe | "Fork recipe" *(MLP — do not build)* |

Tone: warm, personal, quietly nerdy. Never clinical, never cutesy. Placeholder copy should feel like a real cookbook, not generic app copy.

---

## Component conventions

```tsx
// Button — always use variants, never custom styles
<Button variant="primary" size="md">Commit recipe</Button>
<Button variant="ghost" size="sm">Cancel</Button>

// Card — always surface-raised bg + line + --r-2xl
<Card className="p-6">...</Card>

// Tag — origin and category labels
<Tag>Grandma Marie</Tag>
<Tag>Italian</Tag>
```

Touch targets: minimum 44px height on all interactive elements.

---

## Session checkpoints

Complete each session fully before starting the next. Each session ends in a clean, committable state. Current session order:

1. Scaffold + design tokens
2. Types + mock data
3. Markdown parser (`lib/parser.ts`)
4. UI primitives
5. Shelf page
6. Recipe view page
7. Inline editor + commit flow
8. ImportDialog + AI extraction
9. GitHub sync
10. README auto-generation
11. Settings page + polish

---

## Out of scope — never build these

- Bookshelf / spine UI
- Watercolor illustration generation
- Recipe forking
- Print / PDF export
- Book aging or wear system
- Public cookbook sharing
- Themes beyond Botanical and Dusk (Dusk lives in `tokens.css` under `:root[data-theme="dusk"]`)
- Any print-on-demand integration

If a feature isn't in the session plan, don't build it.