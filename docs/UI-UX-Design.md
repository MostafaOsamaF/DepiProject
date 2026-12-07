# UI/UX Design Documentation

This document outlines the visual identity, design tokens, layout system, and interactive screen flows implemented in **University & College AI Assistant Chatbot**.

---

## 1. Design Identity & Color System

The interface is designed as a clean, general-purpose **Academic Tech AI Assistant** (`src/app/globals.css`), intentionally neutral across universities while clearly indicating the active pilot deployment (*Faculty of Science, Ain Shams University*).

### Color Palette
| Token / Role | Hex / Tailwind Class | Usage |
| --- | --- | --- |
| **Primary Brand (`--color-ai-primary`)** | `#4f46e5` (`indigo-600`) | Primary CTAs, active tabs, user chat bubbles, focus rings |
| **Secondary Accent (`--color-ai-secondary`)** | `#06b6d4` (`cyan-500`) | AI highlights, pilot badges, status dots, gradient logo |
| **Light Canvas / Surface** | `#f8fafc` / `#ffffff` | Day mode background, elevated cards, glass navigation |
| **Dark Canvas (`--color-ai-dark`)** | `#090d16` / `#0f172a` | Night mode deep slate-navy surfaces (`slate-900` / `slate-800` borders) |
| **Semantic Status** | `#10b981` (Success), `#f43f5e` (Voice Recording / Error) | Live mic pulse, verified citations, validation feedback |

### Typography & Direction
- **Layout Direction:** Full RTL (`lang="ar" dir="rtl"`) in `src/app/layout.tsx`, with isolated LTR spans (`dir="ltr"`) for emails, passwords, codes, and technical tags.
- **Fonts:** `Cairo` (`--font-cairo`, Arabic + Latin weights `400–900`) paired with `Geist` (`--font-geist-sans`) and `Geist Mono` (`--font-geist-mono`).
- **Theming:** Managed via `next-themes` (`ThemeProvider.tsx`) defaulting to dark mode with zero-flicker toggling in `Navbar.jsx`.

---

## 2. Screen & Component Architecture

### 2.1 Top Navigation (`src/components/Navbar.jsx` + `src/components/BrandLogo.jsx`)
- Displays the geometric `BrandLogo` (graduation + AI sparkle icon in an Indigo-to-Cyan gradient frame), **AI Assistant** title, and pilot badge (`تجريبي • علوم عين شمس`).
- Desktop segmented switcher and mobile full-width bottom tab row switching cleanly between **المساعد الذكي (`CHAT`)** and **بوابة الطالب (`DASHBOARD`)**.
- Quick actions: Points badge, Save/View Account (`AuthModal`), Admin Portal link (`/admin`), Theme toggle, and Reset Session.

### 2.2 Conversational AI & Voice View (`src/components/OnboardingChat.jsx`)
- **Sub-header:** Voice TTS mute/unmute toggle, verified-source indicator, and `AIStatusIndicator.jsx` (`جاهز` / `يستمع الآن...` / `جاري البحث...` / `يتحدث صوتياً...`).
- **Chat Feed:** Paginated message history (`localStorage` cached + DB backed), assistant cards with `"مرجع موثق"` badge, copy button, and per-message `"استمع"` audio playback.
- **Thinking Card:** Animated 3-step progress indicator (`ai-glow`) showing query analysis, schedule/course matching, and cited reply generation.
- **Docked Input Bar:** Continuous Arabic microphone button (`VoiceButton.jsx` with live recording indicator) + quick-question chips carousel.

### 2.3 Student Portal (`src/components/Dashboard.jsx`)
- **Welcome & Account Persistence Banners:** Communicates the general AI platform and active Faculty of Science pilot, prompting anonymous visitors to save their progress.
- **Student Profile & Journey (`StudentProfile.jsx`, `JourneyProgress.jsx`):** Shows rank, points, faculty/department/year, interests, and completed challenges.
- **Interactive Regulation Explorer (`ScienceGuideNavigator.jsx`):** Instant client-side search across core credit-hour rules (graduation hours, GPA scale, honors, 15% attendance, departments, field training) with one-click `"اسأل المساعد عن ده"` handoff to chat.

### 2.4 Interactive Portals / Modals (`createPortal`)
- `AuthModal.jsx`: Register/link or sign in; pre-fills name, year, and department captured automatically during chat.
- `EditProfileModal.jsx`: Edit name, department/program, academic year, and scientific interests.
- `ChallengeModal.jsx`: Displays random campus/regulation challenges and submits proof notes for admin review.
- `CareerExplorer.jsx`: 3-step AI-generated quiz wizard + tailored career recommendations with match scores.
- `FeedbackModal.jsx`: 5-star criteria ratings, quick tags, and comments (+15 points once per student).

### 2.5 Admin Review Dashboard (`src/app/admin/page.tsx`)
- Rate-limited JWT passcode login gate.
- Live stats cards (Total Students, Pending Submissions, Total Points Awarded, Available Challenges).
- Pending challenge approval/rejection queue (`Approve` / `Reject`) and searchable student registry table.

---

## 3. Design Artifacts & References
- **Low-Fidelity Wireframes & UI Guidelines:** [04-System-Analysis-and-Design (1).pdf](../depiDocs/04-System-Analysis-and-Design%20(1).pdf) (Section 7)
- **Canva Interactive Presentation Deck:** [Canva Design Link](https://canva.link/d10mtfjoqmvanhs)
- **Presentation Files:** [University-AI-Assistant-Presentation.pptx](../presentation/University-AI-Assistant-Presentation.pptx) & [University-AI-Assistant-Presentation.pdf](../presentation/University-AI-Assistant-Presentation.pdf)
