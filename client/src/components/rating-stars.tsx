import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  "data-testid"?: string;
}

export default function RatingStars({ 
  rating, 
  onRatingChange, 
  readOnly = false, 
  size = "md",
  className,
  "data-testid": testId
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = useState(0);

  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4", 
    lg: "h-5 w-5"
  };

  const handleClick = (starRating: number) => {
    if (!readOnly && onRatingChange) {
      onRatingChange(starRating);
    }
  };

  const handleMouseEnter = (starRating: number) => {
    if (!readOnly) {
      setHoverRating(starRating);
    }
  };

  const handleMouseLeave = () => {
    if (!readOnly) {
      setHoverRating(0);
    }
  };

  const currentRating = hoverRating || rating;

  return (
    <div 
      className={cn("flex space-x-1", className)}
      data-testid={testId}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= currentRating;
        const isPartiallyFilled = star > currentRating && star - 1 < currentRating;
        
        return (
          <button
            key={star}
            type="button"
            className={cn(
              sizeClasses[size],
              readOnly ? "cursor-default" : "cursor-pointer hover:scale-110 transition-transform",
              "focus:outline-none"
            )}
            onClick={() => handleClick(star)}
            onMouseEnter={() => handleMouseEnter(star)}
            onMouseLeave={handleMouseLeave}
            disabled={readOnly}
            data-testid={`star-${star}`}
          >
            <Star 
              className={cn(
                "transition-colors",
                isFilled 
                  ? "fill-accent text-accent" 
                  : isPartiallyFilled
                  ? "fill-accent/50 text-accent/50"
                  : readOnly 
                  ? "text-muted-foreground" 
                  : "text-muted-foreground hover:text-accent"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
