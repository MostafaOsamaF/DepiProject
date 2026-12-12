# University & College AI Assistant Chatbot

> **DEPI Graduation Project** — Group `CAI5_SWD2_S5` • Track: **React Frontend Web Development**  
> **Team Leader:** Mostafa Osama Fathy  
> **Team Members:** Amr Hatem Mohamed, Mazen Hamada Farouk Abou El-Hedid, Mohamed Wael Mohamed Matar, David Khalil Shawky Khalil

A context-aware, voice-enabled **AI Student Assistant** built with **React 19** and **Next.js 16** that helps university students navigate academic regulations, credit hours, course curricula, lecture/lab schedules, conversational GPA calculations, and career paths—strictly grounded in official faculty documents with page and article citations.

**Current Pilot Deployment:** Faculty of Science, Ain Shams University (`183` official student guide pages, `29` single & double academic programs, `4` level timetables for Autumn 2026/2027, and `50` campus exploration challenges).

---

## Key Features

- **Source-Grounded Academic Q&A (`RAG`):** Answers regulations, graduation hours (`134` single / `140` double), honors eligibility (`GPA >= 3.60`), attendance limits (`15%`), and academic warnings with exact page and article citations—never fabricating rules across faculties.
- **Lecture & Lab Schedule Lookup:** Retrieves timetable sessions (course code, day, period, hall/lab) tailored to the student's saved department, academic year, and group.
- **Arabic Voice Interaction (`STT` & `TTS`):** Continuous Egyptian Arabic speech-to-text microphone input with live transcript streaming and chunked Arabic text-to-speech playback (`src/hooks/useSpeech.js`).
- **Auto Profile Extraction & Persistent Accounts:** Captures student name, department, year, and interests naturally from chat and supports email/password account linking and sign-in.
- **Conversational GPA Support & AI Career Explorer:** Interactive career questionnaire powered by Groq LLM recommending tailored scientific/tech paths.
- **Student Portal, Gamification & Admin Review:** Interactive regulation explorer (`ScienceGuideNavigator`), 50 campus challenges with point rewards, user feedback survey, and an authenticated `/admin` dashboard for reviewing submissions.

---

## Repository Structure

```text
├── docs/
│   ├── Project-Documentation.pdf     # Project idea, problem, objectives, features & architecture
│   ├── API-Integration.md            # External & internal REST APIs and Axios client guide
│   └── UI-UX-Design.md               # Color tokens, typography, RTL/theme & screen flows
├── depiDocs/
│   ├── 03-Requirements-Gathering.pdf
│   ├── 04-System-Analysis-and-Design (1).pdf
│   └── University-AI-Assistant-Presentation.pdf
├── presentation/
│   ├── University-AI-Assistant-Presentation.pptx  # Editable PowerPoint presentation
│   └── University-AI-Assistant-Presentation.pdf   # Presentation deck (PDF)
├── infogram/
│   ├── University-AI-Assistant-Infogram.png       # 2560x1440 (16:9) Roadmap Infogram
│   └── University-AI-Assistant-Infogram.pdf       # Single-slide vector Infogram (PDF)
├── public/                           # Static assets & SVG graphics
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Main application shell (Chat & Student Portal tabs)
│   │   ├── admin/page.tsx            # Authenticated Admin Review Dashboard
│   │   ├── layout.tsx                # Root RTL layout, fonts (Cairo, Geist) & ThemeProvider
│   │   ├── globals.css               # Tailwind CSS v4 theme tokens & animations
│   │   └── api/                      # REST API Route Handlers
│   ├── components/                   # React UI components (Chat, Voice, Dashboard, Modals)
│   ├── data/                         # Structured JSON Knowledge Bases & catalogs
│   ├── hooks/useSpeech.js            # Web Speech API continuous STT & chunked TTS hook
│   ├── lib/                          # MongoDB connection cache & Admin JWT/rate-limit auth
│   ├── models/                       # Mongoose schemas (Student, Conversation, Challenge, Activity)
│   ├── services/                     # aiService.ts, guideSearchService.ts, api.js
│   └── utils/                        # Python PDF ETL scripts, seedData.ts, testSchedules.ts
├── package.json
└── README.md
```

---

## Technologies & Dependencies

### Core Stack
- **Frontend:** React `19.2.8`, Next.js `16.3.1` (App Router), Tailwind CSS `^4`, `lucide-react` `^1.31.0`, `next-themes` `^0.4.6`
- **HTTP Client:** `axios` `^1.19.0`
- **Backend & Database:** Node.js Route Handlers, `mongoose` `^9.9.3` (MongoDB)
- **AI & Voice:** `groq-sdk` `^1.5.0` (with multi-key/multi-model fallback + local deterministic fallback), Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`)
- **Tooling & Data Extraction:** TypeScript `^5`, ESLint `^9`, Python 3 (`extractScienceGuide.py`, `extractSchedules.py`)

### Dependencies (`package.json`)
| Package | Version | Purpose |
| --- | --- | --- |
| `react` / `react-dom` | `19.2.8` | Component-based UI & client state |
| `next` | `16.3.1` | Routing, SSR shell & API routes |
| `axios` | `^1.19.0` | Frontend HTTP requests to `/api/*` |
| `groq-sdk` | `^1.5.0` | LLM inference for chat & career explorer |
| `mongoose` | `^9.9.3` | MongoDB ODM schemas & queries |
| `lucide-react` | `^1.31.0` | UI icon system |
| `next-themes` | `^0.4.6` | Dark / Light theme switching |
| `dotenv` | `^17.4.2` | Environment configuration |
| `tailwindcss` | `^4` | Utility-first RTL & responsive styling |

---

## Getting Started (How to Run Locally)

### 1. Prerequisites
- **Node.js** `18+` (recommended `20+`) and `npm`
- **MongoDB** connection string (MongoDB Atlas or local MongoDB)
- **Groq API Key** (optional—local fallback search responds if omitted, while Groq enables full LLM replies & Career Explorer)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env.local` file in the project root (never commit this file):
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<dbname>
GROQ_API_KEY=gsk_your_primary_key
GROQ_API_KEY_BACKUP=gsk_your_backup_key
GROQ_MODEL=openai/gpt-oss-120b
ADMIN_PASSWORD=your_admin_password
ADMIN_JWT_SECRET=your_random_jwt_secret
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the student assistant, or [http://localhost:3000/admin](http://localhost:3000/admin) for the admin review portal.

### 5. Build for Production
```bash
npm run build
npm run start
```

---

## Documentation Links

- **Project Documentation (PDF):** [docs/Project-Documentation.pdf](docs/Project-Documentation.pdf)
- **API Integration Guide:** [docs/API-Integration.md](docs/API-Integration.md)
- **UI/UX Design System:** [docs/UI-UX-Design.md](docs/UI-UX-Design.md)
- **Presentation (PPTX & PDF):** [presentation/University-AI-Assistant-Presentation.pptx](presentation/University-AI-Assistant-Presentation.pptx) | [presentation/University-AI-Assistant-Presentation.pdf](presentation/University-AI-Assistant-Presentation.pdf)
- **Project Infogram (16:9 PNG & PDF):** [infogram/University-AI-Assistant-Infogram.png](infogram/University-AI-Assistant-Infogram.png) | [infogram/University-AI-Assistant-Infogram.pdf](infogram/University-AI-Assistant-Infogram.pdf)
