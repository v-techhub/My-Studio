Development Flow

Step 1 — Design Foundation & Marketing Home Page (/)

Set up the visual system (typography, neutral palette, hairline borders, spacing, shadcn/ui base primitives).
Build a clean, editorial landing page that communicates MYStudio's value proposition and leads cleanly to Sign In.
Goal: Lock in the look and feel before building the app.

Step 2 — Login & Authentication (/login)

Build the minimalist login experience and wire up Supabase Auth + Next.js proxy.ts session handling.
Handle redirects for authenticated vs. unauthenticated users.

Step 3 — Database Schema, RLS & User Bootstrap

Create the core Postgres tables, triggers, and Row Level Security policies.
Auto-create a freelancer's profile and workspace on first sign-in.

Step 4 — Authenticated App Shell & Freelancer Dashboard (/dashboard)

Build the persistent sidebar navigation and layout frame.
Create the Dashboard shell (active projects, outstanding tasks, upcoming deadlines, recent activity).

Step 5 — Client Management (/clients)

Create, view, and edit client profiles linked to your workspace.

Step 6 — Project Workspaces (/projects, /projects/[id])

Create projects tied to a client, with description, status, participants, and tab navigation (Overview, Messages, Tasks, Files).

Step 7 — Private Client Invitations (/invite/[token])

Generate, copy, and revoke expiring invite links from a project.
Build the frictionless client invite acceptance flow and lock clients strictly to their assigned project workspace.

Step 8 — Task Management (/projects/[id]/tasks)

Create tasks, assign to freelancer or client, set priorities/deadlines, and update statuses.

Step 9 — Real-time Project Messaging (/projects/[id]/messages)

Live project-specific chat powered by Supabase Realtime, with clear sender distinction, timestamps, and unread tracking.

Step 10 — Private File Management (/projects/[id]/files)

Direct uploads to a private Supabase Storage bucket, file list (name, type, size, date), and short-lived signed download URLs.

Step 11 — Dashboard Wiring, Polish & Deployment

Connect real activity logs and summaries to the Dashboard, polish responsive/empty/error states, and deploy to Vercel.