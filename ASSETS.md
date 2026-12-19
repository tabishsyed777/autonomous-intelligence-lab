# Asset credits

All artwork, typography choices, sounds and code in this project are original to Autonomous Intelligence (Tabish Syed) and created for this fictional simulation.

- **Portraits:** original SVG robot family drawn in code (`components/RobotArt.tsx`) — brushed-metal gradients, dark glass visors, Robert's five-segment iris, Manager's scanning slit, Reporting's stacked display, coordinator silhouettes, and division instruments (ledger lines, lens, converging paths, stock markers, segmented shield). The fifty specialists reuse the modular body with department engraved IDs and division badges. No stock imagery, no external artwork.
- **Entry mark:** original five-arcs-converging-on-a-dot symbol (`components/Header.tsx`, `Mark`).
- **Fonts:** Space Grotesk (display), IBM Plex Sans (body) and IBM Plex Mono (step numbers/source labels), served locally via the `@fontsource` npm packages (OFL-licensed typefaces). The earlier Instrument Serif/Inter pairing was fully replaced in the font-and-theme change; a source backup of that version is in `../autonomous-intelligence-lab-backup-pre-font-theme/`.
- **Sound:** original WebAudio sine cues synthesised in code (`lib/sound.ts`) — entry chord, handoff tone, resolution note. No audio files.
- **Reference:** the entry/tour *structure* was inspired by Deriva's welcome experience as directed in the brief; no Deriva artwork, copy, fonts, sounds or code are included.
- **Transition choreography:** the expanding-frame profile/entry transitions (0.8s container expansion, orbiting circles scaling away and back, rising incoming content, and the two cubic-bezier easings `cubic-bezier(.930,.035,.350,.815)` / `cubic-bezier(.815,.035,.350,.930)`) are adapted from the public CodePen "GSAP Cubic bezier page transition" by Maciej Siwanowicz (Polenji86, KNabaJ), reimplemented here with native Web Animations/CSS — no GSAP, jQuery or pen code/assets are included, and all content and colours remain this project's.

Pre-redesign backup: `../autonomous-intelligence-lab-backup-2026-12-19/` (source only, made before this redesign).
