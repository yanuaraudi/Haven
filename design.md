---
name: Haven Vault
description: A quiet, zero-knowledge desktop credential vault with warm parchment craft and a single terracotta-orange spine.
colors:
  haven-ember: "#FF7700"
  haven-ember-deep: "#E66A00"
  haven-ember-sidebar: "#FF7A0A"
  haven-ember-sidebar-dark: "#D96200"
  warm-parchment: "#F1F0EB"
  parchment-deep: "#E8E7E0"
  ivory-paper: "#FBFAF6"
  muted-linen: "#F4F3ED"
  stone-tint: "#E9E8E1"
  ink-charcoal: "#1D211E"
  muted-ink: "#59605B"
  faint-ink: "#858A84"
  deep-pine-charcoal: "#171A18"
  pine-surface: "#202421"
  pine-muted: "#282D29"
  pine-strong: "#343A35"
  warm-ivory-ink: "#EEF0E9"
  forest-sage: "#47765F"
  terracotta-rust: "#B7443A"
  terracotta-wash: "#F8E6E3"
typography:
  display:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "1.625rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Newsreader, Georgia, Times New Roman, serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.005em"
  title:
    fontFamily: "IBM Plex Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0em"
  body:
    fontFamily: "IBM Plex Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "IBM Plex Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  mono:
    fontFamily: "IBM Plex Mono, Consolas, monospace"
    fontSize: "0.84375rem"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.haven-ember}"
    textColor: "{colors.ivory-paper}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "38px"
  button-primary-hover:
    backgroundColor: "{colors.haven-ember-deep}"
  button-secondary:
    backgroundColor: "{colors.muted-linen}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "38px"
  button-danger-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.terracotta-rust}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "38px"
  input-field:
    backgroundColor: "{colors.muted-linen}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
    height: "40px"
  sidebar-panel:
    backgroundColor: "{colors.haven-ember-sidebar}"
    textColor: "#2A1C0E"
    rounded: "{rounded.lg}"
    width: "230px"
  toast-hud:
    backgroundColor: "{colors.ivory-paper}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "14px 18px"
---

# Design System: Haven Vault

## Overview

**Creative North Star: "The Private Desk Ledger"**

Haven is designed as a calm, tactile desktop tool—warm parchment surfaces, deliberate ink typography, and a single flat terracotta-orange spine. Rather than looking like a browser SaaS dashboard or a neon cybersecurity console, the interface treats every vault entry like a page in a well-kept personal ledger.

Visual restraint is the core mechanism of trust. Surfaces sit flat against one another using subtle tonal shifts and hairline borders, while Haven's signature orange is reserved strictly for branding, active selection, primary actions, and keyboard focus.

**Key Characteristics:**
- Warm parchment light canvas (`#F1F0EB`) paired with deep pine charcoal (`#171A18`) in dark mode
- Editorial serif display voice (Newsreader) balanced by crisp tool sans (IBM Plex Sans) and tabular monospace (IBM Plex Mono)
- Flat tonal layering across all desktop panels, with shadows restricted strictly to floating overlays
- Restrained corner radii (`4px` to `12px`) and hairline-divided detail rows instead of nested cards

## Colors

Haven's palette pairs warm paper neutrals with a single ember-orange accent and muted botanical semantic tones.

### Primary
- **Haven Ember** (`#FF7700`): Primary action buttons, active item left-edge indicator, focus outlines, and brand marks.
- **Haven Ember Deep** (`#E66A00`): Hover and pressed states for primary actions.
- **Haven Ember Spine** (`#FF7A0A` light / `#D96200` dark): Flat background of the persistent navigation sidebar.

### Neutral
- **Warm Parchment** (`#F1F0EB`): Light-mode application canvas behind panels.
- **Ivory Paper** (`#FBFAF6`): Primary elevated surface for detail panes, modals, and toasts in light mode.
- **Muted Linen** (`#F4F3ED`): Secondary surface for the item index rail, input wells, and grouped field rows.
- **Deep Pine Charcoal** (`#171A18`): Dark-mode application canvas with a subtle green-black undertone.
- **Pine Surface** (`#202421`) & **Pine Muted** (`#282D29`): Dark-mode primary and secondary container surfaces.
- **Ink Charcoal** (`#1D211E`) / **Warm Ivory Ink** (`#EEF0E9`): Primary body and heading text.
- **Forest Sage** (`#47765F`): Quiet confirmation states (copied feedback, strong password indicator).
- **Terracotta Rust** (`#B7443A`): Destructive actions, error callouts, and memory-zeroization lock splash.

### Named Rules
**The Single-Spine Rule.** Keep the flat orange identity anchored to the left navigation spine and primary calls to action; never flood workspace panels or secondary controls with orange gradients.

## Typography

**Display / Body / Mono Fonts:** Newsreader (500, 600) for display titles; IBM Plex Sans (400–700) for UI controls and labels; IBM Plex Mono (400–600) for passwords, timestamps, and technical metadata—all bundled locally for offline operation.

