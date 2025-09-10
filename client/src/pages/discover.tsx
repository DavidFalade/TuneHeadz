import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { type AlbumWithArtist } from "@shared/schema";
import Navigation from "@/components/navigation";
import AlbumCard from "@/components/album-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Music } from "lucide-react";

export default function Discover() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const { data: allAlbums, isLoading: allAlbumsLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/albums"],
    retry: false,
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/search/albums", { q: activeSearch }],
    retry: false,
    enabled: !!activeSearch,
  });

  const { data: popularAlbums, isLoading: popularLoading } = useQuery<AlbumWithArtist[]>({
    queryKey: ["/api/popular"],
    retry: false,
  });

  const { data: spotifyAlbums, isLoading: spotifyLoading } = useQuery<any[]>({
    queryKey: ["/api/spotify/albums"],
    retry: false,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery);
  };

  const displayAlbums = activeSearch ? searchResults : allAlbums;
  const isLoading = activeSearch ? searchLoading : allAlbumsLoading;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-page-title">
            Discover Music
          </h1>
          <p className="text-muted-foreground">Explore new albums and find your next favorite artist</p>
        </div>

        {/* Search */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="relative flex-1">
                <Input
                  type="search"
                  placeholder="Search for albums, artists, or genres..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                  data-testid="input-search"
                />
                <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              </div>
              <Button type="submit" data-testid="button-search">
                Search
              </Button>
            </form>
          </CardContent>
        </Card>

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all" data-testid="tab-all">
              {activeSearch ? "Search Results" : "All Albums"}
            </TabsTrigger>
            <TabsTrigger value="popular" data-testid="tab-popular">Popular</TabsTrigger>
            <TabsTrigger value="spotify" data-testid="tab-spotify">Spotify</TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="mt-6">
            {activeSearch && searchQuery && (
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  Search results for "{activeSearch}"
                </h2>
                {searchResults && (
                  <p className="text-muted-foreground">
                    {searchResults.length} album{searchResults.length !== 1 ? 's' : ''} found
                  </p>
                )}
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="aspect-square rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            ) : displayAlbums && displayAlbums.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {displayAlbums.map((album) => (
                  <AlbumCard key={album.id} album={album} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      {activeSearch ? "No albums found for your search." : "No albums available."}
                    </p>
                    {activeSearch && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setActiveSearch("");
                          setSearchQuery("");
                        }}
                        className="mt-4"
                        data-testid="button-clear-search"
                      >
                        Clear Search
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="popular" className="mt-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-foreground mb-2" data-testid="text-popular-title">
                Popular Albums
              </h2>
              <p className="text-muted-foreground">Most rated albums by the community</p>
            </div>

            {popularLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="aspect-square rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            ) : popularAlbums && popularAlbums.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {popularAlbums.map((album) => (
                  <AlbumCard key={album.id} album={album} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No popular albums available yet.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="spotify" className="mt-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-foreground mb-2" data-testid="text-spotify-title">
                Spotify New Releases
              </h2>
              <p className="text-muted-foreground">Latest albums from Spotify</p>
            </div>

            {spotifyLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="aspect-square rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            ) : spotifyAlbums && spotifyAlbums.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {spotifyAlbums.map((album: any, index: number) => (
                  <Card key={index} className="hover-elevate cursor-pointer">
                    <CardContent className="p-4">
                      <div className="aspect-square mb-3 overflow-hidden rounded-lg">
                        <img 
                          src={album.images?.[0]?.url || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop"}
                          alt={album.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                      <h3 className="font-medium text-foreground text-sm mb-1 line-clamp-2">
                        {album.name}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {album.artists?.map((artist: any) => artist.name).join(", ")}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8">
                    <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No Spotify albums available. Please connect your Spotify account.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
