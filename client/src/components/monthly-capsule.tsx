import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { type CapsuleWithAlbums } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface MonthlyCapsuleProps {
  capsule?: CapsuleWithAlbums;
}

export default function MonthlyCapsule({ capsule }: MonthlyCapsuleProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedAlbums, setSelectedAlbums] = useState<string[]>([]);

  const createCapsuleMutation = useMutation({
    mutationFn: async () => {
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      
      await apiRequest("POST", "/api/capsules", {
        title: `${monthNames[month - 1]} ${year} Capsule`,
        description: `My music discoveries for ${monthNames[month - 1]} ${year}`,
        month,
        year,
        isPublic: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/capsules/current"] });
      toast({
        title: "Capsule created",
        description: "Your monthly capsule has been created successfully.",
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
        description: "Failed to create capsule. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateCapsule = () => {
    createCapsuleMutation.mutate();
  };

  if (!capsule) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-4">You haven't created a capsule for this month yet.</p>
        <Button 
          onClick={handleCreateCapsule}
          disabled={createCapsuleMutation.isPending}
          data-testid="button-create-capsule"
        >
          {createCapsuleMutation.isPending ? "Creating..." : "Create Monthly Capsule"}
        </Button>
      </div>
    );
  }

  // Fill empty slots to always show 6 slots
  const displayAlbums: (AlbumWithArtist | null)[] = [...capsule.albums];
  while (displayAlbums.length < 6) {
    displayAlbums.push(null);
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mb-4" data-testid="grid-capsule-albums">
        {displayAlbums.slice(0, 6).map((album, index) => (
          <div key={album?.id || index} className="aspect-square">
            {album ? (
              <img
                src={album.imageUrl || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150&h=150&fit=crop"}
                alt={`${album.title} cover`}
                className="w-full h-full object-cover rounded-lg border border-border hover:scale-105 transition-transform cursor-pointer"
                data-testid={`img-capsule-album-${album.id}`}
              />
            ) : (
              <div className="w-full h-full bg-muted border-2 border-dashed border-border rounded-lg flex items-center justify-center cursor-pointer hover:bg-muted/80 transition-colors">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}
      </div>
      
      <p className="text-sm text-muted-foreground" data-testid="text-capsule-summary">
        {capsule.albums.length} album{capsule.albums.length !== 1 ? 's' : ''} added this month • Share your capsule with friends
      </p>
    </div>
  );
}