### Hierarchy
- **Display** (Newsreader 600, `26px` workspace / `48px–92px` unlock wordmark, `1.1` line-height): Anchor headings (`HAVEN`, `All Items`, `Login`) that give the app personal ledger character.
- **Headline** (Newsreader 600, `20px–22px`, `1.2` line-height): Modal headings, item detail titles, and empty-state titles.
- **Title** (IBM Plex Sans 600, `14px–15px`, `1.3` line-height): Item list row titles and settings section titles.
- **Body** (IBM Plex Sans 400, `14px`, `1.45` line-height): Field values, descriptions, and multi-line notes.
- **Label** (IBM Plex Sans 500, `12px–12.5px`, natural case): Form field labels and secondary metadata. Uppercase tracking (`0.08em`) is reserved solely for sidebar section eyebrows.
- **Mono** (IBM Plex Mono 500, `13.5px`): Masked passwords, TOTP secrets, file paths, and numeric counters.

## Layout

The workspace uses a fixed three-column desktop shell beneath a `36px` custom frameless titlebar:
- **Sidebar (`230px` expanded, `200px` at `≤ 1099px`)**: Collapsible (`Ctrl+B`) on desktop and converted into a `260px` slide-over drawer at `≤ 819px`.
- **Two-Panel Workspace**: Split by a draggable `5px` vertical resizer (`210px`–`560px` list width, persisted locally) beside a flexible detail pane (`minmax(360px, 1fr)`). Below `639px`, the list and detail switch as single panels.
- **Spacing Rhythm**: Tight desktop density using `4px`, `8px`, `14px` workspace gaps, and `20px–28px` modal padding.

## Elevation & Depth

Haven uses **flat tonal layering** inside the main window: the canvas (`#F1F0EB` / `#171A18`), muted list rail (`#F4F3ED` / `#282D29`), and detail surface (`#FBFAF6` / `#202421`) separate strictly by background value and `1px` hairline dividers (`rgba(29, 33, 30, 0.10)` light / `rgba(238, 240, 233, 0.10)` dark).

**The Grounded-Workspace Rule.** Workspace panels, list items, and sidebar containers remain shadowless; restrained structural shadows appear only on floating overlays (modals, dropdown pickers, floating Save/Discard buttons, and HUD toasts).

### Shadow Vocabulary
- **Floating Overlay** (`0 1px 2px rgba(18, 22, 19, 0.12), 0 12px 32px rgba(18, 22, 19, 0.18)`): Modals and confirmation dialogs.
- **HUD Toast** (`0 1px 2px rgba(18, 22, 19, 0.1), 0 10px 26px rgba(18, 22, 19, 0.16)`): Bottom-right notifications and auto-lock countdowns.
- **Floating Action Bar** (`0 4px 14px rgba(18, 22, 19, 0.14)`): Unsaved-item Save/Discard buttons pinned at bottom-right.

## Shapes

Corner radii follow a strict container-to-control hierarchy so nothing looks bubbly or pill-heavy:
- **Main Panels** (`12px` radius): Auth container, sidebar spine, and split workspace shell.
- **Modals & Sections** (`8px` radius): Modal shells, grouped field blocks, and toast HUDs.
- **Controls & Inputs** (`6px` radius): Buttons, text inputs, selects, and list rows.
- **Micro Controls** (`4px` radius): Copy/Show action buttons, tag chips, and titlebar toggles.

## Components

- **Primary Button**: Solid Haven Ember (`#FF7700`) with a subtle `1px` top inner highlight (`rgba(255, 255, 255, 0.22)`), `6px` radius, `38px` min-height, and a crisp `1px` downward press state.
- **Secondary & Danger Ghost Buttons**: Muted surface fill (`#F4F3ED` / `#282D29`) for secondary actions; transparent fill with terracotta wash on hover for destructive actions.
- **Structured Field Rows**: Grouped inside a flat muted section separated by `1px` bottom hairlines; labels sit above borderless inputs (`Username`, `Password`, `URL`, and custom fields including left-accented multi-line notes).
- **Item List Row**: `9px 12px` compact row with a `32px` tinted initial crest, title, optional subtitle, plain-case type label, unsaved-change dot, and favorite star. Selected rows show an orange wash and a `3px` left accent bar.
- **Navigation Pill**: Full-width `38px` sidebar row with subtle dark/light translucent hover and active states, keeping text legible against the flat orange spine.
- **Toast & Auto-Lock HUD**: Bottom-right `360px–460px` notification card with a tinted `36px` icon plate, title, and concise body copy.

## Do's and Don'ts

### Do:
- **Do** separate detail fields with `1px` hairline dividers inside a single flat group rather than wrapping each field in its own card.
- **Do** use IBM Plex Sans in natural sentence case for form labels, reserving uppercase tracking (`0.08em`) for sidebar section eyebrows.
- **Do** bundle all fonts (`Newsreader`, `IBM Plex Sans`, `IBM Plex Mono`) locally so the vault renders identically offline.
- **Do** restrict shadows to floating overlays (modals, dropdowns, floating Save/Discard buttons, and HUD toasts).

### Don't:
- **Don't** use emojis anywhere in navigation, buttons, headers, or empty states—always use clean vector SVG icons.
- **Don't** add glassmorphism, backdrop-blur panels (beyond the lock splash), neon security gauges, or multi-stop orange gradients.
- **Don't** turn buttons and inputs into full `9999px` pills; reserve full-round styling for circular status dots or icon badges.
- **Don't** add Haven-hosted account flows or SaaS dashboard widgets that contradict the offline-first `.hvlt` model.
