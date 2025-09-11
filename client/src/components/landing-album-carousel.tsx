import { useQuery } from "@tanstack/react-query";
import { type AlbumWithArtist } from "@shared/schema";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";

export function LandingAlbumCarousel() {
  const { data: albums, isLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/albums"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="bg-card border-b border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square bg-muted rounded-md animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!albums || albums.length === 0) {
    return (
      <div className="bg-card border-b border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-muted-foreground">
            <p>No albums available to display.</p>
          </div>
        </div>
      </div>
    );
  }

  // Create a grid-like layout similar to the image provided
  const gridItems = albums.slice(0, 16); // Show up to 16 albums

  return (
    <div className="bg-card border-b border-border py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Carousel
          opts={{
            align: "start",
            loop: gridItems.length > 8, // Only loop if we have multiple slides
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-3">
            {/* Create groups of albums for each carousel slide */}
            {Array.from({ length: Math.ceil(gridItems.length / 8) }).map((_, slideIndex) => {
              const slideAlbums = gridItems.slice(slideIndex * 8, slideIndex * 8 + 8);
              
              return (
                <CarouselItem key={slideIndex} className="pl-3 basis-full">
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                    {slideAlbums.map((album, albumIndex) => {
                      // Create varied heights similar to the masonry effect in the image
                      const isTop = albumIndex < 4;
                      const heightClass = isTop 
                        ? (albumIndex % 2 === 0 ? "aspect-square" : "aspect-[3/4]")
                        : (albumIndex % 2 === 0 ? "aspect-[4/5]" : "aspect-square");
                        
                      return (
                        <Link
                          key={album.id}
                          href={`/album/${album.id}`}
                          className="block group hover-elevate transition-all duration-200"
                          data-testid={`carousel-album-${album.id}`}
                        >
                          <Card className="overflow-hidden border-0 shadow-none">
                            <CardContent className="p-0">
                              <div className={`${heightClass} relative overflow-hidden rounded-md`}>
                                {album.imageUrl ? (
                                  <img
                                    src={album.imageUrl}
                                    alt={`${album.title} by ${album.artist.name}`}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                                    <div className="text-center text-muted-foreground">
                                      <div className="text-xl font-bold">{album.title[0]}</div>
                                      <div className="text-xs">{album.artist.name[0]}</div>
                                    </div>
                                  </div>
                                )}
                                
                                {/* Overlay with album info on hover */}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-2">
                                  <h3 className="text-white font-medium text-xs line-clamp-1 mb-1">
                                    {album.title}
                                  </h3>
                                  <p className="text-white/80 text-xs line-clamp-1">
                                    {album.artist.name}
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious 
            className="left-4 bg-card/80 backdrop-blur-sm border-border hover-elevate" 
            data-testid="carousel-previous"
          />
          <CarouselNext 
            className="right-4 bg-card/80 backdrop-blur-sm border-border hover-elevate"
            data-testid="carousel-next"
          />
        </Carousel>
      </div>
    </div>
  );
}