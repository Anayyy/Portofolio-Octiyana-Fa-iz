# OCTIYANA.PLAY

Interactive, UNO-themed personal portfolio for **Octiyana Fa'iz Surya Permana**, Informatics student at Universitas Nasional. Built with crisp borders, hard offset shadows, bold display typography, and smooth tactile interactions—strictly avoiding neon glow, generic templates, and clutter.

## Visual Identity & Palette

Designed around the iconic UNO card color system with Light Mode and Dark Mode parity:

| Color | Hex | Usage |
| --- | --- | --- |
| UNO Red | `#E52521` | Primary accents, emphasized headlines |
| UNO Yellow | `#F7C600` | Hard offset text shadows, highlights, badges |
| UNO Blue | `#1D63ED` | Interactive accents, scroll indicators |
| UNO Green | `#22A047` | Matchaholic card, secondary badges |

## Key Features

- **3D Interactive UNO Profile Card (Lenticular Hover)**
  - Continuous subtle idle float and pointer-driven 3D tilt.
  - Smooth lenticular hover shift between the original portrait (`/assets/profile uno.png`) and the Nagato UNO card variant, always reverting cleanly to the original portrait when the pointer leaves.
  - Click-to-flip 3D rotation.
- **"Draw a Card" Wild Deck Widget**
  - Interactive 5-card deck including the **Matchaholic** card (green `#22A047` accent celebrating matcha drinks) and **UI & Motion Craft**.
  - Smooth GSAP deal and flip transitions with card counter.
- **UNO-Themed Web Audio Sound System (Muted by Default)**
  - Synthesized directly via the Web Audio API (no external audio files required).
  - Strictly muted (`false`) by default with a header toggle (`VolumeX` / `Volume2`).
  - Distinct cues for card flips, wild draws, the special **Matchaholic** draw chime, subtle lenticular hover shifts, and UI taps.
- **Bold Display Typography & Hard Offset Shadows**
  - Tight, heavy display headings (`font-weight: 800–900`) with solid UNO color emphasis across key sections (*Hero*, *About the Player*, *Certificates & Growth*, *Contact*).
- **Theme-Matched Ornaments & Moving Cards**
  - Floating decorative UNO cards and subtle corner/margin motifs (`pointer-events-none`) designed to preserve readability and responsive spacing.
- **4-Color UNO Scroll Progress Bar**
  - Top indicator tracking scroll progression across the page.
- **Accessibility & Motion Safety**
  - Full `prefers-reduced-motion: reduce` support: pauses continuous card floats, disables lenticular motion animations, and suppresses motion-coupled audio cues when enabled.

## Tech Stack

- **Framework:** Next.js / React
- **Styling:** Tailwind CSS + unified `app/globals.css`
- **Animation:** GSAP & ScrollTrigger
- **Audio:** Native Web Audio API
- **Icons:** Lucide React

## Project Structure

```text
├── public/
│   └── assets/
│       ├── profile uno.png
│       └── <nagato-card-filename>.png
├── app/
│   └── globals.css        # Unified stylesheet (tokens, themes, animations, a11y)
├── components/            # UNO profile card, Wild Deck, Project Deck, Sound toggle
└── README.md
