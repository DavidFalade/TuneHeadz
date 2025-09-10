import { useState } from "react";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { type ReviewWithDetails } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import RatingStars from "./rating-stars";
import { Heart, MessageCircle, Share, Clock } from "lucide-react";

interface ReviewCardProps {
  review: ReviewWithDetails;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(review.isLikedByCurrentUser || false);
  const [likesCount, setLikesCount] = useState(review.likesCount);

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/likes", {
        reviewId: review.id,
      });
    },
    onSuccess: (response) => {
      const data = response as any;
      setIsLiked(data.liked);
      setLikesCount(data.liked ? likesCount + 1 : likesCount - 1);
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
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
        description: "Failed to toggle like. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleLike = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to like reviews.",
        variant: "destructive",
      });
      return;
    }
    likeMutation.mutate();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Review of ${review.album?.title || review.song?.title}`,
        text: review.content.substring(0, 100) + "...",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Review link copied to clipboard",
      });
    }
  };

  const formatTimeAgo = (date: Date | null) => {
    if (!date) return "Unknown";
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  return (
    <Card className="hover-elevate" data-testid={`card-review-${review.id}`}>
      <CardContent className="pt-6">
        <div className="flex items-start space-x-4">
          <Link href={`/profile/${review.user.id}`}>
            <Avatar className="w-10 h-10 hover-elevate">
              <AvatarImage 
                src={review.user.profileImageUrl || undefined} 
                alt={`${review.user.firstName || review.user.email} avatar`}
              />
              <AvatarFallback>
                {review.user.firstName ? review.user.firstName[0] : review.user.email?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
          
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <Link href={`/profile/${review.user.id}`}>
                <span className="font-medium text-foreground hover:text-accent transition-colors" data-testid={`text-reviewer-name-${review.id}`}>
                  {review.user.firstName && review.user.lastName ? 
                    `${review.user.firstName} ${review.user.lastName}` : 
                    review.user.email
                  }
                </span>
              </Link>
              <span className="text-muted-foreground">reviewed</span>
              {review.album && (
                <>
                  <Link href={`/album/${review.album.id}`}>
                    <span className="font-medium text-foreground hover:text-accent transition-colors" data-testid={`text-album-title-${review.id}`}>
                      {review.album.title}
                    </span>
                  </Link>
                  <span className="text-muted-foreground">by</span>
                  <span className="text-foreground" data-testid={`text-artist-name-${review.id}`}>
                    {review.album.artist.name}
                  </span>
                </>
              )}
              {review.song && (
                <>
                  <Link href={`/song/${review.song.id}`}>
                    <span className="font-medium text-foreground hover:text-accent transition-colors" data-testid={`text-song-title-${review.id}`}>
                      {review.song.title}
                    </span>
                  </Link>
                  <span className="text-muted-foreground">by</span>
                  <span className="text-foreground" data-testid={`text-song-artist-${review.id}`}>
                    {review.song.artist.name}
                  </span>
                </>
              )}
            </div>
            
            <div className="flex items-center space-x-3 mb-3">
              {review.rating && (
                <RatingStars rating={review.rating.rating} readOnly size="sm" />
              )}
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="h-3 w-3 mr-1" />
                <span data-testid={`text-review-time-${review.id}`}>
                  {review.createdAt ? formatTimeAgo(new Date(review.createdAt)) : 'Unknown time'}
                </span>
              </div>
            </div>
            
            <p className="text-foreground mb-4" data-testid={`text-review-content-${review.id}`}>
              {review.content}
            </p>
            
            <div className="flex items-center space-x-4 text-sm">
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1 text-muted-foreground hover:text-accent transition-colors p-0 h-auto"
                onClick={handleLike}
                disabled={likeMutation.isPending}
                data-testid={`button-like-${review.id}`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500 dark:fill-white dark:text-white' : ''}`} />
                <span>{likesCount}</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center space-x-1 text-muted-foreground hover:text-accent transition-colors p-0 h-auto"
                data-testid={`button-comment-${review.id}`}
              >
                <MessageCircle className="h-4 w-4" />
                <span>{review.commentsCount}</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-accent transition-colors p-0 h-auto"
                onClick={handleShare}
                data-testid={`button-share-${review.id}`}
              >
                <Share className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Album/Song Cover */}
          {(review.album || review.song) && (
            <Link href={review.album ? `/album/${review.album.id}` : `/song/${review.song?.id}`}>
              <img 
                src={review.album?.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=80&h=80&fit=crop"}
                alt={`${review.album?.title || review.song?.title} cover`}
                className="w-20 h-20 rounded-lg border border-border hover:scale-105 transition-transform"
                data-testid={`img-review-cover-${review.id}`}
              />
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
