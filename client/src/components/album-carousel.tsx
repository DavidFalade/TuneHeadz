import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { Link } from "wouter";
import { type AlbumWithArtist } from "@shared/schema";

interface AlbumCarouselProps {
  title: string;
  className?: string;
}

export function AlbumCarousel({ title, className = "" }: AlbumCarouselProps) {
  const { data: albums, isLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/albums"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <h2 className="text-2xl font-bold">{title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-square bg-muted rounded-md animate-pulse" />
              <div className="h-4 bg-muted rounded animate-pulse" />
              <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!albums || albums.length === 0) {
    return (
      <div className={`space-y-4 ${className}`}>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-muted-foreground">No albums available yet.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      
      {/* Masonry-style grid like in Figma */}
      <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-4 space-y-4">
        {albums.map((album, index) => {
          // Vary the height for masonry effect
          const heights = ['aspect-square', 'aspect-[3/4]', 'aspect-[4/5]'];
          const randomHeight = heights[index % heights.length];
          
          return (
            <Link
              key={album.id}
              href={`/album/${album.id}`}
              className="block break-inside-avoid mb-4"
              data-testid={`album-card-${album.id}`}
            >
              <Card className="hover-elevate transition-all duration-200 overflow-hidden group">
                <CardContent className="p-0">
                  <div className={`${randomHeight} relative overflow-hidden`}>
                    {album.imageUrl ? (
                      <img
                        src={album.imageUrl}
                        alt={`${album.title} by ${album.artist.name}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                        <div className="text-center text-muted-foreground">
                          <div className="text-2xl font-bold">{album.title[0]}</div>
                          <div className="text-xs">{album.artist.name[0]}</div>
                        </div>
                      </div>
                    )}
                    
                    {/* Overlay with album info */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-3">
                      <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1">
                        {album.title}
                      </h3>
                      <p className="text-white/80 text-xs line-clamp-1 mb-2">
                        {album.artist.name}
                      </p>
                      
                      {album.genre && (
                        <Badge variant="secondary" className="text-xs w-fit">
                          {album.genre}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default AlbumCarousel;