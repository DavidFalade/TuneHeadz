import { useParams } from "wouter";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type AlbumWithArtist, type ReviewWithDetails, type Rating } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import RatingStars from "@/components/rating-stars";
import ReviewCard from "@/components/review-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarDays, Music } from "lucide-react";

export default function AlbumDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [userRating, setUserRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: album, isLoading: albumLoading } = useQuery<AlbumWithArtist>({
    queryKey: ["/api/albums", id],
    retry: false,
    enabled: !!id,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery<ReviewWithDetails[]>({
    queryKey: ["/api/albums", id, "reviews"],
    retry: false,
    enabled: !!id,
  });

  const { data: existingRating, isLoading: ratingLoading } = useQuery<Rating>({
    queryKey: ["/api/ratings/album", id],
    retry: false,
    enabled: !!id && !!user,
  });

  const ratingMutation = useMutation({
    mutationFn: async (rating: number) => {
      await apiRequest("POST", "/api/ratings", {
        albumId: id,
        rating,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/albums", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/ratings/album", id] });
      toast({
        title: "Rating saved",
        description: "Your rating has been saved successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to save rating. Please try again.",
        variant: "destructive",
      });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async () => {
      let ratingId;
      if (userRating > 0) {
        const ratingResponse = await apiRequest("POST", "/api/ratings", {
          albumId: id,
          rating: userRating,
        });
        const ratingData = await ratingResponse.json();
        ratingId = ratingData.id;
      }

      await apiRequest("POST", "/api/reviews", {
        albumId: id,
        ratingId,
        content: reviewText,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/albums", id, "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/albums", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/ratings/album", id] });
      setReviewText("");
      setUserRating(0);
      setShowReviewForm(false);
      toast({
        title: "Review published",
        description: "Your review has been published successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to publish review. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRatingChange = (rating: number) => {
    setUserRating(rating);
    if (isAuthenticated) {
      ratingMutation.mutate(rating);
    }
  };

  const handleSubmitReview = () => {
    if (!reviewText.trim()) {
      toast({
        title: "Review required",
        description: "Please write a review before submitting.",
        variant: "destructive",
      });
      return;
    }
    reviewMutation.mutate();
  };

  if (!id) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {albumLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <Skeleton className="aspect-square w-full rounded-lg" />
            </div>
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ) : album ? (
          <>
            {/* Album Header */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <div className="lg:col-span-1">
                <img
                  src={album.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop"}
                  alt={`${album.title} cover`}
                  className="w-full aspect-square object-cover rounded-lg border border-border"
                  data-testid="img-album-cover"
                />
              </div>
              
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h1 className="text-4xl font-bold text-foreground mb-2" data-testid="text-album-title">
                    {album.title}
                  </h1>
                  <h2 className="text-2xl text-muted-foreground mb-4" data-testid="text-artist-name">
                    {album.artist.name}
                  </h2>
                  
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    {album.genre && (
                      <Badge variant="secondary" data-testid="badge-genre">
                        {album.genre}
                      </Badge>
                    )}
                    {album.releaseDate && (
                      <div className="flex items-center text-muted-foreground">
                        <CalendarDays className="h-4 w-4 mr-1" />
                        <span data-testid="text-release-date">
                          {new Date(album.releaseDate).getFullYear()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-4 mb-6">
                    <div className="flex items-center space-x-2">
                      <RatingStars 
                        rating={album.averageRating || 0} 
                        readOnly 
                        size="lg"
                      />
                      <span className="text-lg font-medium" data-testid="text-average-rating">
                        {album.averageRating ? album.averageRating.toFixed(1) : "No ratings"}
                      </span>
                    </div>
                    {album.totalRatings && (
                      <span className="text-muted-foreground" data-testid="text-total-ratings">
                        ({album.totalRatings} rating{album.totalRatings !== 1 ? 's' : ''})
                      </span>
                    )}
                  </div>

                  {/* User Rating */}
                  {isAuthenticated && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Rate this album</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center space-x-4">
                            <span className="text-sm text-muted-foreground">Your rating:</span>
                            {ratingLoading ? (
                              <Skeleton className="h-6 w-32" />
                            ) : (
                              <RatingStars
                                rating={existingRating?.rating || userRating}
                                onRatingChange={handleRatingChange}
                                size="lg"
                                data-testid="rating-user"
                              />
                            )}
                          </div>
                          
                          {!showReviewForm && (
                            <Button
                              variant="outline"
                              onClick={() => setShowReviewForm(true)}
                              data-testid="button-write-review"
                            >
                              <Music className="h-4 w-4 mr-2" />
                              Write a Review
                            </Button>
                          )}

                          {showReviewForm && (
                            <div className="space-y-4">
                              <Textarea
                                placeholder="Share your thoughts about this album..."
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                className="min-h-32"
                                data-testid="textarea-review"
                              />
                              <div className="flex space-x-2">
                                <Button 
                                  onClick={handleSubmitReview}
                                  disabled={reviewMutation.isPending}
                                  data-testid="button-submit-review"
                                >
                                  {reviewMutation.isPending ? "Publishing..." : "Publish Review"}
                                </Button>
                                <Button 
                                  variant="outline" 
                                  onClick={() => setShowReviewForm(false)}
                                  data-testid="button-cancel-review"
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </div>

            {/* Reviews Section */}
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-6" data-testid="text-reviews-title">
                Reviews ({reviews?.length || 0})
              </h3>
              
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
                      <p className="text-muted-foreground">No reviews yet for this album.</p>
                      {isAuthenticated && (
                        <p className="text-sm text-muted-foreground mt-2">Be the first to share your thoughts!</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-muted-foreground">Album not found.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
