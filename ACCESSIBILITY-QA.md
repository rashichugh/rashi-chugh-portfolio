# Accessibility and responsive polish

Base commit: e415b2fdab6050442588641631b1c1e21b705ade.
Status: workspace changes; requires GitHub push/deployment.

## Changes
- Added keyboard-visible Skip to main content link and focusable main targets.
- Mobile navigation exposes current-page semantics, has an explicit controlled region, closes on Escape with focus restored, closes on outside pointer interaction, and closes at desktop widths.
- Mobile menu scrolls on short landscape displays rather than trapping links below the viewport.
- Fixed invalid ARIA labeling on the placed-sticker group.
- Improved footer, heading and capsule UI contrast without removing the colorful palette.
- Strengthened visible focus treatment and increased selected mobile control targets.
- Increased small-screen form text to 16px and improved resume-editor wrapping.
- Fixed 320px Home overflow caused by twelve grid-column gaps; uses one column on mobile.
- Moved About decorative edges inward to prevent tablet horizontal overflow.
- Retained initial-loader timing, cursor layer order and reduced-motion behavior.

## Validation performed
Chromium/Playwright against a local production build:
- Six routes: Home, About, Work, Contact, Auth, Logo Design case study.
- Main matrix: widths 320, 375, 768, 1024, 1440, 1920 at 900px height (36 combinations).
- Additional matrix: 360x800, 390x844, 414x896, 820x1180, 1280x720, 2560x1440, 667x375, 320x256, 1024x900 (54 combinations).
- Final targeted About recheck at 320, 820, 1024, 1280: document width matches viewport after decorative-overflow fix.
- Automated axe WCAG 2 A/AA and 2.1 AA scans at 375px and 1440px on six routes: zero reported violations after the first fixes. Final normal-motion Home scan at 390px also reports zero violations after the keyboard-hint contrast fix.
- Keyboard skip-link focus transfer, mobile link tab order, Escape closure/focus restoration: passed.
- Landscape menu has a scrollable content area (263px client height, 343px content height).
- Normal-motion Home scroll-through: no page errors or horizontal document overflow.
- Lint, production build/TypeScript and git whitespace checks passed.

The 320px viewport tests exercise narrow reflow, not real browser zoom. Real-device Safari/Firefox, screen-reader use, signed-in Studio editor states, all interactive dialogs, every case study and actual 200%/400% browser zoom were not tested. Automated passes are not accessibility certification. Source edits are not yet deployed.
