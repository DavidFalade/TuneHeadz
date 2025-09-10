import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSpotify } from "@/hooks/useSpotify";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { type ReviewWithDetails, type AlbumWithArtist, type UserStats, type CapsuleWithAlbums } from "@shared/schema";
import Navigation from "@/components/navigation";
import AlbumCarousel from "@/components/album-carousel";
import MonthlyCapsule from "@/components/monthly-capsule";
import ReviewCard from "@/components/review-card";
import AlbumCard from "@/components/album-card";
import QuickStats from "@/components/quick-stats";
import RecentActivity from "@/components/recent-activity";
import PopularSidebar from "@/components/popular-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Music, CheckCircle } from "lucide-react";

export default function Home() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { isConnected, profile, connect, isConnecting } = useSpotify();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: reviews, isLoading: reviewsLoading } = useQuery<ReviewWithDetails[]>({
    queryKey: ["/api/reviews/following"],
    retry: false,
    enabled: !!user,
  });

  const { data: recommendations, isLoading: recommendationsLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/recommendations"],
    retry: false,
    enabled: !!user,
  });

  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ["/api/users", user?.id, "stats"],
    retry: false,
    enabled: !!user?.id,
  });

  const { data: currentCapsule, isLoading: capsuleLoading } = useQuery<CapsuleWithAlbums>({
    queryKey: ["/api/capsules/current"],
    retry: false,
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const currentDate = new Date();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const currentMonth = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-welcome">
            Welcome back, {user.firstName || user.email}
          </h1>
          <p className="text-muted-foreground">Discover new music and share your thoughts with the community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Monthly Capsule Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle data-testid="text-capsule-title">
                    {currentMonth} {currentYear} Music Capsule
                  </CardTitle>
                  <Button 
                    data-testid="button-add-capsule"
                    onClick={() => {
                      // For now, show a coming soon message
                      alert('Monthly Capsule feature coming soon! You\'ll be able to add albums to your monthly collections here.');
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add to Capsule
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {capsuleLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={i} className="aspect-square rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <MonthlyCapsule capsule={currentCapsule} />
                )}
              </CardContent>
            </Card>

            {/* Recent Reviews Feed */}
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-6" data-testid="text-reviews-title">
                Recent Reviews from Your Network
              </h2>
              
              {reviewsLoading ? (
                <div className="space-y-6">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i}>
                      <CardContent className="pt-6">
                        <div className="flex items-start space-x-4">
                          <Skeleton className="w-10 h-10 rounded-full" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-16 w-full" />
                          </div>
                          <Skeleton className="w-20 h-20 rounded-lg" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : reviews && reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No reviews yet from your network.</p>
                      <p className="text-sm text-muted-foreground mt-2">Follow some users or start reviewing music!</p>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {reviews && reviews.length > 0 && (
                <div className="text-center mt-8">
                  <Button variant="secondary" data-testid="button-load-more">
                    Load More Reviews
                  </Button>
                </div>
              )}
            </section>

            {/* Album Discovery - Figma Style */}
            <AlbumCarousel title="Trending Albums" />
            
            {/* Recommended Albums */}
            <section>
              <h2 className="text-xl font-semibold text-foreground mb-6" data-testid="text-recommendations-title">
                Recommended for You
              </h2>
              
              {recommendationsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="aspect-square rounded-lg" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : recommendations && recommendations.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {recommendations.map((album) => (
                    <AlbumCard key={album.id} album={album} />
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No recommendations available yet.</p>
                      <p className="text-sm text-muted-foreground mt-2">Rate some albums to get personalized recommendations!</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </section>

            {/* Spotify Connection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {isConnected ? (
                    <CheckCircle className="h-5 w-5 text-green-500 dark:text-white" />
                  ) : (
                    <Music className="h-5 w-5 text-green-500 dark:text-white" />
                  )}
                  <span>{isConnected ? "Spotify Connected" : "Connect Your Music"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isConnected ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      {profile?.images?.[0]?.url && (
                        <img 
                          src={profile.images[0].url} 
                          alt={profile.display_name}
                          className="w-10 h-10 rounded-full"
                        />
                      )}
                      <div>
                        <p className="font-medium">{profile?.display_name}</p>
                        <p className="text-sm text-muted-foreground">{profile?.email}</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Great! Your Spotify account is connected. You can now sync playlists and import your music for rating.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Connect your Spotify account to sync playlists and import your favorite music for rating.
                    </p>
                    <Button 
                      onClick={() => connect()}
                      disabled={isConnecting}
                      className="bg-green-500 hover:bg-green-600 text-white"
                      data-testid="button-connect-spotify"
                    >
                      {isConnecting ? "Connecting..." : "Connect Spotify"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Stats */}
            {statsLoading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex justify-between">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-8" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : userStats ? (
              <QuickStats stats={userStats} />
            ) : null}

            {/* Recent Activity */}
            <RecentActivity />

            {/* Popular This Week */}
            <PopularSidebar />
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button 
          size="icon" 
          className="w-14 h-14 rounded-full shadow-lg" 
          data-testid="button-quick-add"
          onClick={() => {
            // Quick action menu - for now navigate to discover page
            window.location.href = '/discover';
          }}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
