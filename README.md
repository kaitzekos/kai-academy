# KaiMath

KaiMath is a math learning platform for students, instructors, and administrators. It combines grade-aware interactive games with a library of downloadable educational resources. The project is created by Gerald Jay "Kai" Singue Hatad, Math Coach/Teacher.

## What is included

- Public pages for the home page, about, contact, games, and resources
- Grade-level game browsing and game sessions with score and time tracking
- Resource browsing for training modules, books, workbooks, and laboratory manuals
- Registration and credential-based sign-in using NextAuth.js
- Student dashboard pages for games and activity
- Admin pages and APIs for managing games and educational content
- PostgreSQL persistence through Prisma ORM
- Reusable UI components built with Radix UI, Tailwind CSS, and Lucide icons

## Technology

- Next.js 16 with the App Router and TypeScript
- React 19
- PostgreSQL and Prisma 7
- NextAuth.js credentials authentication
- Tailwind CSS 4 and Radix UI primitives
- npm for dependency and script management

## Getting Started

## Requirements

- Node.js 20 or newer
- npm
- PostgreSQL

## Local setup

1. Clone the private repository and enter the project directory:

    ```bash
    git clone <repository-url>
    cd kaimath
    ```

2. Install dependencies:

    ```bash
    npm install
    ```

3. Create a `.env` file in the project root:

    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/kaimath"
    AUTH_SECRET="replace-with-a-long-random-secret"
    ```

    `AUTH_SECRET` is used by the current NextAuth.js setup. Do not commit `.env` files or real credentials.

4. Apply the Prisma migrations and optionally seed sample records:

    ```bash
    npx prisma migrate dev
    npm run db:seed
    ```

5. Start the development server:

    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available scripts

```
kaimath/
├── app/                    # Next.js App Router pages
│   ├── (public)/           # Public routes
│   ├── (auth)/             # Authentication routes
│   ├── admin/              # Admin panel
│   ├── dashboard/          # User dashboard
│   ├── games/              # Games section
│   ├── resources/          # Content library
│   └── api/                # API routes
├── components/             # React components
│   ├── admin/              # Admin components
│   ├── content/           # Content display components
│   ├── games/             # Game components
│   ├── layout/            # Layout components
│   └── ui/                # shadcn/ui components
├── lib/                    # Utilities
│   ├── db/                # Database connection
│   └── auth.ts            # Auth configuration
├── prisma/                 # Prisma schema and migrations
└── public/                 # Static assets
    └── content/           # Uploaded content files
```

## Database Schema

- **User**: User accounts with roles (Student, Instructor, Admin)
- **Game**: Math games with configurations
- **GameSession**: User game sessions with scores and time tracking
- **ContentItem**: Training modules, books, workbooks, and lab manuals

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:seed` - Seed database with sample data

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Self-Hosted

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server with Webpack |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:seed` | Seed the database using `prisma/seed.ts` |

## Project layout

```text
app/                 App Router pages and route handlers
components/          Layout, game, content, admin, and UI components
lib/                 Authentication, database, and shared utilities
prisma/              Schema, migrations, and seed data
public/content/      Local content files served by the application
types/               TypeScript declarations
```

The main data models are `User`, `Game`, `GameSession`, and `ContentItem`. Users have `Student`, `Instructor`, or `Admin` roles. Content items support `TrainingModule`, `Book`, `Workbook`, and `LabManual` types, with local, national, and international publication metadata.

## Current development notes

- The repository is private and the project is proprietary.
- The credentials provider currently looks up users but does not verify a stored password. Before production use, add password-hash storage to the `User` model and verify hashes during authorization.
- Content is currently stored on the local filesystem under `public/content/`. A production deployment should use durable shared storage instead.
- PostgreSQL is required because the Prisma datasource is configured for `postgresql`.

## Deployment

The application can be deployed to Vercel or another Node.js host. Configure `DATABASE_URL` and `AUTH_SECRET` in the host's environment settings, run the production build, and use a managed PostgreSQL database with durable content storage.

## Author

Gerald Jay "Kai" Singue Hatad, Math Coach/Teacher
## About the Creator
