import "dotenv/config"
import bcrypt from "bcryptjs"
import { prisma } from "../lib/db"
import { ContentType, Level, PublicationType, Prisma } from "@prisma/client"

/**
 * Sample content that shows the range of the platform, from adding within 10 to doctoral
 * statistics. Every seeded course is flagged `sample` and labelled as a sample on the site.
 * Sample lesson text is licensed CC BY-NC-SA 4.0 like all Kai Academy lessons.
 * Safe to run more than once: everything is upserted by its slug.
 */

type LessonSeed = {
  slug: string
  number: number
  title: string
  summary: string
  durationMinutes: number
  slides: { title: string; body: string; image?: string }[]
  /** One paragraph per slide. A video lesson gives each paragraph its start time in seconds. */
  transcript: (string | { start: number; text: string })[]
  notes: string
  activity: Prisma.InputJsonValue
  /** A recorded lecture, with WebVTT captions. Files live in public/lessons/<slug>/. */
  videoUrl?: string
  captionsUrl?: string
}

type CourseSeed = { slug: string; title: string; summary: string; level: Level; lessons: LessonSeed[] }
type SubjectSeed = { slug: string; name: string; description: string; color: string; order: number; courses: CourseSeed[] }

const SUBJECTS: SubjectSeed[] = [
  {
    slug: "mathematics",
    name: "Mathematics",
    description: "Numbers, shapes and patterns, from counting to calculus.",
    color: "blue",
    order: 1,
    courses: [
      {
        slug: "adding-and-taking-away",
        title: "Adding and taking away",
        summary: "Put groups together and take them apart, with numbers up to 10.",
        level: "Early",
        lessons: [
          {
            slug: "adding-within-10",
            number: 1,
            title: "Adding within 10",
            summary: "Put two groups together and count them all.",
            durationMinutes: 6,
            slides: [
              { title: "Adding puts groups together", body: "2 apples and 3 apples make 5 apples." },
              { title: "The plus sign", body: "+ means add.\n2 + 3 = 5\nTwo plus three equals five." },
              { title: "Count on", body: "Start at the bigger number and count up.\n6 + 2 → 7, 8.\nThe answer is 8." },
            ],
            transcript: [
              "Hello! Today we are adding. Adding means putting groups together. Here are 2 apples. Here are 3 more apples. Let's count them all: 1, 2, 3, 4, 5. That's 5 apples!",
              "This little cross is the plus sign. It means add. We write 2 plus 3 equals 5. The equals sign means 'is the same as'.",
              "Here is a trick. Start with the bigger number and count up. For 6 plus 2, hold 6 in your head, then count 7, 8. The answer is 8. Now you try on the right side!",
            ],
            notes:
              "Adding puts groups together.\n+ means add. = means “is the same as”.\nCount on: start at the bigger number and count up.",
            activity: { type: "arithmetic", title: "Add them up", operation: "+", max: 5, count: 8, answerStyle: "choice" },
          },
          {
            slug: "taking-away-within-10",
            number: 2,
            title: "Taking away within 10",
            summary: "Start with a group and take some away.",
            durationMinutes: 6,
            slides: [
              { title: "Taking away", body: "5 birds sit on a wire. 2 fly away. 3 are left." },
              { title: "The minus sign", body: "− means take away.\n5 − 2 = 3\nFive minus two equals three." },
              { title: "Count back", body: "Start at the first number and count back.\n7 − 2 → 6, 5.\nThe answer is 5." },
            ],
            transcript: [
              "Look, 5 birds on a wire. Oh! 2 birds fly away. How many are left? Let's count: 1, 2, 3. Three birds are left.",
              "This short line is the minus sign. It means take away. 5 minus 2 equals 3.",
              "To take away, start at the first number and count back. For 7 minus 2, start at 7, then count back 6, 5. The answer is 5. Your turn!",
            ],
            notes: "Taking away makes a group smaller.\n− means take away.\nCount back from the first number.",
            activity: { type: "arithmetic", title: "Take it away", operation: "-", max: 10, count: 8, answerStyle: "choice" },
          },
        ],
      },
      {
        slug: "fractions",
        title: "Fractions",
        summary: "Parts of a whole, and how to add them when the pieces are different sizes.",
        level: "Upper",
        lessons: [
          {
            slug: "adding-fractions",
            number: 1,
            title: "Adding fractions with different denominators",
            summary: "Make the pieces the same size, then add.",
            durationMinutes: 9,
            slides: [
              { title: "Top and bottom", body: "In 3/4 the bottom number (4) says how many equal pieces make a whole.\nThe top number (3) says how many pieces we have." },
              { title: "Same size pieces add easily", body: "1/4 + 2/4 = 3/4\nAdd the tops. Keep the bottom." },
              { title: "Different sizes? Make them match", body: "1/2 + 1/4\n1/2 is the same as 2/4.\n2/4 + 1/4 = 3/4" },
            ],
            transcript: [
              "A fraction has two numbers. The bottom number, the denominator, tells us how many equal pieces make one whole. The top number, the numerator, tells us how many of those pieces we have.",
              "When the pieces are the same size, adding is easy. One quarter plus two quarters is three quarters. We add the tops and keep the bottom the same.",
              "But what about one half plus one quarter? The pieces are different sizes. So we cut the half into two quarters. Now it's two quarters plus one quarter, which is three quarters. Try a few on the right.",
            ],
            notes:
              "Denominator = how many equal pieces make a whole.\nNumerator = how many pieces you have.\nTo add fractions, the denominators must match. Find a common multiple, rewrite, then add the numerators.",
            activity: {
              type: "choice",
              title: "Fraction practice",
              questions: [
                { prompt: "1/2 + 1/4 = ?", options: ["1/3", "3/4", "2/6", "1"], answer: 1, explain: "1/2 is the same as 2/4, and 2/4 + 1/4 = 3/4." },
                { prompt: "1/3 + 1/3 = ?", options: ["2/3", "2/6", "1/9", "1"], answer: 0, explain: "Same denominator, so add the tops: 1 + 1 = 2 thirds." },
                { prompt: "Which is a common denominator for 1/2 and 1/3?", options: ["5", "6", "2", "3"], answer: 1, explain: "6 is a multiple of both 2 and 3." },
                { prompt: "1/2 + 1/3 = ?", options: ["2/5", "5/6", "1/6", "2/6"], answer: 1, explain: "1/2 = 3/6 and 1/3 = 2/6, so 3/6 + 2/6 = 5/6." },
                { prompt: "3/4 − 1/4 = ?", options: ["1/2", "1", "1/4", "2/8"], answer: 0, explain: "3/4 − 1/4 = 2/4, which simplifies to 1/2." },
              ],
            },
          },
          {
            // A sample video lesson: the video, captions and worksheet are made for Kai Academy
            // (computer-voice narration, to be replaced by Kai's own recording).
            slug: "equivalent-fractions",
            number: 2,
            title: "Equivalent fractions (video lesson)",
            summary: "Different names for the same amount, and how to find them.",
            durationMinutes: 8,
            videoUrl: "/lessons/equivalent-fractions/lesson.mp4",
            captionsUrl: "/lessons/equivalent-fractions/captions.vtt",
            slides: [
              { title: "Same amount, different names", body: "A bar cut in 2 with 1 shaded shows 1/2.\nThe same bar cut in 4 with 2 shaded shows 2/4.\n1/2 = 2/4", image: "/lessons/equivalent-fractions/slides/1.png" },
              { title: "Cut every piece again", body: "1/2 = 2/4 = 3/6 = 4/8\nMore pieces, each one smaller. The shaded amount never changes.", image: "/lessons/equivalent-fractions/slides/2.png" },
              { title: "Multiply the top and the bottom by the same number", body: "1/2 × 3 on top and bottom = 3/6\n2/3 × 2 on top and bottom = 4/6", image: "/lessons/equivalent-fractions/slides/3.png" },
              { title: "Divide to simplify", body: "6/8 ÷ 2 on top and bottom = 3/4\nFewer, bigger pieces. Same amount.", image: "/lessons/equivalent-fractions/slides/4.png" },
              { title: "Remember", body: "Equivalent fractions show the same amount.\nMultiply or divide the top and the bottom by the same number.\nNever add the same number to both: 1/2 is not 2/3.", image: "/lessons/equivalent-fractions/slides/5.png" },
            ],
            transcript: [
              { start: 0, text: "Hello! Today we are learning about equivalent fractions. Here is a bar cut into two equal pieces, with one piece shaded. That is one half. Here is the same bar cut into four equal pieces, with two shaded. That is two quarters. Look closely. The shaded part is exactly the same size. One half and two quarters are equivalent fractions: the same amount, with different names." },
              { start: 35.1, text: "Here is a way to make an equivalent fraction. Start with one half, and cut every piece into two. Now there are four pieces, and two are shaded: two quarters. Cut every piece into three instead, and you get three sixths. Cut every piece into four, and you get four eighths. There are more pieces, and each one is smaller, but the shaded amount never changes." },
              { start: 66.8, text: "Cutting every piece into three is the same as multiplying the top and the bottom by three. One times three is three. Two times three is six. So one half equals three sixths. Now try two thirds. Multiply the top and the bottom by two, and you get four sixths. The rule is simple. Whatever you do to the bottom, do to the top." },
              { start: 96.9, text: "We can go the other way too. Look at six eighths. Both six and eight can be divided by two. Six divided by two is three. Eight divided by two is four. So six eighths is the same as three quarters. Fewer, bigger pieces, and the same amount. This is called simplifying." },
              { start: 124.1, text: "Let's remember. Equivalent fractions show the same amount. To make one, multiply or divide the top and the bottom by the same number. But never add the same number to both. One half is not the same as two thirds. Now try the activity, and open the notes if you need them." },
            ],
            notes:
              "Equivalent fractions are different names for the same amount, like 1/2 and 2/4.\nTo find one, multiply the top and the bottom by the same number: 1/2 = 3/6 (× 3).\nTo simplify, divide the top and the bottom by the same number: 6/8 = 3/4 (÷ 2).\nNever add the same number to the top and the bottom: 1/2 and 2/3 are not equal.\nCheck with a picture: if the shaded parts are the same size, the fractions are equivalent.",
            activity: {
              type: "choice",
              title: "Same amount?",
              questions: [
                { prompt: "Which fraction is the same as 1/2?", options: ["2/3", "3/6", "1/4", "2/2"], answer: 1, explain: "Multiply the top and the bottom of 1/2 by 3: 3/6." },
                { prompt: "2/3 is the same as how many sixths?", options: ["3", "4", "5", "6"], answer: 1, explain: "2/3 × 2 on top and bottom = 4/6." },
                { prompt: "Simplify 6/8.", options: ["3/4", "2/3", "6/4", "1/2"], answer: 0, explain: "Divide the top and the bottom by 2: 3/4." },
                { prompt: "Which pair is NOT equivalent?", options: ["1/2 and 4/8", "2/5 and 4/10", "1/3 and 2/4", "3/4 and 6/8"], answer: 2, explain: "1/3 × 2 = 2/6, not 2/4. The others all multiply by the same number." },
                { prompt: "To turn 3/5 into tenths, multiply the top and the bottom by…", options: ["2", "5", "10", "3"], answer: 0, explain: "5 × 2 = 10, so 3/5 = 6/10." },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: "science",
    name: "Science",
    description: "How living things and the physical world work.",
    color: "green",
    order: 2,
    courses: [
      {
        slug: "the-cell",
        title: "The cell",
        summary: "The tiny units every living thing is built from.",
        level: "Junior",
        lessons: [
          {
            slug: "parts-of-a-cell",
            number: 1,
            title: "Parts of a cell",
            summary: "Meet the organelles and what each one does.",
            durationMinutes: 10,
            slides: [
              { title: "The control centre", body: "The nucleus holds the cell’s DNA and directs its activities." },
              { title: "Power and proteins", body: "Mitochondria release energy as ATP.\nRibosomes build proteins." },
              { title: "Plant cells have extras", body: "A cell wall for support.\nChloroplasts to capture light.\nA large central vacuole." },
            ],
            transcript: [
              "Every living thing is made of cells. Inside most cells is the nucleus, the control centre. It stores the DNA, the instructions for building and running the cell.",
              "Mitochondria are where the cell releases energy from food, as a molecule called ATP. Ribosomes read instructions and build proteins.",
              "Plant cells have a few extra parts: a stiff cell wall made of cellulose, chloroplasts that capture light for photosynthesis, and a big central vacuole that stores water.",
            ],
            notes:
              "Nucleus: stores DNA, controls the cell.\nCell membrane: controls what enters and leaves.\nMitochondria: cellular respiration, make most ATP.\nRibosomes: make proteins.\nPlant cells only: cell wall, chloroplasts, large central vacuole.",
            activity: {
              type: "choice",
              title: "Name that organelle",
              questions: [
                { prompt: "Which part holds the cell’s DNA and controls its activities?", options: ["Nucleus", "Cell membrane", "Ribosome", "Vacuole"], answer: 0, explain: "The nucleus stores DNA and directs the cell." },
                { prompt: "Where does most of a cell’s ATP come from?", options: ["Chloroplast", "Mitochondrion", "Golgi apparatus", "Nucleus"], answer: 1, explain: "Mitochondria carry out cellular respiration and produce most ATP." },
                { prompt: "Which structure do plant cells have but animal cells do not?", options: ["Mitochondrion", "Ribosome", "Cell wall", "Cell membrane"], answer: 2, explain: "Plant cells have a cellulose cell wall; animal cells do not." },
                { prompt: "What does the cell membrane do?", options: ["Makes proteins", "Controls what enters and leaves", "Stores DNA", "Captures sunlight"], answer: 1, explain: "The membrane is selectively permeable: it controls what passes in and out." },
                { prompt: "Where are proteins made?", options: ["Ribosomes", "Vacuole", "Cell wall", "Chloroplast"], answer: 0, explain: "Ribosomes translate genetic instructions into proteins." },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: "economics",
    name: "Economics",
    description: "How people, firms and governments make choices with scarce resources.",
    color: "orange",
    order: 3,
    courses: [
      {
        slug: "principles-of-microeconomics",
        title: "Principles of microeconomics",
        summary: "Markets, prices and the choices behind them.",
        level: "College",
        lessons: [
          {
            slug: "supply-and-demand",
            number: 1,
            title: "Supply and demand",
            summary: "How prices settle where buyers and sellers agree.",
            durationMinutes: 12,
            slides: [
              { title: "The law of demand", body: "Other things equal, when price rises, quantity demanded falls." },
              { title: "Shifts versus movements", body: "A price change moves you along a curve.\nIncome, tastes, input costs or weather shift the whole curve." },
              { title: "Equilibrium", body: "Where quantity supplied equals quantity demanded.\nA price ceiling below it creates a shortage." },
            ],
            transcript: [
              "Start with demand. Holding everything else constant, when the price of a good rises, people buy less of it. That's the law of demand, and it's why the demand curve slopes down.",
              "Be careful with one distinction. A change in the good's own price moves us along the curve. A change in something else, like income, tastes, or the cost of inputs, shifts the entire curve.",
              "The market settles at equilibrium, where the quantity supplied equals the quantity demanded. If a government sets a price ceiling below that point, buyers want more than sellers offer, and we get a shortage.",
            ],
            notes:
              "Law of demand: price ↑ → quantity demanded ↓ (ceteris paribus).\nOwn-price change = movement along the curve. Other factors = shift of the curve.\nEquilibrium: Qs = Qd.\nBinding price ceiling (below equilibrium) → shortage. Binding price floor → surplus.",
            activity: {
              type: "choice",
              title: "Market check",
              questions: [
                { prompt: "The price of a good rises. What usually happens to the quantity demanded?", options: ["It rises", "It falls", "It stays the same", "It doubles"], answer: 1, explain: "The law of demand: other things equal, a higher price lowers the quantity demanded." },
                { prompt: "A frost destroys half the orange harvest. What happens in the orange market?", options: ["Supply shifts left and price rises", "Demand shifts right and price falls", "Supply shifts right and price falls", "Nothing changes"], answer: 0, explain: "Less can be produced at every price, so supply shifts left and the equilibrium price rises." },
                { prompt: "At the equilibrium price…", options: ["quantity supplied equals quantity demanded", "there is a shortage", "there is a surplus", "the price is zero"], answer: 0, explain: "Equilibrium is where the two quantities match." },
                { prompt: "A price ceiling set below equilibrium causes…", options: ["a surplus", "a shortage", "no effect", "higher prices"], answer: 1, explain: "At the capped price, buyers want more than sellers supply." },
                { prompt: "Which change shifts the demand curve instead of moving along it?", options: ["A change in the good’s own price", "A change in consumers’ income", "A change in quantity supplied", "A move to equilibrium"], answer: 1, explain: "Income is a non-price determinant of demand, so it shifts the curve." },
              ],
            },
          },
        ],
      },
    ],
  },
  {
    slug: "research-methods",
    name: "Research methods",
    description: "How researchers design studies and reason from evidence.",
    color: "pink",
    order: 4,
    courses: [
      {
        slug: "statistics-for-researchers",
        title: "Statistics for researchers",
        summary: "Using and reporting inferential statistics honestly.",
        level: "Graduate",
        lessons: [
          {
            slug: "what-a-p-value-is",
            number: 1,
            title: "What a p-value is, and is not",
            summary: "The definition, and the four misreadings that show up in theses.",
            durationMinutes: 14,
            slides: [
              { title: "The definition", body: "The probability of data at least as extreme as observed, assuming the null hypothesis and every model assumption are true." },
              { title: "What it is not", body: "Not the probability the null is true.\nNot the size or importance of an effect." },
              { title: "Report more than p", body: "Effect sizes, confidence intervals, design and data quality.\n(ASA statement on p-values, 2016)" },
            ],
            transcript: [
              "Let's be precise. A p-value is the probability of obtaining data at least as extreme as what you observed, computed under the assumption that the null hypothesis, and every assumption of your model, is true.",
              "Because it is computed assuming the null is true, it cannot be the probability that the null is true. And it says nothing directly about how large or how important an effect is: with a big enough sample, trivial effects become significant.",
              "In 2016 the American Statistical Association warned against basing conclusions only on whether p crosses a threshold. Report effect sizes and confidence intervals, and describe your design honestly. Test yourself with the cards.",
            ],
            notes:
              "p = P(data at least as extreme | H0 and model assumptions).\nNot P(H0 is true). Not effect size.\np > 0.05 is not evidence of no effect; check power.\nASA (Wasserstein & Lazar, 2016): don’t rely on thresholds alone; report effect sizes and intervals.",
            activity: {
              type: "flashcards",
              title: "p-value cards",
              cards: [
                { front: "What is a p-value?", back: "The probability of results at least as extreme as those observed, assuming the null hypothesis and the model are true." },
                { front: "Is p the probability that the null hypothesis is true?", back: "No. p is computed assuming the null is true, so it cannot be the probability that the null is true." },
                { front: "Does p < 0.05 mean the effect is large or important?", back: "No. With a large sample, tiny effects can be significant. Report effect sizes and confidence intervals." },
                { front: "Does p > 0.05 prove there is no effect?", back: "No. Absence of evidence is not evidence of absence; the study may be underpowered." },
                { front: "What did the ASA’s 2016 statement recommend?", back: "Don’t base conclusions only on whether p passes a threshold; weigh design, data quality, effect sizes and context." },
              ],
            },
          },
        ],
      },
    ],
  },
]

async function main() {
  console.log("Seeding sample subjects, courses and lessons…")

  for (const s of SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: { slug: s.slug },
      update: { name: s.name, description: s.description, color: s.color, order: s.order },
      create: { slug: s.slug, name: s.name, description: s.description, color: s.color, order: s.order },
    })

    for (const [i, c] of s.courses.entries()) {
      const course = await prisma.course.upsert({
        where: { subjectId_slug: { subjectId: subject.id, slug: c.slug } },
        update: { title: c.title, summary: c.summary, level: c.level, order: i, sample: true },
        create: { slug: c.slug, title: c.title, summary: c.summary, level: c.level, order: i, subjectId: subject.id, sample: true },
      })

      for (const l of c.lessons) {
        const data = {
          number: l.number,
          title: l.title,
          summary: l.summary,
          durationMinutes: l.durationMinutes,
          slides: l.slides,
          transcript: l.transcript.map((t, slide) => (typeof t === "string" ? { slide, text: t } : { slide, ...t })),
          videoUrl: l.videoUrl ?? null,
          captionsUrl: l.captionsUrl ?? null,
          notes: l.notes,
          activity: l.activity,
        }
        await prisma.lesson.upsert({
          where: { courseId_slug: { courseId: course.id, slug: l.slug } },
          update: data,
          create: { ...data, slug: l.slug, courseId: course.id },
        })
      }
    }
  }

  // Subjects Kai will teach first. They stay hidden on the site until they have a lesson.
  const upcoming = [
    { slug: "engineering-basics", name: "Engineering basics", description: "Forces, materials and how things are built.", color: "orange", order: 5 },
    { slug: "special-education", name: "Special education", description: "Teaching every learner, including learners who need a different way in.", color: "green", order: 6 },
  ]
  for (const s of upcoming) {
    await prisma.subject.upsert({ where: { slug: s.slug }, update: {}, create: s })
  }

  // Sample library entries. They show how the library lists each kind of material; they carry
  // no ISBN or copyright claim and have no file, so the site shows "File coming soon".
  // (Earlier placeholder entries with made-up ISBNs are removed.)
  await prisma.contentItem.deleteMany({
    where: { title: { in: ["Basic Math Training Module", "Advanced Mathematics Workbook", "Mathematics Laboratory Manual", "Teaching Mathematics: A Guide"] } },
  })
  const fractions = await prisma.course.findFirst({ where: { slug: "fractions" } })
  const library = [
    { title: "Sample entry: a training module", description: "A sample that shows how training modules for teachers are listed. Real modules will replace it.", type: ContentType.TrainingModule, gradeLevel: "1-3", filePath: "samples/training-module.pdf" },
    { title: "Sample entry: a workbook", description: "A sample that shows how practice workbooks are listed, linked to the course they belong to.", type: ContentType.Workbook, gradeLevel: "4-6", filePath: "samples/workbook.pdf", courseId: fractions?.id },
    { title: "Sample entry: a laboratory manual", description: "A sample that shows how hands-on laboratory manuals are listed.", type: ContentType.LabManual, gradeLevel: "7-10", filePath: "samples/lab-manual.pdf" },
    { title: "Sample entry: a book", description: "A sample that shows how books are listed. Published books will show their ISBN or copyright line here.", type: ContentType.Book, gradeLevel: "All", filePath: "samples/book.pdf" },
  ]
  for (const item of library) {
    const existing = await prisma.contentItem.findFirst({ where: { title: item.title } })
    if (!existing) await prisma.contentItem.create({ data: { ...item, publicationType: PublicationType.Local } })
  }

  // A real file to download from the video lesson's Resources tab and from the library.
  const worksheet = {
    title: "Equivalent fractions practice sheet",
    description: "Fifteen questions on equivalent fractions, from shading bars to simplifying, with an answer key on page 2. A sample made for Kai Academy.",
    type: ContentType.Workbook,
    gradeLevel: "4-6",
    filePath: "samples/equivalent-fractions-practice.pdf",
    courseId: fractions?.id,
    publicationType: PublicationType.Local,
  }
  const sheet = await prisma.contentItem.findFirst({ where: { title: worksheet.title } })
  if (sheet) await prisma.contentItem.update({ where: { id: sheet.id }, data: worksheet })
  else await prisma.contentItem.create({ data: worksheet })

  // Optional first admin, only when both variables are set in .env.
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const passwordHash = await bcrypt.hash(password, 12)
    await prisma.user.upsert({
      where: { email },
      update: { role: "Admin", passwordHash },
      create: { email, name: "Kai", role: "Admin", passwordHash },
    })
    console.log(`Admin account ready: ${email}`)
  }

  console.log("Seeding complete.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
