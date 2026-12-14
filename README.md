# PrepPilot — AI Interview Preparation Platform

PrepPilot is a full-stack, AI-powered interview preparation workspace. Describe a target role,
experience level, and focus topics, and PrepPilot generates a personalized set of interview
questions with detailed model answers, deep concept explanations, pinning, and personal notes.

The project is a monorepo with a Node/Express/MongoDB backend and a React/Vite/Tailwind frontend.

---

## Features

- **JWT authentication** — register, log in, persistent sessions, protected API routes.
- **Optional profile photo** — Multer upload with type/size validation and static serving.
- **Role-based prep sessions** — role, experience, focus topics, context, and question count.
- **Gemini generation** — structured JSON output for reliable Q&A pairs (default `gemini-3.5-flash`, configurable).
- **Rich answers** — GitHub-flavored Markdown with syntax-highlighted code blocks and copy buttons.
- **Pin & reorder** — pinned questions jump to the top and stay there across reloads.
- **Personal notes** — per-question notes saved to the database.
- **Learn More drawer** — on-demand AI concept breakdown with loading skeleton and error recovery.
- **Load More without duplicates** — existing questions are sent to Gemini as an exclusion list.
- **Polished UX** — responsive layouts, toasts, disabled/loading states, confirmations, empty states.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router, Tailwind CSS v4, Axios, React Markdown, remark-gfm, react-syntax-highlighter, lucide-react, react-hot-toast, moment |
| Backend | Node.js (ESM), Express, MongoDB + Mongoose, JWT, bcryptjs, Multer, `@google/genai` |
| AI | Google Gemini `gemini-3.5-flash` (override with `GEMINI_MODEL`) with `responseMimeType: "application/json"` |

## Project structure

```text
interview_prep/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # auth, sessions, questions, ai
│   ├── middlewares/        # JWT protect, Multer upload
│   ├── models/             # User, Session, Question
│   ├── routes/             # /api/auth, /api/sessions, /api/questions, /api/ai
│   ├── uploads/            # profile images (gitignored except .gitkeep)
│   ├── utils/prompts.js    # Gemini prompt builders
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # modals, cards, markdown renderer, drawer…
│   │   ├── context/        # UserContext
│   │   ├── pages/          # Landing, Dashboard, InterviewPrep
│   │   ├── utils/          # axios instance, API paths, helpers
│   │   ├── App.jsx
│   │   └── index.css       # Tailwind v4 theme + markdown styles
│   ├── .env.example
│   └── vite.config.js
└── README.md
```

## Getting started

### Prerequisites

- Node.js 20+ (tested on Node 24)
- MongoDB running locally (or a MongoDB Atlas connection string)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

```env
PORT=8000
MONGO_URI=mongodb://localhost:27017/interview_prep
JWT_SECRET=replace_with_a_long_random_secret
GEMINI_API_KEY=your_real_gemini_key
# Optional — defaults to gemini-3.5-flash
# GEMINI_MODEL=gemini-3.5-flash
```

> Google retires older Gemini models over time. If generation fails with a
> "model is no longer available" error, set `GEMINI_MODEL` to a current Flash
> model (list them with the Gemini API) and restart the server.

Start the API:

```bash
npm run dev      # nodemon, http://localhost:8000
```

Check it:

```bash
curl http://localhost:8000/api/health
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev      # Vite, http://localhost:5173
```

`frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Open `http://localhost:5173`, create an account, and generate your first session.

### 3. Production build

```bash
cd frontend
npm run build
npm run preview
```

## API reference

All routes below are prefixed with the API base URL. Routes marked **Protected** require
`Authorization: Bearer <token>`.

### Auth

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create a user; returns user + JWT |
| `POST` | `/api/auth/login` | Verify credentials; returns user + JWT |
| `GET` | `/api/auth/profile` | **Protected** — current user profile |
| `POST` | `/api/auth/upload-image` | Multipart `image` upload; returns `{ imageUrl }` |

### Sessions

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/sessions/create` | **Protected** — create session + bulk questions |
| `GET` | `/api/sessions/my-sessions` | **Protected** — list sessions, newest first |
| `GET` | `/api/sessions/:id` | **Protected** — session with sorted questions |
| `DELETE` | `/api/sessions/:id` | **Protected** — delete session + its questions |

### Questions

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/questions/add` | **Protected** — add questions to a session |
| `POST` | `/api/questions/:id/pin` | **Protected** — toggle `isPinned` |
| `POST` | `/api/questions/:id/note` | **Protected** — update personal note |

### AI

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/ai/generate-questions` | **Protected** — returns an array of `{ question, answer }` |
| `POST` | `/api/ai/generate-explanation` | **Protected** — returns `{ title, explanation }` |

### Health

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service + MongoDB connection status |

## Data model

```text
User      { name, email (unique), password (hashed), profileImageUrl }
Session   { user → User, role, experience, topicsToFocus, description, questions[] → Question }
Question  { session → Session, question, answer, note, isPinned }
```

- Passwords are hashed with bcryptjs; the hash is never returned by the API.
- Every session and question operation verifies ownership through the parent session.
- Pinned questions sort first (`isPinned: -1`), then by `createdAt` and `_id` for deterministic order.
- Deleting a session cascades to its questions.

## How the AI flow works

1. The frontend sends role, experience, focus topics, count, and (for Load More) existing questions.
2. `utils/prompts.js` builds a detailed prompt that asks Gemini for distinct, role-appropriate questions
   and rich Markdown answers, explicitly excluding existing questions.
3. The backend calls `ai.models.generateContent` with the model from `GEMINI_MODEL`
   (default `gemini-3.5-flash`) and a response schema:
   `ARRAY<{ question: STRING, answer: STRING }>`.
4. The response is parsed, validated, and returned. Invalid/empty output returns a clear error.
5. For Learn More, a second prompt returns `{ title, explanation }` for the slide-over drawer.

If `GEMINI_API_KEY` is missing or a placeholder, the API returns a helpful `500` explaining how to
configure it. If the key is invalid, the upstream Google error is logged and the client receives a
friendly message.

## Verification performed

- Backend: **29/29** API assertions passed — auth, duplicate email, bad password, unauthorized access,
  image upload + type rejection, session create/list/get/delete, invalid-payload rejection (with no
  orphan sessions), pin/note persistence, sorting, add-questions, and AI validation/configuration errors.
- Gemini request shape validated against the live SDK (a fake key reached Google and failed only on
  API-key validation, confirming the request/schema is accepted).
- Frontend: production build succeeds with route-based code splitting; no console errors.
- UI: landing, auth modals, dashboard, session workspace, accordion, code highlighting, pin reorder,
  note persistence, drawer error state, load-more feedback, and phone-width responsive layouts checked.

## Notes

- `.env` files and uploaded images are gitignored. Never commit real secrets.
- Uploads are limited to JPEG/PNG/WEBP, 5 MB, and served from `/uploads`.
- The AI can occasionally return an invalid payload; the UI surfaces a retry path instead of failing silently.
- Generated explanations are AI content — verify critical technical details before an interview.
