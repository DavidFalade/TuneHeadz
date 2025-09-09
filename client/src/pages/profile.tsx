import { useParams } from "wouter";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { type User, type UserStats, type ReviewWithDetails, type CapsuleWithAlbums } from "@shared/schema";
import Navigation from "@/components/navigation";
import ReviewCard from "@/components/review-card";
import QuickStats from "@/components/quick-stats";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Music, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const { user: currentUser, isAuthenticated, isLoading: authLoading } = useAuth();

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

  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/users", id],
    retry: false,
    enabled: !!id,
  });

  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ["/api/users", id, "stats"],
    retry: false,
    enabled: !!id,
  });

  const { data: userReviews, isLoading: reviewsLoading } = useQuery<ReviewWithDetails[]>({
    queryKey: ["/api/users", id, "reviews"],
    retry: false,
    enabled: !!id,
  });

  const { data: userCapsules, isLoading: capsulesLoading } = useQuery<CapsuleWithAlbums[]>({
    queryKey: ["/api/users", id, "capsules"],
    retry: false,
    enabled: !!id,
  });

  if (authLoading || !isAuthenticated) {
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

  if (!id) {
    return null;
  }

  const isOwnProfile = currentUser?.id === id;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {userLoading ? (
          <div className="space-y-8">
            <div className="flex items-center space-x-6">
              <Skeleton className="w-24 h-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </div>
        ) : user ? (
          <>
            {/* Profile Header */}
            <div className="flex items-center space-x-6 mb-8">
              <Avatar className="w-24 h-24">
                <AvatarImage 
                  src={user.profileImageUrl || undefined} 
                  alt={`${user.firstName || user.email} profile`}
                />
                <AvatarFallback className="text-2xl">
                  {user.firstName ? user.firstName[0] : user.email?.[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-profile-name">
                  {user.firstName && user.lastName ? 
                    `${user.firstName} ${user.lastName}` : 
                    user.email
                  }
                </h1>
                
                {user.email && user.firstName && (
                  <p className="text-muted-foreground mb-4" data-testid="text-profile-email">
                    {user.email}
                  </p>
                )}
                
                <div className="flex items-center text-muted-foreground">
                  <CalendarDays className="h-4 w-4 mr-1" />
                  <span data-testid="text-joined-date">
                    Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                      month: 'long', 
                      year: 'numeric' 
                    }) : 'Unknown'}
                  </span>
                </div>
              </div>
              
              {!isOwnProfile && (
                <Button data-testid="button-follow">
                  Follow
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-3">
                <Tabs defaultValue="reviews" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="reviews" data-testid="tab-reviews">
                      Reviews ({userReviews?.length || 0})
                    </TabsTrigger>
                    <TabsTrigger value="capsules" data-testid="tab-capsules">
                      Capsules ({userCapsules?.length || 0})
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="reviews" className="mt-6">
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
                    ) : userReviews && userReviews.length > 0 ? (
                      <div className="space-y-6">
                        {userReviews.map((review) => (
                          <ReviewCard key={review.id} review={review} />
                        ))}
                      </div>
                    ) : (
                      <Card>
                        <CardContent className="pt-6">
                          <div className="text-center py-8">
                            <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">
                              {isOwnProfile ? "You haven't written any reviews yet." : "No reviews yet."}
                            </p>
                            {isOwnProfile && (
                              <p className="text-sm text-muted-foreground mt-2">
                                Start discovering and reviewing music!
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="capsules" className="mt-6">
                    {capsulesLoading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Array.from({ length: 4 }).map((_, i) => (
                          <Card key={i}>
                            <CardContent className="pt-6">
                              <Skeleton className="h-32 w-full rounded-lg mb-4" />
                              <Skeleton className="h-6 w-3/4 mb-2" />
                              <Skeleton className="h-4 w-1/2" />
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : userCapsules && userCapsules.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {userCapsules.map((capsule) => (
                          <Card key={capsule.id} className="hover-elevate">
                            <CardHeader>
                              <CardTitle className="flex items-center justify-between">
                                <span data-testid={`text-capsule-title-${capsule.id}`}>
                                  {capsule.title}
                                </span>
                                <Badge variant="secondary">
                                  {new Date(0, capsule.month - 1).toLocaleDateString('en-US', { month: 'long' })} {capsule.year}
                                </Badge>
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              {capsule.description && (
                                <p className="text-muted-foreground mb-4" data-testid={`text-capsule-description-${capsule.id}`}>
                                  {capsule.description}
                                </p>
                              )}
                              
                              <div className="grid grid-cols-4 gap-2 mb-4">
                                {capsule.albums.slice(0, 4).map((album) => (
                                  <img
                                    key={album.id}
                                    src={album.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop"}
                                    alt={`${album.title} cover`}
                                    className="aspect-square object-cover rounded border border-border"
                                  />
                                ))}
                              </div>
                              
                              <p className="text-sm text-muted-foreground">
                                {capsule.albums.length} album{capsule.albums.length !== 1 ? 's' : ''} added
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card>
                        <CardContent className="pt-6">
                          <div className="text-center py-8">
                            <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">
                              {isOwnProfile ? "You haven't created any capsules yet." : "No capsules yet."}
                            </p>
                            {isOwnProfile && (
                              <p className="text-sm text-muted-foreground mt-2">
                                Create your first monthly music capsule!
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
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
              </div>
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-muted-foreground">User not found.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
