---
name: Academic Studio
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#3d4947'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#565d63'
  on-tertiary: '#ffffff'
  tertiary-container: '#6f757c'
  on-tertiary-container: '#fcfcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#dde3eb'
  tertiary-fixed-dim: '#c1c7cf'
  on-tertiary-fixed: '#161c22'
  on-tertiary-fixed-variant: '#41474e'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
  headline-xl-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system defines an intentional, distraction-free digital workspace tailored for educators, researchers, and students engaging in deep-work document annotation and pedagogical review. The brand personality balances institutional authority with the fluid efficiency of contemporary productivity software: focused, precise, calm, and intellectually empowering.

The aesthetic follows **Corporate / Modern SaaS** anchored by editorial clarity and rigorous spatial harmony. Interfaces prioritize document content over decorative chrome. Visual density is balanced by generous negative space, crisp functional borders, and controlled elevation, evoking the physical tactility of high-grade paper bound within a precision-engineered digital studio.

## Colors

The palette establishes an optical hierarchy that centers textual legibility and semantic state awareness:

- **Primary (`#0D9488` - Deep Teal):** Directs active focus. Used for primary user interactions, active annotation states, cursor tool selections, and primary CTAs. Provides an energetic, fresh counterpoint to academic fatigue without visual vibration.
- **Secondary (`#0F172A` - Slate 900):** Anchors typographic hierarchy, heavy contrast headers, dark toolbar accents, and deep canvas controls.
- **Tertiary (`#E2E8F0` - Slate 200):** Governs structural boundaries, hairline borders, divider rules, and secondary surface hover treatments.
- **Neutral Canvas (`#F8FAFC` - Slate 50):** The base environment surrounding the crisp `#FFFFFF` document stage, establishing natural depth between chrome and workspace.

### Semantic & Status Tokens
- **Evaluated (Success):** Surface `#F0FDF4`, Border `#BBF7D0`, Text `#15803D`
- **Submitted (Info):** Surface `#F0FDFA`, Border `#99F6E4`, Text `#0F766E`
- **Pending (Warning):** Surface `#FFFBEB`, Border `#FDE68A`, Text `#B45309`
- **Overdue (Critical):** Surface `#FEF2F2`, Border `#FECACA`, Text `#B91C1C`

## Typography

The typographic system utilizes a paired dual-engine approach:

- **Display & Section Anchors (Plus Jakarta Sans):** Applied across headings, module titles, and modal headers. Its balanced geometric geometry and humanist curves lend approachable authority without being cold or clinical.
- **Reading, Annotation & System UI (Inter):** Applied across continuous body prose, document viewports, inline marginalia, tables, and inputs. Selected for tall x-height, neutral letterforms, and legibility at compact data scales.

All letter spacing defaults to normal except `label-sm`, which takes a deliberate `+0.02em` tracking to preserve legibility when rendered in all-caps or inside micro badges.

## Layout & Spacing

The system implements a rigid 8pt base grid for component internals and a flexible multi-panel workspace grid for desktop views.

### Viewport Structures
- **Desktop (1024px+):** Tri-pane fluid split layout. Fixed collapsible navigation panel (240px), dynamic centered document stage (`margin: 2rem auto`, maximum width 840px for single-page reading), and an anchoring contextual sidebar (320px) for comments, rubrics, and version history.
- **Tablet (768px - 1023px):** Two-pane layout. Navigation condenses to an icon dock (64px) or slide-over drawer; contextual critique sidebar collapses to an off-canvas overlay toggled via action chips.
- **Mobile (<768px):** Single-column stacked fluid canvas. Margins reduce to `1rem`. Floating canvas controls collapse into bottom action sheets and anchored sticky toolbars.

## Elevation & Depth

Visual hierarchy is maintained through subtle, low-opacity ambient shadows paired with razor-thin structural borders (`1px solid #E2E8F0`). The design avoids heavy, opaque drop shadows, ensuring the document canvas remains optical ground zero.

### Layering Hierarchy
1. **Canvas Floor (`#F8FAFC`):** Flat zero elevation. Contains workspace utilities, backdrop lanes, and pagination controls.
2. **Document Stage & Data Tables (`#FFFFFF`):** Shadow level 1. Defined by `0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)` alongside a precise `#E2E8F0` border.
3. **Floating Studio Controls & Action Rails:** Shadow level 2. Defined by `0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)`.
4. **Contextual Flyouts, Popovers & Annotation Pins:** Shadow level 3. Defined by `0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)`.
5. **Modal Dialogue / Evaluation Overlays:** Shadow level 4. Defined by `0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.04)`.

## Shapes

The interface embraces a disciplined geometry with corner radius standard `2` (0.5rem / 8px). 

- Standard inputs, buttons, annotation cards, and table containers feature `0.5rem` (`rounded-md`).
- Studio floating toolbars, document viewport frames, and modal cards scale to `1rem` (`rounded-lg`).
- Status tags, annotation category chips, and pin counters utilize full pill structures (`9999px`) to create clear cognitive separation between interactive controls and informational metadata.

## Components

### Buttons
- **Primary:** Teal fill (`#0D9488`), white text (`#FFFFFF`), `0.5rem` radius, bold `label-md` tracking. On hover: `#0F766E` with soft elevation shadow.
- **Secondary / Ghost:** Transparent background, slate text (`#0F172A`), `1px solid #E2E8F0`. On hover: surface `#F8FAFC` and border `#CBD5E1`.
- **Destructive:** Subtle `#FEF2F2` background, `#B91C1C` text, border `#FECACA`.

### Chips & Badges
- **Status Badges:** Pill-shaped, compact padding (`0.25rem 0.625rem`), `label-sm` font. Colors map directly to semantic tokens (Evaluated, Submitted, Overdue, Pending).
- **Annotation Tool Chips:** Soft square (`0.5rem` radius) or pill format with icon + count indicators. Unselected: background transparent, stroke `#E2E8F0`. Active state: background `#F0FDFA`, stroke `#0D9488`, icon `#0D9488`.

### Input Fields & Text Areas
- Built on `#FFFFFF` surfaces with a continuous `1px solid #CBD5E1` border.
- Height standard is 40px for single-line controls, featuring `Inter body-md`.
- Focus state: `1px solid #0D9488` with a concurrent `3px` outer ring (`rgba(13, 148, 136, 0.15)`).

### Checkboxes & Radio Buttons
- Crisp 18x18px targets with `#CBD5E1` resting borders.
- Active state: `#0D9488` solid fill with centered white checkmark or nested dot. Focus ring mirrors input styles.

### Data Tables (Gradebook & Submissions)
- Container: `#FFFFFF` card with `1px solid #E2E8F0` and `rounded-lg` clip.
- Header row: `#F8FAFC`, uppercase `label-sm` text in `#64748B`, height 40px, bottom hairline divider.
- Data rows: height 52px, alternating zebra tint optional (resting `#FFFFFF`, subtle `#F8FAFC` on hover). Cells display inline status badges, timestamp strings in `#64748B`, and right-aligned interactive menus.

### Studio Canvas Controls
- **Floating Annotation Dock:** Centered floating toolbar above or below the document viewport. `#FFFFFF` container with `0.75rem` radius, bordered in `#E2E8F0`, with `shadow-md`. Groups tools: Cursor, Highlight, Freeform Pen, Sticky Note, Inline Rubric.
- **Margin Thread Card:** Connected to active text selections via hairline teal lead line. `#FFFFFF` surface, `1px solid #E2E8F0`, containing author avatar, role tag, timestamp, and editable annotation body.