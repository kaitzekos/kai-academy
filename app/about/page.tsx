import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">About KaiMath</h1>
          <p className="text-xl text-muted-foreground">
            Making mathematics education engaging and accessible for everyone
          </p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                KaiMath is dedicated to transforming how students learn mathematics through interactive games 
                and comprehensive educational resources. We believe that learning math should be fun, engaging, 
                and accessible to students of all grade levels.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What We Offer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">For Students</h3>
                <p className="text-muted-foreground">
                  Interactive math games tailored to your grade level, from Kindergarten to Grade 12. 
                  Track your progress, improve your skills, and have fun while learning!
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">For Instructors</h3>
                <p className="text-muted-foreground">
                  Access comprehensive training modules, educational books, workbooks, and laboratory manuals. 
                  All resources are available in Local Circulation, National (with ISBN), and International 
                  (with copyright) formats.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About the Creator</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                <strong>KaiMath</strong> is created and developed by <strong>Gerald Jay 'Kai' Singue Hatad</strong>, 
                a dedicated Math Coach and Teacher with a passion for making mathematics education more engaging 
                and accessible.
              </p>
              <p className="text-muted-foreground">
                With years of experience in teaching mathematics, Kai understands the challenges students face 
                and has designed this platform to address those challenges through interactive learning and 
                comprehensive resources for educators.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Our Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li><strong>Training Modules</strong> - Comprehensive training materials for instructors</li>
                <li><strong>Educational Books</strong> - A wide range of mathematics textbooks and reference materials</li>
                <li><strong>Workbooks</strong> - Practice workbooks for all grade levels</li>
                <li><strong>Laboratory Manuals</strong> - Hands-on learning experiences and experiments</li>
              </ul>
              <p className="mt-4 text-sm text-muted-foreground">
                All resources are available in multiple publication formats: Local Circulation, National (with ISBN), 
                and International (with copyright).
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            <strong>Created by Gerald Jay 'Kai' Singue Hatad</strong> - Math Coach/Teacher
          </p>
        </div>
      </div>
    </div>
  )
}

