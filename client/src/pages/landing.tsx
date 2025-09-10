import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Music, Star, Users, Calendar, TrendingUp, MessageCircle, Search, ChevronDown } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-16">
            {/* Centered Navigation */}
            <div className="flex items-center space-x-8">
              {/* Sign In Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-1 text-sm font-medium" data-testid="button-signin-dropdown">
                    <span>Sign In</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem asChild>
                    <a href="/signin" className="w-full text-sm font-medium text-muted-foreground hover:text-accent transition-colors" data-testid="button-signin">
                      Sign In
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/signin" className="w-full text-sm font-medium text-muted-foreground hover:text-accent transition-colors" data-testid="button-create-account">
                      Create Account
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Navigation Links */}
              <a href="#discover" className="text-sm font-medium text-muted-foreground hover:text-accent transition-colors">
                Discover
              </a>
              <a href="#lists" className="text-sm font-medium text-muted-foreground hover:text-accent transition-colors">
                Lists
              </a>
              <a href="#journal" className="text-sm font-medium text-muted-foreground hover:text-accent transition-colors">
                Journal
              </a>

              {/* Right side utilities */}
              <div className="flex items-center space-x-2 ml-4">
                <div className="flex items-center space-x-1">
                  <Input 
                    type="text" 
                    placeholder="Search music, artists, albums etc..." 
                    className="w-48 h-9 text-sm"
                    data-testid="input-search"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        window.location.href = '/discover';
                      }
                    }}
                  />
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    data-testid="button-search"
                    onClick={() => {
                      window.location.href = '/discover';
                    }}
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6" data-testid="text-hero-title">
            Rate Albums and Songs
          </h1>
          <p className="text-xl text-muted-foreground mb-4 max-w-3xl mx-auto">
            Discover new music. Save those you want to listen to, share and talk with your friends.
          </p>
          <p className="text-lg text-accent mb-8 font-medium">
            The social app for music lovers.
          </p>
          <Button size="lg" asChild data-testid="button-get-started">
            <a href="/signin" className="text-lg px-8 py-3">
              Get Started
            </a>
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-20">
          <Card className="hover-elevate">
            <CardHeader>
              <Star className="h-8 w-8 text-accent mb-2" />
              <CardTitle>Rate & Review</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Rate albums and songs from 1-5 stars and write detailed reviews 
                to share your thoughts with the community.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <Calendar className="h-8 w-8 text-accent mb-2" />
              <CardTitle>Monthly Capsules</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Create monthly playlists showcasing your music discoveries 
                and share them with friends and followers.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <Users className="h-8 w-8 text-accent mb-2" />
              <CardTitle>Social Discovery</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Follow other music enthusiasts, discover new music through 
                their reviews, and engage in meaningful discussions.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <TrendingUp className="h-8 w-8 text-accent mb-2" />
              <CardTitle>Personalized Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Get tailored music recommendations based on your ratings 
                and the preferences of users with similar taste.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <MessageCircle className="h-8 w-8 text-accent mb-2" />
              <CardTitle>Community Discussions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Join conversations about your favorite albums, comment on reviews, 
                and connect with fellow music lovers.
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <Music className="h-8 w-8 text-accent mb-2" />
              <CardTitle>Comprehensive Catalog</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Explore a vast collection of albums and artists across all genres, 
                from classic hits to the latest releases.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-20">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-8 pb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Ready to start your musical journey?
              </h2>
              <p className="text-muted-foreground mb-6">
                Join thousands of music enthusiasts and sync your favorite streaming playlists.
              </p>
              <Button size="lg" asChild data-testid="button-join-now">
                <a href="/signin">
                  Join TuneHeadz Now
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2024 TuneHeadz. The social app for music lovers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
