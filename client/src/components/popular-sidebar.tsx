import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { type AlbumWithArtist } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import RatingStars from "./rating-stars";

export default function PopularSidebar() {
  const { data: popularAlbums, isLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/popular"],
    retry: false,
  });

  return (
    <Card data-testid="card-popular-sidebar">
      <CardHeader>
        <CardTitle>Popular This Week</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <Skeleton className="w-10 h-10 rounded" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
        ) : popularAlbums && popularAlbums.length > 0 ? (
          <>
            <div className="space-y-3">
              {popularAlbums.slice(0, 3).map((album) => (
                <Link key={album.id} href={`/album/${album.id}`}>
                  <div className="flex items-center space-x-3 hover-elevate p-1 -m-1 rounded" data-testid={`popular-item-${album.id}`}>
                    <img 
                      src={album.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=40&h=40&fit=crop"}
                      alt={`${album.title} cover`}
                      className="w-10 h-10 rounded border border-border"
                      data-testid={`img-popular-cover-${album.id}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate" data-testid={`text-popular-title-${album.id}`}>
                        {album.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate" data-testid={`text-popular-artist-${album.id}`}>
                        {album.artist.name}
                      </p>
                    </div>
                    {album.averageRating && (
                      <div className="flex items-center space-x-1">
                        <RatingStars rating={album.averageRating} readOnly size="sm" />
                        <span className="text-xs text-muted-foreground" data-testid={`text-popular-rating-${album.id}`}>
                          {album.averageRating.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
            
            <Button 
              variant="ghost" 
              className="w-full mt-4 text-accent hover:text-accent/80 text-sm font-medium" 
              asChild
              data-testid="button-view-all-popular"
            >
              <Link href="/discover?tab=popular">
                View All Popular
              </Link>
            </Button>
          </>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">No popular albums yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
