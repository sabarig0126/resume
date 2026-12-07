# Sabarivasan G — AI & Data Science Portfolio

Personal full-stack portfolio web application for **Sabarivasan G**, 2nd-year B.Tech Artificial Intelligence & Data Science student at Sri Ramakrishna Institute of Technology, Coimbatore.

Built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Motion**, and **Express** (`server.ts` / Vercel serverless `api/chat.ts`) with **Luna🌜**, an interactive Groq-powered assistant backed by live portfolio analysis and real-time search tools.

## Features

- **Digital Portal Intro Loader** (`IntroLoader` + `PortalHyperspaceCanvas`)
- **Overview & Profile**: Academic summary, career objective, key metrics, and interactive **About Me Highlight Card**
- **Achievements**: NPTEL IIT Madras Design Thinking Elite (63%), Smart India Hackathon (SIH), E-Cell IIT Bombay Illuminate Bootcamp, and TEDxSRIT records
- **Technical Skills**: Categorized programming, database, tool, soft skill, and strength cards
- **Certifications**: Filterable explorer across **36 verified certificates** and **9 issuing organizations** (MathWorks, Infosys Springboard, MongoDB, IBM Career Education, NPTEL IIT Madras, E-Cell IIT Bombay, TEDxSRIT, Simplilearn SkillUP, and Tech Mahindra Foundation / Skill India Digital Hub)
- **Education**: Degree progress, Higher Secondary (85.5%), SSLC (81%), areas of interest, and core subjects
- **Projects**: Showcases **Pearl AI** (Personal AI Assistant in Python/Flask, JavaScript, SQLAlchemy & AI APIs) and the **Portfolio Website & Luna🌜** with live URLs and GitHub repositories
- **Official Newspaper Resume**: Single-screen broadsheet resume view with **View PDF** and **Download Resume** actions (`public/assets/aistudio/sabarivasan_resume.pdf`)
- **Portfolio Presentation Deck**: 13-slide interactive Smart TV presentation with **View PDF** and **Download Portfolio** actions (`public/assets/aistudio/sabarivasan_portfolio.pdf`)
- **Contact & Networking**: Direct channels (Email, Mobile/WhatsApp, Location, LinkedIn, GitHub), **Message to Sabari** modal (Web3Forms), and **Book a Meeting** (Calendly)
- **Luna🌜 Assistant**: Warm conversational guide with live portfolio inspection (`/api/chat`), safe arithmetic evaluation, weather & currency lookup, and Wikipedia/GitHub web search

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+ / v22 recommended)
- npm
- `GROQ_API_KEY` environment variable on the server for live Luna🌜 responses (see `.env.example`)

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env` and set `GROQ_API_KEY` cleanly on the server.

3. **Start the development server**

   ```bash
   npm run dev
   ```

   The Express + Vite server listens on `http://localhost:3000`.

4. **Type-check**

   ```bash
   npm run lint
   ```

5. **Build and run for production**

   ```bash
   npm run build
   npm start
   ```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express + Vite development server on port `3000` |
| `npm start` | Start production Express server serving `dist/` and `/api/*` |
| `npm run build` | Build optimized production bundle to `dist/` |
| `npm run preview` | Preview the static production bundle locally |
| `npm run lint` | Run TypeScript type checks (`tsc --noEmit`) |
| `npm run diagnose:chat` | Verify `/api/health` and `/api/chat` backend diagnostics |
| `npm run clean` | Remove `dist/` build artifacts cleanly |
