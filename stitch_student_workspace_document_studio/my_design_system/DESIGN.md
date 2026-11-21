---
name: My Design System
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f4'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#5e3f3b'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f0f1f1'
  outline: '#936e69'
  outline-variant: '#e8bcb6'
  surface-tint: '#c0000b'
  primary: '#bc000a'
  on-primary: '#ffffff'
  primary-container: '#e61a19'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4aa'
  secondary: '#5e5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e2e2e2'
  on-secondary-container: '#646464'
  tertiary: '#005ea4'
  on-tertiary: '#ffffff'
  tertiary-container: '#0477cd'
  on-tertiary-container: '#fdfcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad5'
  primary-fixed-dim: '#ffb4aa'
  on-primary-fixed: '#410001'
  on-primary-fixed-variant: '#930006'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c6'
  on-secondary-fixed: '#1b1b1b'
  on-secondary-fixed-variant: '#474747'
  tertiary-fixed: '#d3e4ff'
  tertiary-fixed-dim: '#a1c9ff'
  on-tertiary-fixed: '#001c38'
  on-tertiary-fixed-variant: '#004880'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# Design System

## Brand & Style
The design system adopts a **Corporate / Modern** aesthetic, prioritizing clarity, efficiency, and professional reliability. The visual language is clean and purposeful, designed to build trust and facilitate seamless user interactions.

- **Emotional Response:** Reliable, focused, professional, and accessible.
- **Visual Tone:** High fidelity with strong structural alignment, minimal decorative clutter, and a deliberate focus on content hierarchy.

## Colors
The color palette is built for a light color mode, centered around a striking red primary color (`#ea1e1c`) that commands attention for key actions and focal points.

- **Primary (`#ea1e1c`):** Used for primary actions, active states, and critical brand touchpoints.
- **Secondary (`#000000`):** Provides high contrast and bold grounding for secondary elements and grouped information.
- **Tertiary (`#0076cc`):** A dependable accent color (blue) used for informational cues, links, and auxiliary highlights.
- **Neutral (`#FFFFFF`):** A clean, crisp neutral tone utilized for surfaces, backgrounds, and clean structural separation.

## Typography
The typography system relies exclusively on **Inter**, ensuring a modern, highly legible, and neutral reading experience across all devices and screen sizes.

- **Headlines:** Set in Inter with increased weight to establish clear structural hierarchy.
- **Body:** Optimized for readability at smaller sizes, maintaining consistent line heights and comfortable tracking.
- **Labels:** Compact and distinct, ensuring UI controls, buttons, and form inputs remain legible.

## Layout & Spacing
The layout is governed by a **fluid grid** system that adapts smoothly across mobile, tablet, and desktop viewports. 

- **Grid Structure:** Employs consistent gutters (`1rem`) and outer canvas margins (`1.5rem`) to maintain breathable layouts.
- **Spacing Scale:** Built on a reliable tokenized scale (`space-xs` to `space-xl`) to standardize padding, gaps, and structural separation between components.

## Elevation & Depth
Visual hierarchy is achieved through a combination of **tonal layers** and **low-contrast outlines**. 

- **Surfaces:** Stacked container tiers establish depth without relying on heavy drop shadows.
- **Borders & Dividers:** Subtle, low-opacity neutral outlines provide crisp separation between containers and interactive regions.

## Shapes
The design system uses a **rounded** shape language (`roundedness: 2`), featuring moderately curved corners (`0.5rem` base, scaling to `1rem` and `1.5rem` for larger containers) that soften the interface while maintaining structural integrity.

## Components
All components inherit the design system's tokens for color, typography, spacing, and roundedness.

- **Buttons:** Prominent primary buttons use the primary color with clear Inter labels and rounded corners.
- **Input Fields:** Styled with neutral borders, clear focus states using the primary accent, and consistent padding.
- **Cards & Containers:** Surface containers utilize the rounded shape tokens, paired with soft structural borders and internal spacing tokens.
- **Chips & Checkboxes:** Compact interactive indicators that align with the chosen roundedness and color mode.