# AmpCut (Work-in-Progress Prototype)

**Status:** Active web prototype and showcase site for concert recap video production. Currently uses placeholder preview clips and an inquiry-only booking flow (no live payment processing is connected).

Live preview: https://ampcut-live.vercel.app

## Overview

AmpCut is a responsive web application for a concert recap video studio offering 48-hour turnaround packages. The site presents sample reels, package options, an interactive "Book a Night" inquiry workflow, and a direct question form backed by a Vercel serverless function.

## Current State and Known Limitations

- **Media previews:** The `public/media/` clips currently in the repository are silent placeholder preview files; final mastered audio/video reels are staged separately.
- **Booking flow:** The booking modal collects event details and sends email inquiries via `api/send.js` (Resend). Payment collection and automated calendar locking are not implemented.
- **In-flight work:** Open PR #1 tracks audio player controls, manifest-driven durations, and booking flow refinements and is not yet merged to `main`.

## Tech Stack

- React 18
- TypeScript
- Vite 8
- Tailwind CSS 3
- Framer Motion and Lenis smooth scrolling
- Vercel Serverless Functions (`api/send.js`) with Resend for inquiry emails
- Oxlint for linting

## Local Development

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

Required environment variables for the inquiry endpoint are documented in `.env.example`.

## Development Note

Built with AI-assisted development workflows, with human direction on creative presentation, media pipeline integration, and testing.
