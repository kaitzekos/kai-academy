import { prisma } from "../lib/db"
import { ContentType, PublicationType } from "@prisma/client"

async function main() {
  console.log("Seeding database...")

  // Create sample games
  const games = await Promise.all([
    prisma.game.create({
      data: {
        title: "Addition Practice",
        description: "Practice basic addition skills with fun interactive questions",
        gradeLevel: "1",
        gameType: "addition",
        config: {
          difficulty: "easy",
          questions: 10,
          timeLimit: 300,
        },
      },
    }),
    prisma.game.create({
      data: {
        title: "Multiplication Master",
        description: "Master your multiplication tables",
        gradeLevel: "3",
        gameType: "multiplication",
        config: {
          difficulty: "medium",
          questions: 15,
          timeLimit: 600,
        },
      },
    }),
    prisma.game.create({
      data: {
        title: "Subtraction Challenge",
        description: "Challenge yourself with subtraction problems",
        gradeLevel: "2",
        gameType: "subtraction",
        config: {
          difficulty: "easy",
          questions: 12,
        },
      },
    }),
    prisma.game.create({
      data: {
        title: "Advanced Addition",
        description: "Test your skills with larger numbers",
        gradeLevel: "5",
        gameType: "addition",
        config: {
          difficulty: "hard",
          questions: 20,
          timeLimit: 900,
        },
      },
    }),
  ])

  console.log(`Created ${games.length} games`)

  // Create sample content items
  const contentItems = await Promise.all([
    prisma.contentItem.create({
      data: {
        title: "Basic Math Training Module",
        description: "A comprehensive training module for teaching basic math concepts",
        type: ContentType.TrainingModule,
        gradeLevel: "1-3",
        publicationType: PublicationType.Local,
        filePath: "training-modules/basic-math.pdf",
      },
    }),
    prisma.contentItem.create({
      data: {
        title: "Advanced Mathematics Workbook",
        description: "Workbook covering advanced topics for high school students",
        type: ContentType.Workbook,
        gradeLevel: "9-12",
        publicationType: PublicationType.National,
        filePath: "workbooks/advanced-math.pdf",
        isbn: "978-0-123456-78-9",
      },
    }),
    prisma.contentItem.create({
      data: {
        title: "Mathematics Laboratory Manual",
        description: "Hands-on experiments and activities for math learning",
        type: ContentType.LabManual,
        gradeLevel: "6-8",
        publicationType: PublicationType.International,
        filePath: "lab-manuals/math-lab.pdf",
        copyright: "© 2024 KaiMath",
      },
    }),
    prisma.contentItem.create({
      data: {
        title: "Teaching Mathematics: A Guide",
        description: "Comprehensive guide for mathematics instructors",
        type: ContentType.Book,
        gradeLevel: "All",
        publicationType: PublicationType.National,
        filePath: "books/teaching-math.pdf",
        isbn: "978-0-987654-32-1",
      },
    }),
  ])

  console.log(`Created ${contentItems.length} content items`)

  console.log("Seeding completed!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

