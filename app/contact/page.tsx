import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Mail, MessageSquare } from "lucide-react"

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 text-primary">Contact Us</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Have questions or feedback? We&apos;d love to hear from you!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Get in Touch</CardTitle>
            <CardDescription>
              Send us a message and we&apos;ll get back to you as soon as possible.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" placeholder="Your name" required />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="your.email@example.com" required />
              </div>
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="What is this about?" required />
              </div>
              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Your message here..."
                  rows={6}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                <MessageSquare className="mr-2 h-4 w-4" />
                Send Message
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-semibold mb-1">Created by</p>
                <p className="text-muted-foreground">
                  Gerald Jay &apos;Kai&apos; Singue Hatad
                </p>
                <p className="text-sm text-muted-foreground mt-1">Math Coach/Teacher</p>
              </div>
              <div>
                <p className="font-semibold mb-1">About KaiMath</p>
                <p className="text-muted-foreground text-sm">
                  KaiMath is an educational platform dedicated to making mathematics engaging and accessible for students of all ages. We provide interactive games and comprehensive resources to support both learners and educators.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-semibold mb-1">How do I get started?</p>
                <p className="text-sm text-muted-foreground">
                  Simply browse our games or resources, create an account to track your progress, and start learning!
                </p>
              </div>
              <div>
                <p className="font-semibold mb-1">Are the resources free?</p>
                <p className="text-sm text-muted-foreground">
                  Yes, all games and educational resources on KaiMath are available for free.
                </p>
              </div>
              <div>
                <p className="font-semibold mb-1">Can instructors use these materials?</p>
                <p className="text-sm text-muted-foreground">
                  Absolutely! Our training modules, books, workbooks, and lab manuals are designed for both students and instructors.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

