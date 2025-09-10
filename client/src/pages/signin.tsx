import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Chrome, Mail, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SignIn() {
  const [email, setEmail] = useState("");

  const handleGoogleSignIn = () => {
    window.location.href = "/api/login";
  };

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // For now, redirect to Replit auth with email context
      window.location.href = "/api/login";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 bg-card/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
                <img 
                  src="/tuneheadz-logo.png"
                  alt="TuneHeadz" 
                  className="h-8 w-auto"
                  onError={(e) => {
                    e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32"><text x="0" y="20" font-family="Arial" font-size="16" font-weight="bold" fill="%23000">TuneHeadz</text></svg>';
                  }}
                />
              </Link>
            </div>
            
            {/* Right Side */}
            <div className="flex items-center space-x-3">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="w-full max-w-md mx-auto px-4">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to home
          </Link>
        </div>

        {/* Sign In Card */}
        <Card className="shadow-xl">
          <CardHeader className="text-center space-y-4">
            <CardTitle className="text-2xl font-bold" data-testid="text-welcome-title">
              Welcome to TuneHeadz
            </CardTitle>
            <p className="text-muted-foreground">
              The social app for music lovers
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Continue with Google */}
            <Button 
              onClick={handleGoogleSignIn}
              variant="outline" 
              className="w-full h-12 text-base"
              data-testid="button-google-signin"
            >
              <Chrome className="mr-3 h-5 w-5 text-red-500 dark:text-white" />
              Continue with Google
            </Button>

            {/* Divider */}
            <div className="relative">
              <Separator />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-card px-4 text-sm text-muted-foreground">
                  or
                </span>
              </div>
            </div>

            {/* Email Sign In */}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                  data-testid="input-email"
                  required
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-12 text-base"
                data-testid="button-email-signin"
              >
                <Mail className="mr-3 h-5 w-5" />
                Continue with Email
              </Button>
            </form>

            {/* Terms */}
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              By continuing, you agree to TuneHeadz's{" "}
              <a href="#" className="underline hover:text-foreground">Terms of Service</a>{" "}
              and{" "}
              <a href="#" className="underline hover:text-foreground">Privacy Policy</a>
            </p>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            New to music discovery?{" "}
            <Link href="/" className="text-primary hover:underline">
              Learn more about TuneHeadz
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}