import { Link } from "wouter";
import { type AlbumWithArtist } from "@shared/schema";
import RatingStars from "./rating-stars";

interface AlbumCardProps {
  album: AlbumWithArtist;
}

export default function AlbumCard({ album }: AlbumCardProps) {
  return (
    <Link href={`/album/${album.id}`}>
      <div className="group cursor-pointer" data-testid={`card-album-${album.id}`}>
        <img 
          src={album.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop"}
          alt={`${album.title} cover`}
          className="w-full aspect-square object-cover rounded-lg border border-border group-hover:scale-105 transition-transform"
          data-testid={`img-album-cover-${album.id}`}
        />
        <h3 className="font-medium text-foreground mt-2 group-hover:text-accent transition-colors line-clamp-1" data-testid={`text-album-title-${album.id}`}>
          {album.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-1" data-testid={`text-artist-name-${album.id}`}>
          {album.artist.name}
        </p>
        {album.averageRating && album.averageRating > 0 && (
          <div className="flex items-center space-x-1 mt-1">
            <RatingStars rating={album.averageRating} readOnly size="sm" />
            <span className="text-xs text-muted-foreground" data-testid={`text-rating-${album.id}`}>
              {album.averageRating.toFixed(1)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
