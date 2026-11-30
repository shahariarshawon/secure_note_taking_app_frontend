# Secure Note Taking App — Frontend

A secure, full-featured note-taking web application built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS 4**.

## Tech Stack

| Tool | Version |
|------|---------|
| Next.js | 16.4.6 |
| React | 19.3.0 |
| TypeScript | ^5 |
| Tailwind CSS | 4.3.3 |
| Package Manager | pnpm 12 |

## Features

- **Authentication** — Register, login, and session management via JWT
- **Notes** — Create, view, and manage personal secure notes
- **Admin Panel** — Administrative controls for user management
- **Posts** — Public posts browsing with dynamic routing
- **Role-based access** — Protected routes for users and admins
- **Responsive UI** — Built with Tailwind CSS; includes modals, alerts, pagination, and loading states

## Project Structure

```
src/
├── app/
│   ├── (auth)/        # Login & Register pages
│   ├── (dashboard)/   # Dashboard, Notes, Admin, Profile
│   └── posts/         # Public posts pages
├── components/
│   ├── layout/        # Navbar
│   └── ui/            # Reusable UI components
├── contexts/          # AuthContext (global auth state)
├── lib/               # API client & service modules
└── types/             # Shared TypeScript types
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 12+
- A running backend at `http://localhost:5000`

### Installation

```bash
pnpm install
```

### Environment Variables

Copy `.env.example` and fill in your values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api/v1`) |

### Running Locally

```bash
pnpm dev      # Starts on http://localhost:5173
pnpm build    # Production build
pnpm start    # Start production server
pnpm lint     # Run ESLint
```
