# QuizGuard Frontend Prototype

A React + Vite frontend prototype for QuizGuard, a simple teacher/student quiz platform with browser-based anti-cheat UI and Supabase Authentication.

## Included

- Teacher and student login/signup UI
- Supabase email/password authentication
- Demo teacher and student entry (no Supabase required)
- Teacher dashboard and quiz creation
- Student dashboard and quiz-taking interface
- MCQ, True/False and descriptive question UI
- Countdown timer and question navigation
- Browser fullscreen, visibility, copy and context-menu event detection
- Dynamic attempt watermark
- Local browser storage for prototype quizzes and attempts
- Teacher integrity activity view

## Important prototype limitations

This is a **frontend-only prototype**. Quiz content, attempts, results and security events are stored in browser `localStorage` and are not shared between different devices or users. Supabase is used only for authentication. There is no trusted backend, database persistence, server-authoritative timer, secure grading, or tamper-proof event logging.

Browser restrictions are deterrents only. A normal browser website cannot prevent a student from photographing the screen with another phone, reliably block OS-level screen recording, or detect all activity on other devices.

The teacher/student role in this prototype is stored in Supabase user metadata for UI routing. Do not use user-editable metadata as an authorization boundary in a real deployment. For production, assign roles using trusted server-side admin tooling and enforce access using Supabase Row Level Security policies.

## Requirements

- Node.js 18 or newer
- A Supabase project (for real authentication)

## Run locally

```bash
npm install
cp .env.example .env
```

Edit `.env` and set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Then:

```bash
npm run dev
```

Open the local URL printed by Vite.

If Supabase credentials are not configured, use the **Demo teacher** and **Demo student** buttons on the login screen. Demo mode is for UI testing only.

## Supabase setup

1. Create a project at https://supabase.com/.
2. Open Project Settings → API.
3. Copy the Project URL and anon/public key into `.env`.
4. In Authentication → Providers, enable Email.
5. For quick local testing, you may disable email confirmation in the Supabase Auth settings. For real users, keep email confirmation enabled.
6. Restart the Vite dev server after changing `.env`.

The signup screen saves `full_name` and `role` in `user_metadata`. This is only a prototype convenience. In production, users must not be allowed to grant themselves teacher privileges.

## Build

```bash
npm run build
npm run preview
```

## Deploy frontend

### Vercel

1. Push this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Set the root directory to the project root.
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables.
5. Deploy.

The Supabase anon key is designed to be used in browser apps, but database access must still be protected by Row Level Security. Never put a Supabase service-role key in frontend environment variables.

## Suggested next step

Add Supabase tables and Row Level Security policies for quizzes, questions, attempts, answers and security events if you later want data to persist and synchronize across users. That would be a separate data layer, not included in this frontend-only prototype.
