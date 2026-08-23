import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Welcome to <span className="text-primary">KaiMath</span>
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Interactive math games tailored to your grade level, plus comprehensive educational resources for instructors.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/games">
            <Button size="lg" className="text-lg px-8">
              Play Math Games
            </Button>
          </Link>
          <Link href="/resources">
            <Button size="lg" variant="outline" className="text-lg px-8">
              Browse Resources
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">What We Offer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Interactive Math Games</CardTitle>
              <CardDescription>
                Play engaging math games tailored to your grade level from Kindergarten to Grade 12
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/games">
                <Button variant="outline" className="w-full">
                  Explore Games
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Training Modules</CardTitle>
              <CardDescription>
                Comprehensive training modules for instructors - Local, National (ISBN), and International publications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/resources/training-modules">
                <Button variant="outline" className="w-full">
                  View Modules
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Educational Books</CardTitle>
              <CardDescription>
                Access a wide range of educational books, workbooks, and laboratory manuals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/resources/books">
                <Button variant="outline" className="w-full">
                  Browse Books
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workbooks</CardTitle>
              <CardDescription>
                Download workbooks for practice and assessment across all grade levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/resources/workbooks">
                <Button variant="outline" className="w-full">
                  View Workbooks
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Laboratory Manuals</CardTitle>
              <CardDescription>
                Hands-on laboratory manuals for practical math learning experiences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/resources/lab-manuals">
                <Button variant="outline" className="w-full">
                  Explore Manuals
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progress Tracking</CardTitle>
              <CardDescription>
                Track your progress, scores, and achievements across all math games
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard">
                <Button variant="outline" className="w-full">
                  View Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* About Section */}
      <section className="bg-muted py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">About KaiMath</h2>
            <p className="text-lg text-muted-foreground mb-4">
              KaiMath is an educational platform designed to make mathematics learning engaging and accessible. 
              Created by <strong>Gerald Jay 'Kai' Singue Hatad</strong>, a dedicated Math Coach and Teacher.
            </p>
            <p className="text-muted-foreground">
              Our resources include Training Modules, Books, Workbooks, and Laboratory Manuals available in 
              Local Circulation, National (with ISBN), and International (with copyright) formats.
            </p>
            <p className="text-sm text-muted-foreground mt-4 italic">
              Created by Gerald Jay 'Kai' Singue Hatad - Math Coach/Teacher
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
