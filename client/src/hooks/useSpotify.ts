import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface SpotifyStatus {
  connected: boolean;
  profile?: {
    id: string;
    display_name: string;
    email: string;
    images: { url: string }[];
  };
}

export function useSpotify() {
  const queryClient = useQueryClient();

  const { data: status, isLoading } = useQuery<SpotifyStatus>({
    queryKey: ["/api/spotify/status"],
    retry: false,
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/spotify/auth");
      const data = await response.json();
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
      return data;
    },
    onError: (error) => {
      console.error("Failed to initiate Spotify auth:", error);
    },
  });

  const { data: playlists, isLoading: playlistsLoading } = useQuery({
    queryKey: ["/api/spotify/playlists"],
    enabled: status?.connected === true,
    retry: false,
  });

  return {
    isConnected: status?.connected || false,
    profile: status?.profile,
    playlists,
    isLoading,
    playlistsLoading,
    connect: connectMutation.mutate,
    isConnecting: connectMutation.isPending,
  };
}