# Havens UI Refinement Plan (resumable)

> **If you are a different model resuming this work:** read this whole file, then continue from the first unchecked
> item in [Progress Checklist](#progress-checklist). After finishing each item, tick its box **in this file** before
> moving on. Verify with `cd d:\Haven\Havens\ui; npm run build` (must exit 0). Do **not** touch Rust
> (`haven-core`, `haven-desktop`) — the user writes/owns the backend. Do not run `cargo` (MSVC linker missing in sandbox).

- **Started:** 2026-12-14
- **Scope:** `d:\Haven\Havens\ui` only (React + TypeScript + Vite + plain CSS).
- **User request:** "Make the UI better while preserving the system design view. Change the fonts (current look is
  typical AI-generated UI), customize it to be better, increase UX."
- **Source of truth for the look:** `d:\Haven\Havens\design.md` and `system_design.md` §6.

---

## 1. Design constraints (DO NOT VIOLATE)

From `design.md` / `system_design.md`:

- Keep **orange (#FF7700 family) + warm ivory + charcoal** identity. Orange only for: branding, selected nav, primary
  actions, focus, small accents.
- Keep the **information architecture**: Sidebar → Item List → Detail Panel. Evolve, do not replace.
- **No** emoji as UI decoration, **no** glassmorphism/backdrop blur, **no** heavy shadows/glows, **no** gradient-heavy
  backgrounds, **no** neon security colours, **no** bento/pills everywhere.
- **No "everything is a card"**: detail view uses flat sections with 1px hairline dividers.
- Radii hierarchy: panels 10–14px, containers 8–10px (we use 8px), controls 6px, small 4px. Pills only for
  semantic tags/status.
- Uppercase + letter-spacing **only** for: nav section headers, small metadata, security indicators. Normal form labels
  use natural case.
- Animation subtle and functional; calm. (The `quake` animation on the unsaved Save/Discard bar is a deliberate user
  request — keep it, horizontal only.)
- App is **offline-first** → fonts must be **bundled locally** (no Google Fonts CDN at runtime).

## 2. Decisions made

| Topic | Decision | Why |
| --- | --- | --- |
| UI sans font | **IBM Plex Sans** (`@fontsource/ibm-plex-sans`, 400/500/600/700) | Reads as desktop/tool software, mature, not the default "AI SaaS" Jakarta/Inter look |
| Mono font | **IBM Plex Mono** (`@fontsource/ibm-plex-mono`, 400/500/600) | Pairs with Plex Sans; replaces Space Mono (very recognisable AI-demo font) |
| Display font | **Newsreader** (`@fontsource/newsreader`, 500/600) | Warm "personal notebook" serif for the HAVEN wordmark, workspace heading, modal titles only. Gives personality without being playful |
| Font loading | `@fontsource/*` imports in `src/main.tsx`, remove Google Fonts `<link>` from `index.html` | Offline-first; bundled by Vite |
| Sidebar | Replace orange gradient with a **flat** orange (dark theme: flat deep orange) | design.md: avoid excessive gradients |
| Shadows | Reduce panel shadow; modals keep one restrained shadow | design.md: restrained depth |
| Focus | Add consistent `:focus-visible` orange 2px ring on buttons/inputs/list rows | UX + accessibility |

## 3. Progress Checklist

Legend: `[ ]` todo · `[x]` done. Update this as you go.

### Phase A — Foundation (fonts + tokens)
- [x] A1. `npm install @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono @fontsource/newsreader` in `ui/` (needs network → run outside sandbox)
- [x] A2. Import font CSS in `src/main.tsx`; remove Google Fonts `<link>`s from `ui/index.html`
- [x] A3. `src/styles/tokens.css`: new `--font-sans/--font-mono/--font-display`, radii hierarchy tokens, softer shadows, `--focus-ring`
- [x] A4. `src/styles/base.css`: global `:focus-visible`, button pressed states (tactile), natural-case `.field-label-text`, `body` font-size 14px / tighter line-height

### Phase B — Visual refinement (per area)
- [x] B1. **Unlock screen** (`auth.css`, `AuthScreen.tsx`): Newsreader HAVEN wordmark, calmer hero, less glow
- [x] B2. **Sidebar** (`sidebar.css`): flat orange, remove gradient/heavy shadow, calmer eyebrows (reduce letter-spacing)
- [x] B3. **Workspace header** (`workspace.css`): Newsreader `h2`, search clear affordance styling
- [x] B4. **Item list** (`workspace.css`, `ItemList.tsx`): denser desktop-list rows, clearer selected state, hover/pressed states, unsaved dot on the item being edited (CSS `.item-dirty-dot` done; TSX wiring is C4)
- [x] B5. **Detail panel** (`workspace.css`, `ItemDetail.tsx`): flat sections, natural-case labels, quieter badges, tactile action buttons
- [x] B6. **Modals/Settings/Toast** (`modals.css`, `overlays.css`): Newsreader titles, restrained shadow, consistent radii

### Phase C — UX improvements
- [x] C1. **Keyboard**: `Ctrl+F` or `/` focus search, `Ctrl+N` new item, `Esc` clears search (when focused), `↑/↓` move selection in list (uses `trySelectItem`, so the unsaved-item guard still applies). _(`Enter`-to-focus-title intentionally not implemented.)_
- [x] C2. **Search**: clear (×) button inside the input + "N results for …" shown in the header subheading
- [x] C3. **Empty states**: distinct copy/actions for empty vault, no search results, empty filter (`ItemList.tsx` `emptyKind`)
- [x] C4. **Unsaved dot** on the list row being edited (`dirtyItemId` prop)
- [x] C5. **Shortcut hints**: search placeholder `(Ctrl+F)`, Add Item `Ctrl+N`, clear search `Esc`; Lock/Sidebar toggle already had hints
- [x] C6. Reduced-motion rule in `responsive.css` is global (`*`), so new transitions are covered

### Phase D — Verify
- [x] D1. `npm run build` exits 0 (verified 2026-12-14, 55 modules)
- [x] D2. Re-read this checklist; tick everything; add notes to "Resume notes" below
- [x] D3. Final summary to the user (what changed, how to see it, shortcuts list)

## 4. File map (where things live)

```
ui/
  index.html                      # fonts <link> removed in A2
  package.json                    # @fontsource deps added in A1
  src/
    main.tsx                      # font imports (A2)
    App.tsx                       # state, shortcuts, trySelectItem, auto-lock, resizer
    components/
      AuthScreen.tsx  Sidebar.tsx  ItemList.tsx  ItemDetail.tsx  Titlebar.tsx
      Toast.tsx  LockingOverlay.tsx  modals/*.tsx
    styles/
      index.css (imports)  tokens.css  base.css  titlebar.css  auth.css
      sidebar.css  workspace.css  modals.css  overlays.css  responsive.css
```

Existing behaviours that **must keep working** (user already tested & accepted them):
unsaved-item guard + horizontal quake on Save/Discard, lock/close guards (`getPendingDraftRef`), draggable list
resizer (`--list-width`, `panel-resizer`), password hint flow (click-to-reveal), Recent Vaults existence check,
auto-lock 15s warning (any activity cancels), clipboard auto-clear, Open URL via `open_external_url`,
Saved status text in sidebar (non-button when clean), Import/Export intentionally hidden.

## 5. Resume notes (append as you work)

- All phases complete as of 2026-12-14. Remaining ideas if the user wants more polish: restyle `ItemDetail.tsx` field rows with
  more hairline-only treatment, add `title` hint to the sidebar Save button, visually review in the running app (needs
  `cargo tauri dev`, which the user runs from their own terminal).
