# API Integration Guide

This document details all external service integrations, frontend API client usage, and internal REST API endpoints used in **University & College AI Assistant Chatbot**.

---

## 1. External APIs & Services

### 1.1 Groq LLM API (`groq-sdk`)
- **Used in:**
  - `src/services/aiService.ts` (main conversational academic assistant)
  - `src/app/api/career/questions/route.ts` (personalized career quiz generation)
  - `src/app/api/career/explore/route.ts` (career profile analysis & job path recommendations)
- **Integration Pattern:**
  - Server-side only (API keys are never exposed to the browser).
  - Supports primary and backup API keys (`GROQ_API_KEY`, `GROQ_API_KEY_BACKUP`) and automatic model fallback (`GROQ_MODEL` -> `openai/gpt-oss-120b` -> `openai/gpt-oss-20b` -> `qwen/qwen3.8-27b`).
  - Uses `response_format: { type: "json_object" }` to return structured JSON (`reply` + `extractedProfile`, or career recommendations).
  - Includes a deterministic **Local Fallback Engine** (`generateLocalResponse`) if Groq is unreachable or rate-limited (`429`).

### 1.2 Browser Web Speech API (`src/hooks/useSpeech.js`)
- **Speech-to-Text (`STT`):** Uses `window.SpeechRecognition` / `window.webkitSpeechRecognition` configured for `ar-EG` with continuous listening and interim live transcripts streamed into the chat input.
- **Text-to-Speech (`TTS`):** Uses `window.speechSynthesis` (`SpeechSynthesisUtterance`), sanitizing markdown/symbols and splitting long replies into sequential chunks (`prepareSpeechChunks`) with Arabic voice selection.

### 1.3 MongoDB Database (`mongoose` + `src/lib/db.ts`)
- Persists `Student`, `Conversation`, `Challenge`, and `Activity` collections using cached connection pooling (`global.mongoose`).

---

## 2. Frontend API Client (`src/services/api.js`)

The React frontend communicates with backend endpoints through `axios` via a centralized `api` object (`API_BASE = '/api'`):

- `api.createOrGetStudent(studentId)` → `POST /api/students`
- `api.getStudentById(studentId)` → `GET /api/students/:id`
- `api.updateStudentProfile(studentId, profileData)` → `PATCH /api/students/:id`
- `api.sendChatMessage(studentId, message)` → `POST /api/ai/chat`
- `api.getConversationHistory(studentId)` → `GET /api/ai/conversations/:studentId`
- `api.getRecommendedActivities(studentId)` → `GET /api/activities/recommended/:studentId`
- `api.getRandomChallenge(studentId)` → `GET /api/challenges/random`
- `api.completeChallenge(challengeId, studentId)` → `POST /api/challenges/:challengeId/complete`
- `api.getStudentMatches(studentId)` → `GET /api/students/:id/matches`
- `api.generateCareerQuestions(studentId)` → `GET /api/career/questions`
- `api.exploreCareer(studentId, answers, questions)` → `POST /api/career/explore`
- `api.applyForOrganizing(studentId, phone, reason)` → `POST /api/organizing/recruitment`
- `api.submitFeedback(studentId, feedbackList)` → `POST /api/organizing/feedback`

*(Note: `AuthModal.jsx`, `ChallengeModal.jsx`, and `src/app/admin/page.tsx` also invoke `/api/students/auth`, `/api/challenges/[challengeId]/complete`, `/api/admin/auth`, `/api/admin/students`, and `/api/admin/submissions` via `fetch`.)*

---

## 3. Internal REST API Endpoints

### 3.1 AI Chat & Conversations
| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/ai/chat` | `{ studentId, message }` | `{ success, reply, student, state }` |
| `GET` | `/api/ai/conversations/:studentId` | Path param `studentId` | `{ success, messages }` |

### 3.2 Student Session, Auth & Profile
| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| `POST` | `/api/students` | `{ studentId? }` | `{ success, student }` |
| `GET` | `/api/students/:id` | Path param `id` | `{ success, student }` |
| `PATCH` | `/api/students/:id` | `{ name?, department?, academicYear?, interests?, email? }` | `{ success, message, student }` |
| `POST` | `/api/students/auth` | `{ action: "login" \| "register" \| "link", email, password, studentId?, name?, academicYear?, department? }` | `{ success, message, student }` |
| `GET` | `/api/students/:id/matches` | Path param `id` | `{ success, matches }` |

### 3.3 Career Explorer, Challenges, Activities & Feedback
| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| `GET` | `/api/career/questions?studentId=` | Query param `studentId` | `{ success, questions }` |
| `POST` | `/api/career/explore` | `{ studentId, answers, questions }` | `{ success, resultMessage, recommendations, disclaimer }` |
| `GET` | `/api/challenges/random?studentId=` | Query param `studentId` | `{ success, challenge, allCompleted }` |
| `POST` | `/api/challenges/:challengeId/complete` | `{ studentId, note? }` | `{ success, isPending, message, points, pendingCount }` |
| `GET` | `/api/activities` | — | `{ success, activities }` |
| `GET` | `/api/activities/recommended/:studentId` | Path param `studentId` | `{ success, activities }` |
| `POST` | `/api/organizing/feedback` | `{ studentId, feedbackList }` | `{ success, message, student }` |
| `POST` | `/api/organizing/recruitment` | `{ studentId, phone, reason }` | `{ success, message, student }` |

### 3.4 Admin Portal (JWT Protected via `Authorization: Bearer <token>` or Cookie)
| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| `GET` | `/api/admin/auth` | Bearer header / session cookie | `{ success, authenticated }` |
| `POST` | `/api/admin/auth` | `{ passcode }` (rate-limited after 5 failed attempts) | `{ success, token, message }` |
| `DELETE` | `/api/admin/auth` | — | `{ success }` (clears cookie) |
| `GET` | `/api/admin/students` | Admin token | `{ success, stats, students }` |
| `GET` | `/api/admin/submissions` | Admin token | `{ success, count, submissions }` |
| `POST` | `/api/admin/submissions` | `{ studentId, challengeId, action: "approve" \| "reject" }` | `{ success, message, newPoints? }` |
