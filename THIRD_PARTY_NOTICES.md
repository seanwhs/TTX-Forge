# Third-Party Notices

TTX Forge Academy is a FOSS-only build. No proprietary SDKs, paid APIs, closed-source
SaaS dependencies, or unlicensed assets ship in this repository.

## Code — MIT licensed
- React, React DOM (MIT) — facebook.github.io/react
- Vite (MIT), @vitejs/plugin-react (MIT)
- TypeScript (Apache-2.0)
- Vitest (MIT)
- Tailwind CSS (MIT), @tailwindcss/vite
- Radix UI primitives (@radix-ui/react-tabs, -dialog, -tooltip; MIT)
- class-variance-authority, clsx, tailwind-merge (MIT)
- three.js (MIT), @react-three/fiber (MIT), @react-three/drei (MIT)
- react-router-dom (MIT)
- marked (MIT), highlight.js (BSD-3-Clause)
- docx (Apache-2.0) — book generation toolchain in tools/books
- pptxgenjs (MIT), playwright (Apache-2.0), sharp (Apache-2.0) — slide deck pipeline
- python-docx, python-pptx, matplotlib (PSF/BSD style licenses) — docs & figures pipeline

## Fonts
Documents and slides declare Times New Roman / Arial / Calibri metric families; PDF
rendering in CI uses the metric-compatible Liberation fonts (SIL OFL 1.1). Diagrams and
the portal use DejaVu (Bitstream Vera license) / Noto Sans SC (SIL OFL 1.1), and
Google-hosted Sora / Inter / IBM Plex Mono (SIL OFL 1.1) loaded at render time.

## Text, figures, and case study
All prose, generated illustrations, and matplotlib diagrams are original to this
repository and licensed CC BY-SA 4.0 (attribution: "TTX Forge Academy — Sean Wong").

Case-study material (Merlion Pay Pte. Ltd. and its cast, figures, injects, findings)
is **illustrative sample data** created for teaching. It describes no real company,
agency, regulator, or incident. Standards referenced (NIST SP 800-84, ISO 22398,
NIST CSF, MITRE ATT&CK) are cited for orientation only; nothing here is legal or
regulatory advice. Concepts and vocabulary adapted from the open TTX framework
literature (OpenSSF TTX framework, GuardSight GS-CIRT TTX overview (TLP:WHITE),
public TTX-Template family, TTX-Zone and ReadyState repositories) are attributed in
the main book's Appendix E.
