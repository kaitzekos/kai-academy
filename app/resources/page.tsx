import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, FileText, GraduationCap, FlaskConical } from "lucide-react"

export default function ResourcesPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Educational Resources</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Access comprehensive training materials, books, workbooks, and laboratory manuals for instructors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <GraduationCap className="h-12 w-12 text-primary mb-4" />
            <CardTitle>Training Modules</CardTitle>
            <CardDescription>
              Comprehensive training modules available in Local Circulation, National (ISBN), and International (Copyright) formats.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/resources/training-modules">
              <Button className="w-full">Browse Training Modules</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <BookOpen className="h-12 w-12 text-primary mb-4" />
            <CardTitle>Books</CardTitle>
            <CardDescription>
              Educational books covering various math topics and grade levels. Available in multiple publication formats.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/resources/books">
              <Button className="w-full">Browse Books</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <FileText className="h-12 w-12 text-primary mb-4" />
            <CardTitle>Workbooks</CardTitle>
            <CardDescription>
              Practice workbooks for students across all grade levels. Perfect for exercises and assessments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/resources/workbooks">
              <Button className="w-full">Browse Workbooks</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <FlaskConical className="h-12 w-12 text-primary mb-4" />
            <CardTitle>Laboratory Manuals</CardTitle>
            <CardDescription>
              Hands-on laboratory manuals for practical math learning experiences and experiments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/resources/lab-manuals">
              <Button className="w-full">Browse Lab Manuals</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

