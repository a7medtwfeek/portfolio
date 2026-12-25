# DESIGN.md — Ahmed Twfeek Editorial Cinema Brutalism
> Anti-AI-Slop design system inspired by **Locomotive**, **Studio Freight**, **Aristide Benoist**, **S5-Style (Shogo Tabuchi)**, and strict rules from `anthropics/skills/frontend-design`, `no-slop-ui`, and `impeccable`.

## Banned Patterns (Strictly Zero Tolerance)
- No gradient text (`background-clip: text` gradients)
- No glassmorphism (`backdrop-blur` frosted card grids)
- No neon cyan/purple/gold SaaS palettes or glowing radial blobs
- No puffy `rounded-2xl` / `rounded-3xl` card soup or icon-in-box 3-column templates
- No overused AI fonts (`Inter`, `Syne`, `Space Grotesk`, `Cairo`, `JetBrains Mono`)
- No fake cartoon dashboard mockups or decorative status dots everywhere

## Intentional Color System (Ink, Paper & Single Vermilion Signal)
- `--ink`: `#0A0A0A` (Primary dark cinema canvas)
- `--ink-soft`: `#131313` (Flat surface — zero blur)
- `--paper`: `#F1EFEA` (Warm archival off-white — used as primary light ink AND full contrast band for Engineering)
- `--stone`: `#8A8780` (Warm neutral metadata)
- `--accent`: `#FF3B1F` (Swiss Cinema Vermilion — ONE accent only, used sparingly for frame markers, active states, and hover inversions)
- `--rule-dark`: `rgba(241, 239, 234, 0.14)`
- `--rule-light`: `rgba(10, 10, 10, 0.16)`

## Bespoke Bilingual Font Pairing
- English Display: `Anton` (condensed film-poster grotesque)
- English Contrast Serif: `Instrument Serif` (editorial italic accents)
- English Body: `DM Sans`
- Arabic Display & UI: `Readex Pro` + `Changa`
- Technical Timecode / Index: `IBM Plex Mono`

## Geometry & Motion
- Corners: `0px` sharp film frames and architectural hairlines
- Hero: Dead-center portrait with giant edge-to-edge kinetic typography behind & overlapping in `mix-blend-difference`, flanked by real live looping 9:16 video reels with opposing scroll/mouse parallax
- Smooth Scroll: `Lenis` + `GSAP ScrollTrigger`
- Rhythm: Dark Cinema (`Hero` + `Screening Room`) → Warm Archival Paper (`Engineering Index`) → Dark Ink (`Craft & Timeline`) → Vermilion Finale (`Contact`)
