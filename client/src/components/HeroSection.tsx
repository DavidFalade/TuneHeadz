import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Music, Sparkles, Users, TrendingUp } from "lucide-react";

export function HeroSection() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          {/* Welcome Message */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-sm font-medium text-primary">Welcome back, {user.firstName || 'Music Lover'}!</span>
          </div>
          
          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Your Music
            <span className="text-primary"> Journey</span>
            <br />
            Continues
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover new albums, rate your favorites, and connect with fellow music enthusiasts
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              <Music className="h-5 w-5 mr-2" />
              Discover Music
            </Button>
            <Button size="lg" variant="outline">
              <Users className="h-5 w-5 mr-2" />
              Find Friends
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center hover-elevate">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Music className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Rate Albums</h3>
              <p className="text-sm text-muted-foreground">Share your thoughts on the latest releases</p>
            </CardContent>
          </Card>

          <Card className="text-center hover-elevate">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-6 w-6 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Track Trends</h3>
              <p className="text-sm text-muted-foreground">See what's popular in your network</p>
            </CardContent>
          </Card>

          <Card className="text-center hover-elevate">
            <CardContent className="pt-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Connect</h3>
              <p className="text-sm text-muted-foreground">Follow friends and discover their taste</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}