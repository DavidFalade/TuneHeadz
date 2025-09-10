import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type AlbumWithArtist } from "@shared/schema";
import { Star } from "lucide-react";

interface AlbumCardFigmaProps {
  album: AlbumWithArtist;
  onAddToList?: () => void;
  rating?: number;
}

export function AlbumCardFigma({ album, onAddToList, rating }: AlbumCardFigmaProps) {
  return (
    <Card className="w-80 hover-elevate transition-all duration-200" data-testid={`card-album-${album.id}`}>
      <CardContent className="p-6">
        {/* Album Cover - Figma design inspired */}
        <div className="relative mb-4">
          <img 
            src={album.imageUrl || '/placeholder-album.jpg'} 
            alt={`${album.title} cover`}
            className="w-full h-48 object-cover rounded-md"
            data-testid={`img-album-cover-${album.id}`}
          />
          {rating && (
            <div className="absolute top-2 right-2 bg-card/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
              <Star className="h-3 w-3 text-primary fill-current" />
              <span className="text-xs font-medium">{rating}/5</span>
            </div>
          )}
        </div>

        {/* Album Info */}
        <div className="space-y-2 mb-4">
          <h3 className="text-xl font-bold text-foreground line-clamp-1" data-testid={`text-album-title-${album.id}`}>
            {album.title}
          </h3>
          <p className="text-muted-foreground" data-testid={`text-artist-name-${album.id}`}>
            {album.artist?.name || 'Unknown Artist'}
          </p>
          {album.releaseDate && (
            <p className="text-sm text-muted-foreground">
              {new Date(album.releaseDate).getFullYear()}
            </p>
          )}
        </div>

        {/* Action Button - Using your pink theme */}
        <Button 
          onClick={onAddToList}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid={`button-add-to-list-${album.id}`}
        >
          Add to List
        </Button>
      </CardContent>
    </Card>
  );
}