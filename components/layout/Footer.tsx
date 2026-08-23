import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">KaiMath</h3>
            <p className="text-sm text-muted-foreground">
              Educational platform for math games and learning resources.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Games</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/games" className="text-muted-foreground hover:text-foreground">
                  All Games
                </Link>
              </li>
              <li>
                <Link href="/games?grade=K" className="text-muted-foreground hover:text-foreground">
                  Kindergarten
                </Link>
              </li>
              <li>
                <Link href="/games?grade=1-5" className="text-muted-foreground hover:text-foreground">
                  Elementary
                </Link>
              </li>
              <li>
                <Link href="/games?grade=6-12" className="text-muted-foreground hover:text-foreground">
                  Middle & High School
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/resources/training-modules" className="text-muted-foreground hover:text-foreground">
                  Training Modules
                </Link>
              </li>
              <li>
                <Link href="/resources/books" className="text-muted-foreground hover:text-foreground">
                  Books
                </Link>
              </li>
              <li>
                <Link href="/resources/workbooks" className="text-muted-foreground hover:text-foreground">
                  Workbooks
                </Link>
              </li>
              <li>
                <Link href="/resources/lab-manuals" className="text-muted-foreground hover:text-foreground">
                  Lab Manuals
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">About</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground">
                  About KaiMath
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} KaiMath. All rights reserved.</p>
          <p className="mt-2 text-xs">
            Created by <strong>Gerald Jay 'Kai' Singue Hatad</strong> - Math Coach/Teacher
          </p>
        </div>
      </div>
    </footer>
  )
}

