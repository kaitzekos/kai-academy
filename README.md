<div align="center">

# Kai Academy

### Learn it at the board. Do it beside it.

Free lessons in every subject, from Kindergarten to doctorate.
Open source, run by volunteers, and not for profit.

<p>
  <img alt="Code licence: AGPL-3.0" src="https://img.shields.io/badge/code-AGPL--3.0-1f3d33?style=for-the-badge">
  <img alt="Lesson licence: CC BY-NC-SA 4.0" src="https://img.shields.io/badge/lessons-CC%20BY--NC--SA%204.0-f7d154?style=for-the-badge&labelColor=1f3d33">
  <img alt="Accessibility target: WCAG 2.2 AA" src="https://img.shields.io/badge/accessibility-WCAG%202.2%20AA-93cdf2?style=for-the-badge&labelColor=1f3d33">
</p>
<p>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white">
</p>

**[What is it?](#what-is-kai-academy)** · **[Quick start](#quick-start)** · **[How it works](#how-it-works)** · **[Teach with us](#teach-with-us)** · **[Status](#honest-status)** · **[Licences](#licences)**

</div>

---

## What is Kai Academy?

### If you are 7 years old

> Imagine your classroom board, but it can play. 🟩
>
> On one side, the teacher explains something, like how to add ½ and ¼.
> On the other side, you try it right away, and every lesson you finish earns a ⭐.
> It is free, and you don't need to sign up.

### If you are a grown-up

Kai Academy is a free learning website in the spirit of Khan Academy and MIT OpenCourseWare,
built around one idea: **explaining and doing belong on the same screen**.

| Part of a lesson | What it is |
|---|---|
| **Left: the lecture** | A short chalk talk (slides with the teacher's words) or a captioned video |
| **Right: the activity** | A game about exactly that idea: tap an answer, type a sum, or flip a card |
| **Below: the materials** | Transcript, printable notes, every slide, and downloads |

The whole lesson fits one screen. On a phone it shows one part at a time.

Subjects range from early arithmetic to university and doctoral topics. Lessons are grouped as
**Subject → Course → Lesson**, and a ruler from K–3 to Graduate lets learners pick their level.

### If you are an engineer or researcher

A full-stack **Next.js 16 App Router** application in **TypeScript**. Server Components read
**PostgreSQL** through **Prisma 7** (`@prisma/adapter-pg`). Authentication is **Auth.js v5**
credentials with bcrypt-hashed passwords and stateless JWT sessions carrying a role claim
(`Student | Instructor | Admin`). Authoring uses Server Actions with per-action authorisation:
teachers can write only their own drafts and only admins publish. Lessons store slides,
transcript and a typed activity specification as JSON, parsed defensively at the edge.
Guests' progress is kept in `localStorage`, so learning needs no account and stores no personal
data. The interface targets **WCAG 2.2 AA** and is checked with axe-core.

---

## What you can do

<table>
<tr>
<td width="33%" valign="top">

### Learners
- Learn with **no account**
- Pick a level, from **K–3 to Graduate**
- Watch and do **on one screen**
- Collect **stars**, saved on your device or in a free account (13+)
- Use the **Comfort menu**: light whiteboard, bigger text, more spacing, less movement

</td>
<td width="33%" valign="top">

### Teachers
- **Project a lesson** for a whole class
- Download books, workbooks and manuals from the **library**
- **Ask to teach** when you sign up
- Write lessons in **plain text**, no code
- Your lessons carry **your name**

</td>
<td width="33%" valign="top">

### Admins
- Review and **publish** teachers' drafts
- Manage **subjects, courses and lessons**
- Answer **requests to teach**
- Upload **library** PDFs

</td>
</tr>
</table>

---

## Quick start

### What you need

| Tool | Version | Why |
|---|---|---|
| [Node.js](https://nodejs.org) | 20 or newer | Runs the app |
| npm | comes with Node | Installs packages |
| PostgreSQL | any recent | Stores lessons, accounts and progress |

> 💡 **No PostgreSQL installed?** Prisma ships a small local one. Run `npx prisma dev` in a
> second terminal and paste the `DATABASE_URL` it prints into `.env`.

### Five steps

```bash
# 1. Get the code
git clone https://github.com/kaitzekos/kaimath.git
cd kaimath

# 2. Install the building blocks
npm install

# 3. Create your settings file, then edit the values inside
cp .env.example .env

# 4. Build the database tables and load the sample lessons
npx prisma migrate deploy
npm run db:seed

# 5. Start it
npm run dev
```

Open **http://localhost:3000**. If that port is busy, Next.js picks the next free one and prints
it on the `Local:` line.

### Your `.env` file

| Variable | What it is |
|---|---|
| `DATABASE_URL` | Address of your PostgreSQL database |
| `AUTH_SECRET` | Random secret that signs sign-in sessions. Generate one with `npx auth secret` |
| `NEXTAUTH_SECRET` | The same value as `AUTH_SECRET` |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Optional. If both are set, `npm run db:seed` creates the first admin account |

`.env` is git-ignored, so secrets stay on your computer. Only `.env.example` is committed.

---

## How it works

### One lesson, start to finish

```mermaid
sequenceDiagram
    autonumber
    actor L as Learner
    participant P as Lesson page<br/>(Server Component)
    participant DB as PostgreSQL
    participant W as Lesson workspace<br/>(in the browser)
    participant S as Stars

    L->>P: Opens /learn/subject/course/lesson
    P->>DB: Find the lesson (Prisma)
    DB-->>P: slides, transcript, notes, activity
    P-->>W: Lecture on the left, activity on the right
    loop Each question
        L->>W: Taps, types or flips
        W-->>L: Chalk tick or cross, with the reason
    end
    alt Signed in
        W->>S: POST /api/progress (best score kept)
    else No account
        W->>S: Saved in this browser only
    end
    W-->>L: A chalk star, and the next lesson
```

### The big picture

```mermaid
flowchart LR
    subgraph Browser
        UI["Pages<br/>Slate and Chalk design"]
        ACT["Activities<br/>choice · arithmetic · flashcards"]
        LS[("localStorage<br/>guest stars, Comfort settings")]
    end
    subgraph Server["Next.js server"]
        RSC["Server Components"]
        SA["Server Actions<br/>authoring, with role checks"]
        API["Route Handlers<br/>auth · progress · library files"]
        AUTH["Auth.js<br/>JWT + role"]
    end
    subgraph Data
        PG[("PostgreSQL<br/>via Prisma")]
        FILES["public/content/<br/>library PDFs"]
    end
    UI --> RSC --> PG
    UI --> SA --> PG
    ACT --> API --> PG
    ACT --> LS
    SA --> AUTH
    API --> AUTH
    API --> FILES
```

### Who can do what

| | Anyone | Learner account | Teacher | Admin |
|---|:---:|:---:|:---:|:---:|
| Learn, use the library, keep stars on the device | ✅ | ✅ | ✅ | ✅ |
| Keep stars in an account | | ✅ | ✅ | ✅ |
| Write courses and lessons as drafts (own work only) | | | ✅ | ✅ |
| Preview a draft | | | own | ✅ |
| Publish, manage subjects, library and people | | | | ✅ |

Nobody can choose their own role. Everyone signs up as a learner, and an admin grants the
teacher role on the People page.

### Three kinds of activity

| Kind | How a teacher writes it | What the learner does |
|---|---|---|
| **Multiple choice** | `Q:` a question, `-` wrong answers, `*` the right one, `>` why | Taps an answer and reads why |
| **Arithmetic drill** | Chooses +, − or ×, the largest number and how many | Solves fresh problems every time |
| **Flashcards** | `front :: back`, one per line | Thinks, reveals, and says "I knew it" or "Still learning" |

A clock is optional, never starts by itself, and never ends an activity.

### Data model

```mermaid
erDiagram
    SUBJECT ||--o{ COURSE : contains
    COURSE ||--o{ LESSON : contains
    COURSE ||--o{ CONTENT_ITEM : "has downloads"
    USER ||--o{ LESSON : writes
    USER ||--o{ COURSE : creates
    USER ||--o{ LESSON_PROGRESS : earns
    LESSON ||--o{ LESSON_PROGRESS : "is finished in"

    USER {
        string email UK
        string passwordHash
        enum role "Student | Instructor | Admin"
        boolean wantsToTeach
    }
    SUBJECT {
        string slug UK
        string name
        string color "chalk colour"
    }
    COURSE {
        string title
        enum level "Early ... Graduate"
        boolean published
        boolean sample
    }
    LESSON {
        int number
        string title
        string videoUrl "optional"
        json slides
        json transcript
        json activity
        boolean published
    }
    LESSON_PROGRESS {
        int score
        int total
        int timeSpent "seconds"
    }
    CONTENT_ITEM {
        enum type "TrainingModule | Book | Workbook | LabManual"
        enum publicationType "Local | National | International"
        string filePath
    }
```

### Project layout

```text
app/
  page.tsx                     Home
  learn/                       Subjects → course → lesson (the one-screen workspace)
  library/                     Downloadable books, workbooks, modules, manuals
  dashboard/                   "My progress", for guests and accounts
  admin/                       Workroom for admins and teachers, plus Server Actions
  about/ support/ privacy/ accessibility/ contact/ login/ register/
  api/                         auth, progress, library upload and download
components/
  activities/                  Choice, arithmetic and flashcard activities
  lesson/                      LessonPlayer: lecture, activity and materials dock
  chalk/                       Level ruler and hand-drawn chalk marks
  layout/                      Header, Comfort menu, logo, footer (the chalk ledge)
  admin/ auth/ progress/ ui/
lib/                           Auth, permissions, visibility rules, lesson formats, brand
prisma/                        Schema, migrations, sample lessons
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Make a production build (uses webpack, like the dev server) |
| `npm run start` | Serve the production build |
| `npm run lint` | Check the code with ESLint |
| `npm run db:seed` | Load the sample lessons (safe to run again) |
| `npx prisma studio` | Open a visual editor for the database |

---

## Accessibility and comfort

Kai Academy aims for **WCAG 2.2 level AA**, which covers the European standard EN 301 549
(European Accessibility Act) and the level used under the ADA in the United States.

- Chalk on slate has a contrast of 10.5 to 1; every colour pair is AA or better in both boards.
- Everything works by keyboard, with a visible focus outline and a skip link.
- Answers, scores and slide changes are announced to screen readers.
- Nothing is timed unless the learner starts a clock, and animation respects reduced motion.
- The **Comfort menu** offers a light whiteboard, three text sizes, extra letter and line
  spacing, and less movement, for learners who are dyslexic, autistic, have ADHD, or simply
  prefer it.
- Body text is set in Andika, a typeface designed for beginning readers.

See the site's Accessibility page for the full statement and its limits.

---

## Teach with us

Kai Academy welcomes volunteer teachers anywhere.

1. Create an account and choose **I want to teach**.
2. Say what you would teach, and agree to share your lessons under CC BY-NC-SA 4.0.
3. Once Kai grants the teacher role, write courses and lessons as drafts.
4. Kai reviews each draft and publishes it with your name on it.

Code contributions are welcome too. Open an issue first for anything large.

---

## Honest status

Kai Academy is young. What exists today, and what does not:

- [x] The full lesson experience, authoring, review and progress
- [x] Sample lessons that show the range, each labelled as a sample
- [ ] **Kai's own lessons.** Mathematics, engineering basics and special education come first
- [ ] **It is not online yet.** The hosting, the public contact address and the privacy
      contact must be added before launch
- [ ] **Contributions of money are not open.** The Support page says so
- [ ] **Durable file storage.** Library uploads are saved to local disk, which serverless hosts do not keep
- [ ] **An independent accessibility audit** and testing with screen readers
- [ ] **More languages.** English only for now; Filipino and Dutch are planned
- [ ] **Automated tests**

---

## Licences

| What | Licence |
|---|---|
| The code | [GNU AGPL-3.0](LICENSE). Use it and change it, and share your changes if you run a modified copy |
| The lessons | [CC BY-NC-SA 4.0](LICENSE-CONTENT.md). Share and adapt with credit, not for sale, under the same licence |
| Library books | Each keeps its own copyright |
| UN SDG icons | Property of the United Nations, used unaltered for information only |

Copyright © 2026 Gerald Jay Hatad and Kai Academy contributors.

Kai Academy's work supports United Nations Sustainable Development Goals 4, 10 and 17. The
content of this publication has not been approved by the United Nations and does not reflect
the views of the United Nations or its officials or Member States.

---

<div align="center">

Made by **Gerald Jay “Kai” Singue Hatad**, a Filipino licensed teacher living in Belgium.

*Learn with me.*

</div>
